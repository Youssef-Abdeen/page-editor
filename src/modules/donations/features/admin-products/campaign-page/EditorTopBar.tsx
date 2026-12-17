import React from 'react';
import Link from 'next/link';
import { Box, Button, CircularProgress, Stack, Typography } from '@mui/material';
import { ArrowBack, AutoAwesomeMosaic, Save } from '@mui/icons-material';
import { PRODUCTS_HREF } from '../routes';

export type SaveStatus = 'saved' | 'unsaved' | 'saving';

const STATUS_TEXT: Record<SaveStatus, string> = { saved: 'Saved', unsaved: 'Unsaved changes', saving: 'Saving…' };

interface Props {
  name: string;
  status: SaveStatus;
  canChangeTemplate: boolean;
  onChangeTemplate: () => void;
  canSave: boolean;
  onSave: () => void;
  onBack: (e: React.MouseEvent) => void;
}

export default function EditorTopBar({ name, status, canChangeTemplate, onChangeTemplate, canSave, onSave, onBack }: Props) {
  return (
    <Box component="header" sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      <Button
        component={Link}
        href={PRODUCTS_HREF}
        prefetch={false}
        onClick={onBack}
        startIcon={<ArrowBack />}
        sx={{ alignSelf: 'flex-start', ml: -1 }}
      >
        Back to products
      </Button>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={{ xs: 1.5, sm: 2 }}
        sx={{ alignItems: { xs: 'stretch', sm: 'center' }, justifyContent: 'space-between' }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
            Campaign page
          </Typography>
          <Typography variant="h5" component="h1" dir="auto" sx={{ color: 'primary.dark', overflowWrap: 'anywhere' }}>
            {name}
          </Typography>
        </Box>
        <Stack direction="row" spacing={1} useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap', flexShrink: 0 }}>
          <Typography
            role="status"
            variant="body2"
            sx={{ color: status === 'unsaved' ? 'warning.dark' : 'text.secondary', mr: 1 }}
          >
            {STATUS_TEXT[status]}
          </Typography>
          <Button variant="outlined" startIcon={<AutoAwesomeMosaic />} onClick={onChangeTemplate} disabled={!canChangeTemplate}>
            Change template
          </Button>
          <Button
            variant="contained"
            color="primary"
            onClick={onSave}
            disabled={!canSave}
            startIcon={status === 'saving' ? <CircularProgress size={16} color="inherit" aria-hidden /> : <Save />}
          >
            Save
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
}
