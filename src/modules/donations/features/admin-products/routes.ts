/** The admin products list. */
export const PRODUCTS_HREF = '/admin-panel/products';

/** The campaign page editor screen for one product. */
export const campaignPageHref = (productId: string) => `${PRODUCTS_HREF}/${encodeURIComponent(productId)}/page`;
