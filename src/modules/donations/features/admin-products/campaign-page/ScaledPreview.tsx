import React from 'react';
import { Box } from '@mui/material';

/**
 * Shows `children` laid out at `width` px. When the pane is narrower, the whole box is scaled down
 * to the pane's width (a CSS transform), so a 1280 px desktop layout is seen at once, with its real
 * breakpoints, instead of a strip that scrolls sideways. The wrapper takes the scaled height, so the
 * pane scrolls vertically only.
 */
export default function ScaledPreview({ width, children }: { width: number; children: React.ReactNode }) {
  const outer = React.useRef<HTMLDivElement>(null);
  const inner = React.useRef<HTMLDivElement>(null);
  const [size, setSize] = React.useState({ available: 0, height: 0 });

  React.useEffect(() => {
    const o = outer.current;
    const i = inner.current;
    if (!o || !i || typeof ResizeObserver === 'undefined') return;
    const measure = () => setSize({ available: o.clientWidth, height: i.offsetHeight });
    const observer = new ResizeObserver(measure);
    observer.observe(o);
    observer.observe(i);
    return () => observer.disconnect();
  }, []);

  const scale = size.available > 0 && size.available < width ? size.available / width : 1;
  const scaled = scale < 1;
  return (
    <Box ref={outer} sx={{ width: '100%' }}>
      <Box sx={{ width: scaled ? '100%' : 'fit-content', mx: 'auto', height: scaled && size.height ? size.height * scale : 'auto', overflow: 'hidden' }}>
        <Box ref={inner} sx={{ width, transform: scaled ? `scale(${scale})` : 'none', transformOrigin: 'top left' }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
}
