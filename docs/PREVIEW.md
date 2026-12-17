# The preview

The right side of the editor shows the campaign page as a visitor would see it on a phone (390 px), tablet (768 px) or desktop (1280 px).

```
LivePreview         the three tabs, and which width is chosen
└ ScaledPreview     shrinks the page to fit the pane
  └ PreviewFrame    an iframe as wide as the device
    └ PreviewContent   the public page's own components
```

On a screen narrower than 900 px, the editor and the preview become two tabs, Edit and Preview.

## Why an iframe

The public page changes layout with media queries: at 900 px and up, the donation card sits beside the text; below that, under it. Media queries look at the **window**, not at the box an element is in. In a 390 px `div` on a desktop, the page would still use its desktop layout, squeezed.

An iframe has a window of its own. At 390 px wide, everything inside behaves as on a phone.

## How `PreviewFrame` works

The content is not a separate page. React draws it into the iframe with a portal, so it updates with the editor and needs no messages or reloads. Styles do not cross into an iframe by themselves, so the component brings them in:

1. **An empty document** is loaded through `srcDoc`.
2. **The page's attributes** (language, font classes) are copied from `<html>` and `<body>`.
3. **Stylesheets** from the main page are copied into the iframe's `<head>`. A `MutationObserver` copies any that arrive later.
4. **MUI's styles** are written straight into the iframe by an Emotion cache pointed at its `<head>`.
5. **Theme variables** (`--mui-…`) are added again, because they live on the main page's root element.
6. **Height** follows the content through a `ResizeObserver`, so the pane scrolls and the iframe does not.

## Scaling

A 1280 px page does not fit beside an editor. `ScaledPreview` keeps the iframe at its full width and shrinks the picture of it with a CSS `transform`. The iframe still believes it is 1280 px wide, so the layout stays correct.

A transform does not change the space an element takes up, so the wrapper is given the scaled height. Otherwise a long gap would follow the page.

## What it shows

- **Page content:** the editor's current document, 300 ms after the last change (`useDebouncedValue`).
- **Title, description, banner and totals:** the saved product. They are edited in the product dialog, not here.
- **The donation card:** the real component with fixed values. It is `inert`, so it cannot be clicked or focused.

For an old HTML page the preview shows no content, because the editor could not open it. The public page still does.

## Changing the widths

Edit `FRAME_WIDTH` in `LivePreview.tsx`. To add a size, add it to the `PreviewWidth` type and `FRAME_WIDTH`, then add its tab.
