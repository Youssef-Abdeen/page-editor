// Pure rules for the campaign page editor's stored content (a JSON string of BlockNote blocks).
// No BlockNote import here, so the editor library stays out of any bundle that only needs these.

export type StoredBlock = Record<string, unknown> & { type: string };

/** True when the stored value is empty: the editor then opens with the template picker. */
export function isBlankPageContent(value: string | null | undefined): boolean {
  return !value || value === '[]' || value === '';
}

/** True when a non-blank saved value cannot be read as a list of blocks: invalid JSON, or JSON that is not a list. */
export function isCorruptPageContent(value: string | null | undefined): boolean {
  if (isBlankPageContent(value)) return false;
  try {
    return !Array.isArray(JSON.parse(value as string));
  } catch {
    return true;
  }
}
