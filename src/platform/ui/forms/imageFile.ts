// Pure rules for the image pickers of the admin tabs: which files are accepted and the message for a refused one.

export interface ImageRule {
  /** Larger files are refused. */
  maxBytes: number;
  /** Accepted MIME types; `image/*` accepts any image. */
  types: readonly string[];
}

export const FIVE_MIB = 5 * 1024 * 1024;

export const WEB_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const WEB_IMAGE_TYPES_WITH_GIF = [...WEB_IMAGE_TYPES, 'image/gif'] as const;

const TYPE_NAMES: Record<string, string> = {
  'image/jpeg': 'JPG',
  'image/png': 'PNG',
  'image/webp': 'WEBP',
  'image/gif': 'GIF',
};

/** "6.2 MB", "340 KB". */
export function formatFileSize(bytes: number): string {
  const mib = 1024 * 1024;
  return bytes >= mib ? `${(bytes / mib).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/** "JPG, PNG or WEBP". */
export function imageTypesLabel(types: readonly string[]): string {
  const names = types.map((t) => TYPE_NAMES[t] ?? t.replace(/^image\//, '').toUpperCase());
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} or ${names[names.length - 1]}` : (names[0] ?? '');
}

function acceptsType(types: readonly string[], type: string): boolean {
  return types.some((t) => (t.endsWith('/*') ? type.startsWith(t.slice(0, -1)) : t === type));
}

/** The value for an `<input accept>`. */
export function acceptAttribute(types: readonly string[]): string {
  return types.join(',');
}

/** Why a file is refused, or null when it is fine. The type is checked first. */
export function imageFileError(file: { name: string; type: string; size: number }, rule: ImageRule): string | null {
  if (!acceptsType(rule.types, file.type)) {
    const wildcard = rule.types.some((t) => t.endsWith('/*'));
    return wildcard ? `${file.name} is not an image. Choose an image file.` : `${file.name} is not a supported image. Use ${imageTypesLabel(rule.types)}.`;
  }
  if (file.size > rule.maxBytes) {
    return `${file.name} is too large (${formatFileSize(file.size)}). The limit is ${formatFileSize(rule.maxBytes)}.`;
  }
  return null;
}
