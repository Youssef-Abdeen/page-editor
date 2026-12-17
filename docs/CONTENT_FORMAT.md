# Content format

## What is saved

`long_description` is a text field holding BlockNote's document as JSON: a list of blocks.

```json
[
  {
    "id": "a1",
    "type": "heading",
    "props": { "level": 1, "textAlignment": "left" },
    "content": [{ "type": "text", "text": "Our story", "styles": { "bold": true } }],
    "children": []
  }
]
```

| Part | Meaning |
|---|---|
| `type` | The kind of block |
| `props` | Its settings: level, alignment, colours, a picture's address |
| `content` | Its text, as runs with styles, and links. A table keeps its rows here |
| `children` | Nested blocks: sub-items of a list, or the columns of a row |

List items are separate blocks side by side. There is no "list" block.

## Reading it

`readCampaignContent()` in `model/campaignContent.ts` decides how to show a saved value:

| Saved value | Shown as |
|---|---|
| A JSON list with at least one block | Blocks, through `CampaignBlocks` |
| Anything else | HTML, through `sanitizeHtml` (pages from before the block editor) |
| Empty or `[]` | No content section |

If drawing the blocks fails, an error boundary shows the HTML version instead, so one bad block cannot blank the page.

## From blocks to HTML

`CampaignBlocks.tsx` turns blocks into ordinary HTML. It does not use BlockNote, so visitors do not download the editor.

- **Lists:** neighbouring list items are gathered into one `<ul>` or `<ol>` (`blockRuns`).
- **Headings:** each goes down one level, because the campaign's name is the page's only `<h1>`. The editor's Heading 1 becomes an `<h2>`.
- **Columns:** they sit side by side and stack when the content area is under 600 px. This is a container query, so it follows the space available, not the window.
- **Tables:** they scroll sideways in their own box, with a shadow on the side that has more.
- **Colours:** BlockNote saves names such as `red`. `contentColours.ts` maps them to the theme and darkens any that would be hard to read.
- **Direction:** each text block reads left-to-right or right-to-left according to its own text.

## Safety

Saved content is treated as untrusted, even though admins write it:

- **Blocks** become React elements, so text is always escaped. Unknown block types are dropped.
- **Addresses** go through `safeUrl()`. Links may use `http`, `https`, `mailto` and `tel`; media may use `http`, `https`, `data` and `blob`. A `javascript:` link keeps its text and loses the link.
- **Old HTML** goes through `sanitizeHtml()`, which rebuilds it from a list of allowed tags and attributes. Scripts, styles, frames and event handlers are removed. *Community Garden* has a `<script>` in its saved page to show this.
- **Links to other sites** open in a new tab with `rel="noopener noreferrer"`.
