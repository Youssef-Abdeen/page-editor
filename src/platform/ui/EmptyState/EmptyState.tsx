'use client';

import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

export interface EmptyStateProps {
  title: ReactNode;
  description?: ReactNode;
  /** A MUI icon element, e.g. `<InboxOutlined />`. */
  icon?: ReactNode;
  /** Usually one Button: the way out of the empty state. */
  action?: ReactNode;
  /** Colours the icon disc. Default `neutral`. */
  tone?: 'neutral' | 'error';
}

/** "Nothing here" block: icon, title, one sentence, one action. */
export function EmptyState({ title, description, icon, action, tone = 'neutral' }: EmptyStateProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: 1,
        px: 2,
        py: { xs: 4, md: 6 },
      }}
    >
      {icon ? (
        <Box
          aria-hidden
          sx={{
            display: 'grid',
            placeItems: 'center',
            width: 56,
            height: 56,
            mb: 1,
            borderRadius: (t) => t.radius.pill,
            bgcolor: tone === 'error' ? 'error.tint.12' : 'primary.tint.8',
            color: tone === 'error' ? 'error.main' : 'primary.main',
          }}
        >
          {icon}
        </Box>
      ) : null}
      <Typography variant="h6" component="p" dir="auto">
        {title}
      </Typography>
      {description ? (
        <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: 420 }} dir="auto">
          {description}
        </Typography>
      ) : null}
      {action ? <Box sx={{ mt: 1.5 }}>{action}</Box> : null}
    </Box>
  );
}
