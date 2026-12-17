import React from 'react';
import {
  Box,
  Button,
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
import { clearNote } from '@/platform/ui/forms/clearRules';
import { productToEditForm } from '@/modules/donations/model/adminProducts';
import type { ProductStatus, ProductVisibility } from '@/types/api';
import { BannerUpload, SectionLabel } from './shared';
import PageContentCard from './PageContentCard';
import type { EditBodyProps } from './EditProductDialog';

export default function EditProductBody({ edit, bannerUploading }: EditBodyProps) {
  const { form: editForm, setForm: setEditForm, product: editProduct, busy: editing } = edit;
  return (
    <>
      <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
        <SectionLabel>Basic Info</SectionLabel>
        <TextField label="Campaign Name" required fullWidth size="small" value={editForm.name}
          onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))} />
        <TextField label="Description" fullWidth size="small" multiline rows={2} value={editForm.description}
          onChange={(e) => setEditForm((f) => ({ ...f, description: e.target.value }))}
          helperText={clearNote(editProduct?.description, editForm.description) ?? 'Short description shown in campaign listings'} />
        {editProduct && (
          <PageContentCard productId={editProduct.id} value={editProduct.long_description}
            unsaved={!!edit.bannerPreview || JSON.stringify(editForm) !== JSON.stringify(productToEditForm(editProduct))} />
        )}
        <SectionLabel>Banner Image</SectionLabel>
        <BannerUpload preview={edit.bannerPreview} existingKey={editProduct?.banner_image_key}
          uploading={bannerUploading} onSelect={edit.selectBanner} />

        <Divider />
        <SectionLabel>Status & Visibility</SectionLabel>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <FormControl fullWidth size="small">
            <InputLabel>Status</InputLabel>
            <Select label="Status" value={editForm.status}
              onChange={(e) => setEditForm((f) => ({ ...f, status: e.target.value as ProductStatus }))}>
              <MenuItem value="draft">Draft</MenuItem>
              <MenuItem value="active">Active</MenuItem>
              <MenuItem value="inactive">Inactive</MenuItem>
            </Select>
          </FormControl>
          <FormControl fullWidth size="small">
            <InputLabel>Visibility</InputLabel>
            <Select label="Visibility" value={editForm.visibility}
              onChange={(e) => setEditForm((f) => ({ ...f, visibility: e.target.value as ProductVisibility }))}>
              <MenuItem value="public">Public</MenuItem>
              <MenuItem value="members">Members Only</MenuItem>
              <MenuItem value="hidden">Hidden</MenuItem>
            </Select>
          </FormControl>
        </Box>
        <FormControlLabel
          control={<Switch checked={editForm.featured} onChange={(e) => setEditForm((f) => ({ ...f, featured: e.target.checked }))} />}
          label="Featured campaign" />

        <Divider />
        <SectionLabel>Fundraising Goal</SectionLabel>
        <TextField label="Goal ($)" fullWidth size="small" type="number" value={editForm.goal}
          onChange={(e) => setEditForm((f) => ({ ...f, goal: e.target.value }))}
          slotProps={{ htmlInput: { min: 0 } }}
          helperText={clearNote(editProduct?.goal, editForm.goal) ?? (editProduct?.goal ? 'A goal can be changed but not removed yet' : 'Leave blank for no goal')} />
        <FormControlLabel
          control={<Switch checked={editForm.close_on_goal_completion}
            onChange={(e) => setEditForm((f) => ({ ...f, close_on_goal_completion: e.target.checked }))} />}
          label="Close automatically when goal is met" />
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
        <Button onClick={() => edit.setProduct(null)} sx={{ color: 'text.secondary' }}>Cancel</Button>
        <Button variant="contained" onClick={edit.submit} disabled={editing || bannerUploading}
          startIcon={editing ? <CircularProgress size={16} color="inherit" /> : null}
          sx={{ fontWeight: 600 }}>
          {editing ? 'Saving…' : 'Save Changes'}
        </Button>
      </DialogActions>
    </>
  );
}
