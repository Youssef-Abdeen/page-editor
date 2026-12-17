import DemoShell from '@/components/DemoShell';
import { ToastProvider } from '@/platform/ui/Toast';

/** The admin area: the navigation around it, and the toasts its screens show. */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <DemoShell>{children}</DemoShell>
    </ToastProvider>
  );
}
