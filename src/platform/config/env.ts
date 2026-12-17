/** Public settings, read once here. `NEXT_PUBLIC_*` values are fixed at build time. */
export const clientEnv = {
  /** Where uploaded pictures are read from: `<base>/<key>`. The default is this app's own /media route. */
  mediaBaseUrl: (process.env.NEXT_PUBLIC_MEDIA_BASE_URL || '/media').replace(/\/$/, ''),
};
