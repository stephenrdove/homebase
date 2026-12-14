import type { ISODate } from '@/lib/dates';

export type DateFieldProps = {
  label: string;
  value: ISODate | null;
  onChange: (value: ISODate | null) => void;
  /** Show "Add date" / "Clear" so the date can be left empty. */
  optional?: boolean;
};
