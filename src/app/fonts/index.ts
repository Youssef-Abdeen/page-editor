import localFont from 'next/font/local';
import './fallback.css';

// A self-hosted copy of Roboto (variable font, SIL Open Font License: see OFL-Roboto.txt). One loader
// call per unicode-range subset, both declaring the same family, so the browser downloads only what a
// page uses. The size-adjusted fallback face is in fallback.css.

export const robotoLatinExt = localFont({
  src: [
    { path: './roboto-latin-ext.woff2', weight: '300', style: 'normal' },
    { path: './roboto-latin-ext.woff2', weight: '400', style: 'normal' },
    { path: './roboto-latin-ext.woff2', weight: '500', style: 'normal' },
    { path: './roboto-latin-ext.woff2', weight: '700', style: 'normal' },
  ],
  declarations: [
    { prop: 'font-family', value: 'Roboto' },
    { prop: 'font-stretch', value: '100%' },
    { prop: 'unicode-range', value: 'u+0100-02ba,u+02bd-02c5,u+02c7-02cc,u+02ce-02d7,u+02dd-02ff,u+0304,u+0308,u+0329,u+1d00-1dbf,u+1e00-1e9f,u+1ef2-1eff,u+2020,u+20a0-20ab,u+20ad-20c4,u+2113,u+2c60-2c7f,u+a720-a7ff' },
  ],
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
});

export const roboto = localFont({
  src: [
    { path: './roboto-latin.woff2', weight: '300', style: 'normal' },
    { path: './roboto-latin.woff2', weight: '400', style: 'normal' },
    { path: './roboto-latin.woff2', weight: '500', style: 'normal' },
    { path: './roboto-latin.woff2', weight: '700', style: 'normal' },
  ],
  declarations: [
    { prop: 'font-family', value: 'Roboto' },
    { prop: 'font-stretch', value: '100%' },
    { prop: 'unicode-range', value: 'u+00??,u+0131,u+0152-0153,u+02bb-02bc,u+02c6,u+02da,u+02dc,u+0304,u+0308,u+0329,u+2000-206f,u+20ac,u+2122,u+2191,u+2193,u+2212,u+2215,u+feff,u+fffd' },
  ],
  display: 'swap',
  variable: '--font-roboto',
  adjustFontFallback: false,
  fallback: ["'Roboto Fallback'"],
});
