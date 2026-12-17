# Architecture

Next.js 15 (App Router), React 19, TypeScript, MUI 7, TanStack Query and BlockNote 0.51.

## The screens

| Address | Screen | Starts in |
|---|---|---|
| `/admin-panel/products` | Product list, with the create and edit dialogs | `features/admin-products/ProductsTab.tsx` |
| `/admin-panel/products/[id]/page` | The page editor and its preview | `features/admin-products/CampaignPageEditorScreen.tsx` |
| `/donate/[id]` | The public campaign page | `features/campaign/CampaignPage.tsx` |
| `/donate` | Links to the public pages (demo only) | `src/components/PublicCampaigns.tsx` |

Files under `src/app` only connect an address to a screen.

## The files

```
src/
  app/                     addresses, and the local API routes (v1, local-s3, media)
  modules/donations/
    features/              the screens
      admin-products/
        products/          list, dialogs, banner picker
        campaign-page/     editor, preview, templates
      campaign/            public page
    components/
      campaign-page/       the page itself: layout, stats, block renderer
    model/                 rules with no React: content reading, prices, sanitising
    api/                   queries, writes, uploadImage
  platform/                shared pieces: theme, dialogs, toasts, file picker, query client
  services/api.ts          the only file that knows the API routes
  local-backend/           stands in for the database and S3
```

Two rules keep it tidy:

- **`model/` imports no React and no BlockNote.** The rules can be tested alone, and the public page can read saved content without loading the editor.
- **`components/campaign-page/` is shared.** The public page and the editor's preview draw the page with the same components, so the preview cannot drift from the real page.

## How data moves

```mermaid
flowchart LR
  List[Product list] -->|create or edit| Mut[adminMutations.ts]
  Editor[Page editor] -->|Save| Mut
  Mut -->|banner first| Up[uploadImage.ts]
  Mut --> Api[services/api.ts]
  Up --> Api
  Api --> V1["/v1 routes"]
  Mut -->|invalidate| Cache[(Query cache)]
  Cache --> List
  Cache --> Editor
  Cache --> Public[Public page]
```

**Reads.** `useAdminProducts()` loads every product. The editor finds its product in that same list, so it usually opens from the list without a request. `useCampaign(id)` loads one product for the public page.

**Writes.** Each write invalidates the list and the public page's cache, so both read again. Nothing retries a write by itself.

**One record, two editors.** A campaign's page is one field of the product, `long_description`. The edit dialog never sends it, and the page editor sends nothing else, so neither can overwrite the other's work. This relies on the API keeping every field a `PATCH` leaves out.

## The local backend

| Route | Stands in for |
|---|---|
| `GET /v1/products`, `GET /v1/products/{id}` | The product API |
| `POST /v1/products/stripe` | Creating a product (and its Stripe price) |
| `PATCH` and `DELETE /v1/products/{id}` | Changing or deactivating a product |
| `POST /v1/products/banner/upload-url` | Getting a presigned S3 URL |
| `PUT /local-s3/{key}` | Uploading to S3 |
| `GET /media/{key}` | Reading a picture from the bucket or its CDN |
| `POST /v1/demo/reset` | Nothing: demo only |

Products are stored in `.demo-data/products.json` and pictures in `.demo-data/uploads/`. The folder is ignored by git; until the first change the samples come from `local-backend/seed.ts`.

It copies two behaviours of the original API that shape the screens:

- `null` in a `PATCH` is ignored, so a saved description, goal or banner can be replaced but not cleared. The dialogs say so under the field.
- Delete is soft: the product becomes inactive.

### Using a real backend

1. Point `request()` in `services/api.ts` at your API and add your login token there.
2. Return `{ upload_url, banner_key, expires_in }` from the upload route, with a presigned S3 `PUT` URL.
3. Set `NEXT_PUBLIC_MEDIA_BASE_URL` to the bucket or CDN address.
4. Allow your site's origin to `PUT` in the bucket's CORS rules, including the `Content-Type` header.
5. Delete `src/local-backend` and the `v1`, `local-s3` and `media` folders in `src/app`. `CampaignPageEditorScreen.test.tsx` uses the samples in `local-backend/seed.ts`, so keep a copy of those for it.

The admin screens have no login check here. Add yours in `src/app/(app)/layout.tsx`, and enforce it in the API as well.

## What was left out

The code comes from a larger platform. These parts were removed or replaced:

| Part | Here |
|---|---|
| Login and admin roles | None. Every visitor to a public page is a guest |
| Stripe checkout | A notice where the payment step would open |
| Payment accounts, partners, categories, pricing in the dialogs | Removed. The list still shows the sample values |
| The signed-in navigation | `src/components/DemoShell.tsx`, with the same measurements |
| Right-to-left pages | Removed. Each text block still follows its own text's direction |
