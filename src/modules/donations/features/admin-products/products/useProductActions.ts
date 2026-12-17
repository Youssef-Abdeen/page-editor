import { useState } from 'react';
import {
  useActivateProduct,
  useCreateProduct,
  useDeleteProduct,
  useUpdateProduct,
} from '@/modules/donations/api/adminMutations';
import {
  buildCreateProductBody,
  buildProductUpdate,
  EMPTY_CREATE_FORM,
  EMPTY_EDIT_FORM,
  productToEditForm,
  type ProductCreateForm,
  type ProductEditForm,
} from '@/modules/donations/model/adminProducts';
import type { StripeProduct } from '@/types/api';
import { writeFailure, type Notify } from './shared';

type Product = StripeProduct;

/** `onCreated` replaces the plain success message after a create (it offers the new product's page). */
export function useProductActions(showSnackbar: Notify, onCreated?: (productId: string) => void) {
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteProductMutation = useDeleteProduct();
  const activateProduct = useActivateProduct();

  // Create product
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState<ProductCreateForm>(EMPTY_CREATE_FORM);

  // Edit product
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [editForm, setEditForm] = useState<ProductEditForm>(EMPTY_EDIT_FORM);

  // Delete
  const [deleteProduct, setDeleteProduct] = useState<Product | null>(null);

  // Banner upload
  const [createBannerFile, setCreateBannerFile] = useState<File | null>(null);
  const [createBannerPreview, setCreateBannerPreview] = useState<string | null>(null);
  const [editBannerFile, setEditBannerFile] = useState<File | null>(null);
  const [editBannerPreview, setEditBannerPreview] = useState<string | null>(null);

  const creating = createProduct.isPending;
  const editing = updateProduct.isPending;
  const deleting = deleteProductMutation.isPending;
  // The upload and the write are one mutation; the bar shows for both.
  const bannerUploading = (creating && !!createBannerFile) || (editing && !!editBannerFile);
  const activating = activateProduct.isPending ? (activateProduct.variables ?? null) : null;

  const handleBannerSelect = (file: File, mode: 'create' | 'edit') => {
    const preview = URL.createObjectURL(file);
    if (mode === 'create') { setCreateBannerFile(file); setCreateBannerPreview(preview); }
    else { setEditBannerFile(file); setEditBannerPreview(preview); }
  };

  const openCreateDialog = () => {
    setCreateForm(EMPTY_CREATE_FORM);
    setCreateBannerFile(null);
    setCreateBannerPreview(null);
    setCreateOpen(true);
  };

  const handleCreate = async () => {
    try {
      const body = buildCreateProductBody(createForm, '');
      const created = await createProduct.mutateAsync({ body, bannerFile: createBannerFile });
      setCreateOpen(false);
      setCreateForm(EMPTY_CREATE_FORM);
      setCreateBannerFile(null);
      setCreateBannerPreview(null);
      if (onCreated) onCreated(created.product_id);
      else showSnackbar('Product created successfully');
    } catch (err) {
      showSnackbar(writeFailure(err, 'Failed to create product', 'Banner'), 'error');
    }
  };

  const openEdit = (product: Product) => {
    setEditBannerFile(null);
    setEditBannerPreview(null);
    setEditProduct(product);
    setEditForm(productToEditForm(product));
  };

  const handleEdit = async () => {
    if (!editProduct) return;
    try {
      // Price fields go out only when they changed (see buildProductUpdate).
      const apiUpdate = buildProductUpdate(editForm, editProduct, { partnerId: '' });
      await updateProduct.mutateAsync({ productId: editProduct.id, update: apiUpdate, bannerFile: editBannerFile });
      setEditProduct(null);
      showSnackbar('Product updated successfully');
    } catch (err) {
      showSnackbar(writeFailure(err, 'Failed to update product', 'Banner'), 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteProduct) return;
    try {
      await deleteProductMutation.mutateAsync(deleteProduct.id);
      setDeleteProduct(null);
      showSnackbar('Product deleted successfully');
    } catch {
      showSnackbar('Failed to delete product', 'error');
    }
  };

  const handleActivate = async (product: Product) => {
    try {
      await activateProduct.mutateAsync(product.id);
      showSnackbar(`"${product.name}" is now active`);
    } catch (err) {
      showSnackbar(err instanceof Error ? err.message : 'Failed to activate product', 'error');
    }
  };

  return {
    bannerUploading,
    activating,
    activate: handleActivate,
    create: {
      open: createOpen,
      setOpen: setCreateOpen,
      form: createForm,
      setForm: setCreateForm,
      bannerPreview: createBannerPreview,
      selectBanner: (f: File) => handleBannerSelect(f, 'create'),
      busy: creating,
      start: openCreateDialog,
      submit: handleCreate,
    },
    edit: {
      product: editProduct,
      setProduct: setEditProduct,
      form: editForm,
      setForm: setEditForm,
      bannerPreview: editBannerPreview,
      selectBanner: (f: File) => handleBannerSelect(f, 'edit'),
      busy: editing,
      start: openEdit,
      submit: handleEdit,
    },
    remove: {
      product: deleteProduct,
      setProduct: setDeleteProduct,
      busy: deleting,
      submit: handleDelete,
    },
  };
}

export type ProductActions = ReturnType<typeof useProductActions>;
