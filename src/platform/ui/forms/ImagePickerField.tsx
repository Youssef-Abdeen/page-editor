'use client';

import React, { useRef, useState } from 'react';
import { alpha, Box, ButtonBase, FormHelperText, LinearProgress, Typography } from '@mui/material';
import { ImageNotSupported } from '@mui/icons-material';
import { acceptAttribute, imageFileError, type ImageRule } from './imageFile';

export interface ImagePickerFieldProps {
  rule: ImageRule;
  /** Local preview of the file just chosen. */
  preview?: string | null;
  /** The picture already saved, shown until a new file is chosen. */
  existingSrc?: string | null;
  /** Shows a progress bar over the picture. */
  busy?: boolean;
  /** Blocks choosing a file (while a chosen one is still being processed). */
  disabled?: boolean;
  /** Called only with a file that passed the rule. */
  onSelect: (file: File) => void;
  /** Accessible name of the pick button. */
  label: string;
  prompt?: string;
  hint?: string;
  height?: number;
}

/**
 * The picture box of the admin dialogs (banner, logo, photo). A refused file (wrong type or too large) is not
 * passed on: the reason shows under the box and the previous choice stays.
 */
export default function ImagePickerField({
  rule,
  preview = null,
  existingSrc = null,
  busy = false,
  disabled = false,
  onSelect,
  label,
  prompt = 'Click to upload image',
  hint,
  height = 140,
}: ImagePickerFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const shown = preview ?? existingSrc;

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    const refused = imageFileError(file, rule);
    setError(refused);
    if (!refused) onSelect(file);
  };

  return (
    <Box>
      <ButtonBase
        aria-label={label}
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
        sx={(theme) => ({
          width: '100%',
          height,
          border: `2px dashed ${alpha(theme.palette.primary.main, 0.4)}`,
          borderRadius: theme.radius.md,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          position: 'relative',
          bgcolor: alpha(theme.palette.primary.main, 0.04),
          '&:hover': { borderColor: 'primary.main', bgcolor: alpha(theme.palette.primary.main, 0.08) },
          '&.Mui-focusVisible': { outline: `2px solid ${theme.palette.primary.main}`, outlineOffset: 2 },
        })}
      >
        {shown ? (
          <Box
            component="img"
            src={shown}
            alt=""
            sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        ) : (
          <Box component="span" sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5 }}>
            <ImageNotSupported color="disabled" />
            <Typography component="span" variant="caption" color="text.secondary">
              {prompt}
            </Typography>
            {hint && (
              <Typography component="span" variant="caption" color="text.secondary">
                {hint}
              </Typography>
            )}
          </Box>
        )}
        {busy && (
          <Box component="span" sx={{ position: 'absolute', bottom: 0, insetInline: 0 }}>
            <LinearProgress />
          </Box>
        )}
      </ButtonBase>
      <input
        ref={inputRef}
        type="file"
        accept={acceptAttribute(rule.types)}
        hidden
        onChange={(e) => {
          handleFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
      {error && (
        <FormHelperText error role="alert">
          {error}
        </FormHelperText>
      )}
    </Box>
  );
}
