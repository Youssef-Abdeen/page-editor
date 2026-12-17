// Platform limitation: the PATCH handlers of products, categories, partners and announcements, and the reference
// update, drop `null` and an absent key, so a field cannot be cleared once it has a value. The admin dialogs say so
// instead of pretending that blanking a field removes it.

export const CLEAR_NOT_SUPPORTED = 'Clearing this is not supported yet: the saved value stays.';

/** The note to show under a field that was emptied although it had a saved value; undefined otherwise. */
export function clearNote(saved: string | number | null | undefined, current: string): string | undefined {
  const hadValue = saved !== null && saved !== undefined && String(saved).trim() !== '';
  return hadValue && current.trim() === '' ? CLEAR_NOT_SUPPORTED : undefined;
}
