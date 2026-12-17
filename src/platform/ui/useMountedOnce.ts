import { useState } from 'react';

/** True from the first render with `open` true, and stays true: mounts a lazy dialog on first open and keeps it. */
export function useMountedOnce(open: boolean): boolean {
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);
  return mounted;
}
