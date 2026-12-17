import { useEffect, useState, type MouseEvent } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Asks before leaving with unsaved changes: the browser's own prompt on reload, close or a typed
 * URL (`beforeunload`), and a dialog for the in-app links that call `intercept`.
 */
export function useLeaveGuard(dirty: boolean) {
  const router = useRouter();
  const [target, setTarget] = useState<string | null>(null);

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      // Older browsers show the prompt only when returnValue is set.
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  return {
    /** The link's click handler: lets it navigate when nothing is unsaved, otherwise asks first. */
    intercept: (href: string) => (e: MouseEvent) => {
      if (!dirty || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      setTarget(href);
    },
    asking: target !== null,
    stay: () => setTarget(null),
    leave: () => {
      if (target) router.push(target);
      setTarget(null);
    },
  };
}
