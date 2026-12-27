/**
 * Item categories, and the extra fields each one shows in the item form.
 * Those extra fields are stored together in the `details` JSON column.
 */

export const CATEGORIES = ['HVAC', 'Exterior', 'Plumbing', 'Appliance', 'Paint', 'Other'] as const;

export type Category = (typeof CATEGORIES)[number];

export type DetailField = {
  key: string;
  label: string;
  placeholder?: string;
};

export const DETAIL_FIELDS: Record<Category, DetailField[]> = {
  HVAC: [{ key: 'filterSize', label: 'Filter size', placeholder: '16x25x1' }],
  Paint: [
    { key: 'room', label: 'Room', placeholder: 'Living room' },
    { key: 'color', label: 'Color', placeholder: 'Agreeable Gray' },
    { key: 'code', label: 'Color code', placeholder: 'SW 7029' },
    { key: 'finish', label: 'Finish', placeholder: 'Eggshell' },
  ],
  Exterior: [],
  Plumbing: [],
  Appliance: [],
  Other: [],
};

/** A suggested first reminder for a new item, by category. */
export const SUGGESTED_REMINDER: Partial<Record<Category, { title: string; intervalDays: number }>> =
  {
    HVAC: { title: 'Replace filter', intervalDays: 90 },
    Plumbing: { title: 'Check for leaks', intervalDays: 180 },
    Exterior: { title: 'Clean gutters', intervalDays: 180 },
  };

export function isCategory(value: string): value is Category {
  return (CATEGORIES as readonly string[]).includes(value);
}
