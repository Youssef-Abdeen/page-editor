import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

export interface PageHeaderProps {
  /** The page title (`h4`, rendered as the page's `h1`). */
  title: ReactNode;
  subtitle?: ReactNode;
  /** Rendered above the title, e.g. a `Breadcrumbs`. */
  breadcrumbs?: ReactNode;
  /** Buttons for the page. At the end of the title row on `sm+`, under the title on phones (text buttons are trimmed so their labels align with the title). */
  actions?: ReactNode;
}

/** Title row of an app screen. Server-component safe. */
export function PageHeader({ title, subtitle, breadcrumbs, actions }: PageHeaderProps) {
  return (
    <Box component="header">
      {breadcrumbs ? <Box sx={{ mb: 1 }}>{breadcrumbs}</Box> : null}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={{ xs: 2, sm: 3 }}
        sx={{ alignItems: { xs: 'stretch', sm: 'flex-start' }, justifyContent: 'space-between' }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h4" component="h1" dir="auto" sx={{ overflowWrap: 'anywhere' }}>
            {title}
          </Typography>
          {subtitle ? (
            <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
              {subtitle}
            </Typography>
          ) : null}
        </Box>
        {actions ? (
          <Stack
            direction="row"
            spacing={1}
            useFlexGap
            sx={(theme) => ({
              flexShrink: 0,
              flexWrap: 'wrap',
              // Phones: a text button's 24px side padding indents its label from the title edge.
              // Trim it and pull the first one out by the same amount so labels line up with the title.
              [theme.breakpoints.down('sm')]: {
                '& > .MuiButton-text': { paddingInline: theme.spacing(1) },
                '& > .MuiButton-text:first-of-type': { marginInlineStart: theme.spacing(-1) },
              },
            })}
          >
            {actions}
          </Stack>
        ) : null}
      </Stack>
    </Box>
  );
}
