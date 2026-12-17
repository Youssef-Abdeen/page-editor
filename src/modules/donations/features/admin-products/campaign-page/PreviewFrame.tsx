import React from 'react';
import { createPortal } from 'react-dom';
import createCache, { type EmotionCache } from '@emotion/cache';
import { CacheProvider } from '@emotion/react';
import { Box, CssBaseline, GlobalStyles } from '@mui/material';
import { useTheme } from '@mui/material/styles';

/** The page's stylesheets (globals, fonts, BlockNote), not Emotion's: the frame has its own cache. */
const isSheet = (n: Node): n is HTMLLinkElement | HTMLStyleElement =>
  (n instanceof HTMLLinkElement && n.rel === 'stylesheet') || (n instanceof HTMLStyleElement && !n.hasAttribute('data-emotion'));

/**
 * Renders `children` in an iframe of `width` (a CSS width), so media queries see the frame as the
 * viewport: the public page's breakpoints apply as on a device of that width. A div of that width would
 * not do: media queries answer to the window, and the public page's layout is built on them.
 *
 * The children are a React portal into the frame's body, so they keep this tree's context (theme,
 * query client); styles go in through an Emotion cache on the frame's head, and the page's stylesheets
 * are copied in, with the theme's CSS variables. The frame grows to its content's height; the dialog scrolls.
 */
export default function PreviewFrame({ width, title, children }: { width: string | number; title: string; children: React.ReactNode }) {
  const [frame, setFrame] = React.useState<{ doc: Document; cache: EmotionCache } | null>(null);
  const [height, setHeight] = React.useState(600);
  // The theme's CSS variables (--mui-*) live on the page's :root; the frame needs its own copy.
  const theme = useTheme();
  const themeVars = React.useMemo(() => ('generateStyleSheets' in theme && typeof theme.generateStyleSheets === 'function' ? theme.generateStyleSheets() : []), [theme]);
  const ref = React.useRef<HTMLIFrameElement>(null);
  const content = React.useRef<HTMLDivElement>(null);
  const attached = React.useRef<Document | null>(null);

  const attach = React.useCallback(() => {
    const doc = ref.current?.contentDocument;
    if (!doc || !doc.head || !doc.body || attached.current === doc) return;
    attached.current = doc;
    // lang, the font classes and the colour-scheme attribute, as on the page.
    for (const [from, to] of [[document.documentElement, doc.documentElement], [document.body, doc.body]] as const) {
      for (const { name, value } of Array.from(from.attributes)) if (name !== 'style') to.setAttribute(name, value);
    }
    document.head.childNodes.forEach((n) => { if (isSheet(n)) doc.head.appendChild(n.cloneNode(true)); });
    setFrame({ doc, cache: createCache({ key: 'preview', container: doc.head }) });
  }, []);

  // A frame from srcDoc may already be loaded by the time the effect runs.
  React.useEffect(() => {
    const doc = ref.current?.contentDocument;
    if (doc?.readyState === 'complete' && doc.body) attach();
  }, [attach]);

  React.useEffect(() => {
    if (!frame) return;
    const { doc } = frame;
    // Stylesheets the page adds later (a lazy chunk's CSS) are copied too.
    const added = new MutationObserver((records) => {
      records.forEach((r) => r.addedNodes.forEach((n) => { if (isSheet(n)) doc.head.appendChild(n.cloneNode(true)); }));
    });
    added.observe(document.head, { childList: true });
    const win = doc.defaultView;
    const box = content.current;
    const resize = win && box && typeof win.ResizeObserver === 'function' ? new win.ResizeObserver(() => setHeight(Math.ceil(box.getBoundingClientRect().height))) : null;
    if (box) resize?.observe(box);
    return () => { added.disconnect(); resize?.disconnect(); };
  }, [frame]);

  return (
    <>
      <Box
        component="iframe"
        ref={ref}
        title={title}
        srcDoc="<!doctype html><html><head><meta charset='utf-8'><meta name='viewport' content='width=device-width, initial-scale=1'></head><body></body></html>"
        onLoad={attach}
        sx={{ display: 'block', width, maxWidth: 'none', height, border: 0, bgcolor: 'background.default' }}
      />
      {frame && createPortal(
        <CacheProvider value={frame.cache}>
          <GlobalStyles styles={themeVars} />
          <CssBaseline />
          <div ref={content}>{children}</div>
        </CacheProvider>,
        frame.doc.body,
      )}
    </>
  );
}
