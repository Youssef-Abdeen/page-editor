# Campaign page editor demo

A donation campaign's page, from the admin panel to the public site: the product list, a block (WYSIWYG) editor with a live preview at phone, tablet and desktop widths, banner uploads, and the page visitors see.

It is a frontend project. It needs no AWS, login or Stripe account: the few API routes the screens call are answered by the app itself, and changes are kept in a local folder.

## Run it

Needs Node 22.13 or later.

```bash
npm ci
npm run dev
```

Open http://localhost:3000. **Reset demo** in the menu brings the sample campaigns back.

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build`, then `npm start` | Production build |
| `npm test` | Unit and component tests |
| `npm run typecheck`, `npm run lint` | Types and lint rules |

## A five-minute tour

1. **Products → New Product.** Give it a name, pick a template, choose a banner and create it. Watch the Network tab: the picture goes out in two requests before the product is saved ([image uploads](docs/IMAGE_UPLOADS.md)).
2. **Design its page** (in the message that appears). Type on the left and the preview follows. Press `/` for the block menu; try *Two Columns*.
3. **Phone, Tablet, Desktop.** The preview changes layout, not just size ([how](docs/PREVIEW.md)).
4. **Back to products** before saving. It asks first.
5. **Save**, then **Public pages** to see the result.

Each sample campaign shows a different state:

| Campaign | Shows |
|---|---|
| Winter Food Baskets | A full page: columns, a table, lists, a toggle, a quote, code, colours |
| Spring Appeal | No page yet, so the editor opens on the template picker |
| Community Garden | An old page stored as HTML. The public page shows it; the editor cannot open it |
| Library Shelves | Damaged content. The editor is read-only until you choose to start again |
| Summer Camp 2025 | Inactive, under the Inactive filter |

## Documentation

| Read | To learn |
|---|---|
| [Architecture](docs/ARCHITECTURE.md) | The screens, the files, how data moves, and what the local backend replaces |
| [The editor](docs/EDITOR.md) | BlockNote, loading and saving, templates, the slash menu, styling |
| [The preview](docs/PREVIEW.md) | The iframe, the three widths and the scaling |
| [Image uploads](docs/IMAGE_UPLOADS.md) | Presigned uploads step by step, the checks, and pictures inside the page |
| [Content format](docs/CONTENT_FORMAT.md) | What is saved, and how it becomes safe HTML |

## Before you share or deploy it

- **Licence of the columns package.** `@blocknote/xl-multi-column` is licensed "GPL-3.0 OR PROPRIETARY"; the other BlockNote packages are MPL-2.0. Check that this suits you before you distribute the project or use the package in a closed-source product. [The editor](docs/EDITOR.md#columns) says how to remove it.
- **The local backend has no login** and writes to disk. Anyone who can reach it can change the data, so do not put it on the public internet. It also needs a server with a writable folder, so it will not keep data on serverless hosting.
