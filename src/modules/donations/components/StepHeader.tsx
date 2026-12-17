import type { ReactNode } from 'react';
import { Box, Stack, Typography } from '@mui/material';

interface StepHeaderProps {
  /** An icon, shown white on a brand disc. */
  icon: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
}

/** The icon disc, `h2` title and optional line that open a step card. */
export default function StepHeader({ icon, title, subtitle }: StepHeaderProps) {
  return (
    <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
      <Box
        aria-hidden
        sx={{
          width: 40,
          height: 40,
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: (t) => t.radius.pill,
          bgcolor: 'primary.dark',
          color: 'common.white',
        }}
      >
        {icon}
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="h6" component="h2" sx={{ color: 'text.primary', fontWeight: 'fontWeightBold' }}>
          {title}
        </Typography>
        {subtitle ? (
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {subtitle}
          </Typography>
        ) : null}
      </Box>
    </Stack>
  );
}
