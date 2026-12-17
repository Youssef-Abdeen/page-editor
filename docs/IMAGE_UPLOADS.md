# Image uploads

A campaign has two kinds of picture, and they work differently:

| Picture | How it gets there | Where it is saved |
|---|---|---|
| **Banner**, at the top of the page | Uploaded from the create or edit dialog | Its key, in `banner_image_key` |
| **Pictures in the page content** | Linked by web address; there is no upload | The address, inside `long_description` |

## The banner, step by step

```mermaid
sequenceDiagram
  participant U as Browser
  participant A as API
  participant S as S3
  Note over U: Choose a file: type and size are checked, a local preview shows
  Note over U: Press Create or Save Changes
  U->>A: POST /v1/products/banner/upload-url { content_type }
  A-->>U: { upload_url, banner_key, expires_in: 300 }
  U->>S: PUT upload_url (the raw file)
  S-->>U: 200
  U->>A: POST or PATCH the product with banner_image_key
  Note over U: The page shows media base + "/" + key
```

In this demo the app plays both servers. `PUT /local-s3/…` is the S3 step.

### 1. Choosing a file

`platform/ui/forms/ImagePickerField.tsx` is a button over a hidden file input. The rules are in `imageFile.ts`:

- JPG, PNG or WebP
- up to 5 MB

A refused file shows its reason under the box and the previous choice stays. An accepted one is previewed with `URL.createObjectURL`, which reads the file on the user's computer. **Nothing is uploaded yet**, so closing the dialog leaves nothing behind.

### 2. Asking for a URL

`api/uploadImage.ts` checks the size again, then asks the API for permission to upload. The answer holds:

- `upload_url`: a presigned URL. It allows one `PUT`, for one key and one content type, for 300 seconds.
- `banner_key`: the name the file will have in the bucket.

The file never passes through the API. That avoids its size and time limits, and no AWS key reaches the browser.

### 3. Uploading

A plain `fetch` sends the file itself as the body, not a form. The `Content-Type` must match the one in step 2, or the signature is refused with a 403. The request carries no login token: the URL is the permission.

Files are sent as they are, with no resizing or compression.

### 4. Saving the key

The product is saved with the **key**, for example `products/banners/6f1c….webp`, not a full address. The bucket or CDN can then change without touching the data. `resolveMediaUrl` in `model/media.ts` builds the address when a picture is shown:

| Saved value | Address used |
|---|---|
| Starts with `http` or `data:` | As it is |
| Longer than 200 characters | Read as base64 image data (an old format) |
| Anything else | `NEXT_PUBLIC_MEDIA_BASE_URL` + `/` + key |

### When something fails

- **The upload fails:** the product is not saved, and a message gives the status. The dialog stays open with everything in it.
- **The save fails after the upload:** the uploaded file stays in storage, unused. Trying again uploads a new copy. A real bucket may want a cleanup rule for unused files.
- **A picture does not load:** it is hidden, so no broken icon shows.

### Limits to know about

- The 5 MB limit is checked in the browser only. A presigned `PUT` does not limit size; to enforce it, use a presigned POST with a size condition, or check the file after upload.
- A banner can be replaced but not removed (see [the local backend](ARCHITECTURE.md#the-local-backend)), and the old file is not deleted.

## Pictures inside the page

The editor's image block offers only **Embed**: paste the address of a picture that is already online. This is how the original works. Its API has an upload route for banners but none for page content, so the editor was never given an upload function.

Two things follow: the picture depends on the other site keeping it, and templates contain image blocks with no address, which the public page skips until one is filled in.

### Adding uploads to the editor

BlockNote shows an **Upload** tab, and accepts pasted and dropped files, once it has an `uploadFile` function. In this demo it can reuse the banner route. In `PageEditor.tsx`:

```ts
import { uploadImage } from '@/modules/donations/api/uploadImage';
import { resolveMediaUrl } from '@/modules/donations/model/media';

const editor = useCreateBlockNote({
  schema: multiColumnSchema,
  dropCursor: multiColumnDropCursor,
  uploadFile: async (file) => resolveMediaUrl(await uploadImage('product', file)) ?? '',
});
```

Decide three things before using this for real:

- **A route of its own.** Banner storage may have rules that do not suit page content.
- **Address or key.** This saves the full address inside the page, so moving the bucket breaks old pages. To save keys instead, also pass BlockNote's `resolveFileUrl` and resolve them in `CampaignBlocks.tsx`.
- **Other files.** Video, audio and file blocks use the same function, and `uploadImage` does not check the type: the upload route refuses anything but JPG, PNG and WebP.
