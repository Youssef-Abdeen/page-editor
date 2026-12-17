import React from 'react';
import { Typography } from '@mui/material';
import ImagePickerField from '@/platform/ui/forms/ImagePickerField';
import { WEB_IMAGE_TYPES } from '@/platform/ui/forms/imageFile';
import { ImageUploadError, MAX_IMAGE_BYTES } from '@/modules/donations/api/uploadImage';
import { resolveMediaUrl } from '@/modules/donations/model/media';

export type Notify = (message: string, severity?: 'success' | 'error') => void;

/** Keeps the screen's wording for a refused image PUT. */
export const writeFailure = (err: unknown, fallback: string, label: string) =>
  err instanceof ImageUploadError ? `${label} upload failed: ${err.status}` : err instanceof Error ? err.message : fallback;

export function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <Typography variant="subtitle2" component="h3"
      sx={{ fontWeight: 700, color: 'primary.dark', mt: 1, pb: 0.5, borderBottom: 2, borderColor: 'primary.main', display: 'inline-block' }}>
      {children}
    </Typography>
  );
}

const IMAGE_RULE = { maxBytes: MAX_IMAGE_BYTES, types: WEB_IMAGE_TYPES };

interface BannerUploadProps {
  preview: string | null;
  existingKey?: string | null;
  uploading: boolean;
  onSelect: (file: File) => void;
  label?: string;
}

/** The shared picker (type and 5 MiB checks) for a banner or a logo. */
export function BannerUpload({ preview, existingKey, uploading, onSelect, label = 'Choose banner image' }: BannerUploadProps) {
  return (
    <ImagePickerField
      rule={IMAGE_RULE}
      preview={preview}
      existingSrc={resolveMediaUrl(existingKey)}
      busy={uploading}
      onSelect={onSelect}
      label={label}
      prompt="Click to upload image"
      hint="JPG, PNG, WEBP, up to 5 MB (banner: 1200x400 recommended)"
    />
  );
}
