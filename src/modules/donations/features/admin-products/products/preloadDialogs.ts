/** The product dialogs load on first open; these start the download early (hover or focus of the buttons that open them). */
export const loadCreateDialog = () => import('./CreateProductDialog');
export const loadEditDialog = () => import('./EditProductDialog');

export function preloadCreateDialog(): void {
  void loadCreateDialog();
}

export function preloadEditDialog(): void {
  void loadEditDialog();
}
