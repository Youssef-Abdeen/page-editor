import React from 'react';
import {
  Box,
  Typography,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  CircularProgress,
  Switch,
  FormControlLabel,
  Divider,
} from '@mui/material';
import { Close } from '@mui/icons-material';
import { isCreateProductDisabled } from '@/modules/donations/model/adminProducts';
import type { ProductStatus, ProductVisibility } from '@/types/api';
import type { ProductActions } from './useProductActions';
import { BannerUpload, SectionLabel } from './shared';
import TemplatePicker from '../campaign-page/TemplatePicker';
import { templateKeyOf, templateValue } from '../campaign-page/templates';

interface Props {
  create: ProductActions['create'];
  bannerUploading: boolean;
  isMobile: boolean;
}

export default function CreateProductDialog({
  create,
  bannerUploading,
  isMobile,
}: Props) {
  const { form: createForm, setForm: setCreateForm, busy: creating } = create;
  return (
    <Dialog aria-labelledby="create-product-title" open={create.open} onClose={() => create.setOpen(false)} maxWidth="md" fullWidth fullScreen={isMobile}>
      <DialogTitle sx={{ fontWeight: 700, color: 'primary.dark', pb: 1 }}>
        <span id="create-product-title">New Product</span>
        <IconButton aria-label="Close" onClick={() => create.setOpen(false)} sx={{ position: 'absolute', right: 12, top: 12 }}><Close /></IconButton>
      </DialogTitle>
      <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
        <SectionLabel>Basic Info</SectionLabel>
        <TextField label="Campaign Name" required fullWidth size="small" value={createForm.name}
          onChange={(e) => setCreateForm((f) => ({ ...f, name: e.target.value }))} />
        <TextField label="Description" fullWidth size="small" multiline rows={2} value={createForm.description}
          onChange={(e) => setCreateForm((f) => ({ ...f, description: e.target.value }))}
          helperText="Short description shown in campaign listings" />
        <Box>
          <TemplatePicker selected={templateKeyOf(createForm.long_description)}
            onSelect={(key) => setCreateForm((f) => ({ ...f, long_description: templateValue(key) }))} />
          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: -1 }}>
            The page starts from this template. Once the campaign is created, you can design its page.
          </Typography>
        </Box>
        <SectionLabel>Banner Image</SectionLabel>
        <BannerUpload preview={create.bannerPreview} existingKey={undefined} uploading={bannerUploading}
          onSelect={create.selectBanner} />
        <Divider />
        <SectionLabel>Status & Visibility</SectionLabel>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <FormControl fullWidth size="small">
            <InputLabel>Status</InputLabel>
            <Select label="Status" value={createForm.status}
              onChange={(e) => setCreateForm((f) => ({ ...f, status: e.target.value as ProductStatus }))}>
              <MenuItem value="draft">Draft</MenuItem>
              <MenuItem value="active">Active</MenuItem>
              <MenuItem value="inactive">Inactive</MenuItem>
            </Select>
          </FormControl>
          <FormControl fullWidth size="small">
            <InputLabel>Visibility</InputLabel>
            <Select label="Visibility" value={createForm.visibility}
              onChange={(e) => setCreateForm((f) => ({ ...f, visibility: e.target.value as ProductVisibility }))}>
              <MenuItem value="public">Public</MenuItem>
              <MenuItem value="members">Members Only</MenuItem>
              <MenuItem value="hidden">Hidden</MenuItem>
            </Select>
          </FormControl>
        </Box>
        <FormControlLabel
          control={<Switch checked={createForm.featured} onChange={(e) => setCreateForm((f) => ({ ...f, featured: e.target.checked }))} />}
          label="Featured campaign" />

        <Divider />
        <SectionLabel>Fundraising Goal</SectionLabel>
        <TextField label="Goal ($)" fullWidth size="small" type="number" value={createForm.goal}
          onChange={(e) => setCreateForm((f) => ({ ...f, goal: e.target.value }))}
          slotProps={{ htmlInput: { min: 0 } }} helperText="Leave blank for no goal" />
        <FormControlLabel
          control={<Switch checked={createForm.close_on_goal_completion}
            onChange={(e) => setCreateForm((f) => ({ ...f, close_on_goal_completion: e.target.checked }))} />}
          label="Close automatically when goal is met" />
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
        <Button onClick={() => create.setOpen(false)} sx={{ color: 'text.secondary' }}>Cancel</Button>
        <Button variant="contained" onClick={create.submit}
          disabled={isCreateProductDisabled(createForm, creating)}
          startIcon={creating ? <CircularProgress size={16} color="inherit" /> : null}
          sx={{ fontWeight: 600 }}>
          {creating ? 'Creating…' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
