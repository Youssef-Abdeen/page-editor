import React from 'react';
import { Box, Button, ButtonBase, Typography } from '@mui/material';
import { TEMPLATES } from './templates';

/**
 * The page templates (templates.ts). With `selected`
 * (the create dialog), the choice stays marked and can be changed.
 */
export default function TemplatePicker({ onSelect, selected }: { onSelect: (key: string) => void; selected?: string }) {
  const marks = selected !== undefined;
  return (
    <Box sx={{ mb: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
        <Typography variant="subtitle2" component="h3" sx={{ fontWeight: 700, color: 'primary.dark' }}>
          Start with a template
        </Typography>
        <Button size="small" color="inherit" sx={{ color: 'text.secondary' }} onClick={() => onSelect('blank')}
          aria-pressed={marks ? selected === 'blank' : undefined}>
          Skip and start blank
        </Button>
      </Box>
      {/* Equal cards that wrap: two a row at 375 px, more as the pane widens. */}
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(136px, 1fr))', gap: 1.5 }}>
        {Object.entries(TEMPLATES).filter(([k]) => k !== 'blank').map(([key, tpl]) => (
          <ButtonBase
            key={key}
            onClick={() => onSelect(key)}
            aria-pressed={marks ? selected === key : undefined}
            sx={(theme) => ({
              p: 2,
              display: 'block',
              textAlign: 'start',
              border: 2,
              borderColor: selected === key ? 'primary.main' : 'primary.tint.16',
              bgcolor: selected === key ? 'primary.tint.8' : undefined,
              borderRadius: theme.radius.md,
              '&:hover': { borderColor: 'primary.main', bgcolor: 'primary.tint.4' },
              '&.Mui-focusVisible': { outline: `2px solid ${theme.palette.primary.main}`, outlineOffset: 2 },
            })}
          >
            <Typography variant="body2" sx={{ fontWeight: 700, color: 'primary.dark', mb: 0.25 }}>{tpl.label}</Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
              {tpl.description}
            </Typography>
          </ButtonBase>
        ))}
      </Box>
    </Box>
  );
}
