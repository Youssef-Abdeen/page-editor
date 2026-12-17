'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Box, Button, Typography } from '@mui/material';
import { Inventory2Outlined, OpenInNew, RestartAlt } from '@mui/icons-material';
import { ConfirmDialog } from '@/platform/ui/ConfirmDialog/ConfirmDialog';
import { useToast } from '@/platform/ui/Toast';

const NAV = [
  { href: '/admin-panel/products', label: 'Products', icon: <Inventory2Outlined /> },
  { href: '/donate', label: 'Public pages', icon: <OpenInNew /> },
];

/**
 * A small stand-in for the platform's signed-in shell. From `md` it keeps the shell's measurements (24 px
 * of padding and a 40 px top band), because the editor screen subtracts them to fill the window.
 */
export default function DemoShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const toast = useToast();
  const [asking, setAsking] = useState(false);

  const reset = async () => {
    setAsking(false);
    const res = await fetch('/v1/demo/reset', { method: 'POST' }).catch(() => null);
    // A full load, so the editor and the query cache start from the samples again.
    if (res?.ok) window.location.assign('/admin-panel/products');
    else toast.error('The demo data could not be reset');
  };

  const item = { justifyContent: 'flex-start', px: 1.5, whiteSpace: 'nowrap' } as const;
  return (
    <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, minHeight: '100vh', bgcolor: 'background.default' }}>
      <Box
        component="nav"
        aria-label="Main"
        sx={{
          display: 'flex',
          flexDirection: { xs: 'row', md: 'column' },
          flexWrap: 'wrap',
          flexShrink: 0,
          gap: 0.5,
          width: { md: 232 },
          height: { md: '100vh' },
          position: { md: 'sticky' },
          top: 0,
          p: { xs: 1, md: 2 },
          bgcolor: 'background.paper',
          borderInlineEnd: { md: 1 },
          borderBottom: { xs: 1, md: 0 },
          borderColor: 'divider',
        }}
      >
        <Typography variant="subtitle2" sx={{ display: { xs: 'none', md: 'block' }, px: 1.5, pb: 1.5, color: 'primary.dark' }}>
          Campaign page editor demo
        </Typography>
        {NAV.map(({ href, label, icon }) => {
          const current = pathname.startsWith(href);
          return (
            <Button
              key={href}
              component={Link}
              href={href}
              startIcon={icon}
              aria-current={current ? 'page' : undefined}
              sx={{ ...item, ...(current && { bgcolor: 'primary.tint.8' }) }}
            >
              {label}
            </Button>
          );
        })}
        <Button startIcon={<RestartAlt />} onClick={() => setAsking(true)} sx={{ ...item, mt: { md: 'auto' } }}>
          Reset demo
        </Button>
      </Box>
      <Box component="main" sx={{ flex: 1, minWidth: 0, p: { xs: 0, sm: 2, md: 3 } }}>
        <Box aria-hidden sx={{ display: { xs: 'none', md: 'block' }, height: (t) => t.spacing(5) }} />
        {children}
      </Box>
      <ConfirmDialog
        open={asking}
        title="Reset the demo?"
        description="Every change and uploaded picture is deleted, and the sample campaigns come back."
        confirmLabel="Reset"
        tone="danger"
        onConfirm={() => void reset()}
        onCancel={() => setAsking(false)}
      />
    </Box>
  );
}
