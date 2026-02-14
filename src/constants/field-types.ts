import type { FieldType } from '@/types/form-schema';

export const FIELD_TYPE_LABELS: Record<FieldType, string> = {
  text: 'Text',
  email: 'Email',
  password: 'Password',
  textarea: 'Text Area',
  date: 'Date',
  datetime: 'Date & Time',
  dropdown: 'Dropdown',
  checkbox: 'Checkbox',
  radio: 'Radio Group',
  toggle: 'Toggle (Switch)',
};

export const FIELD_TYPES_WITH_OPTIONS: FieldType[] = ['dropdown', 'radio'];

export const COLUMN_SPAN_OPTIONS = [1, 2, 3, 4] as const;

export const CONDITION_OPERATORS = [
  { value: 'equals', label: 'Equals' },
  { value: 'notEquals', label: 'Not equals' },
  { value: 'contains', label: 'Contains' },
  { value: 'isEmpty', label: 'Is empty' },
  { value: 'isNotEmpty', label: 'Is not empty' },
  { value: 'gt', label: 'Greater than' },
  { value: 'gte', label: 'Greater or equal' },
  { value: 'lt', label: 'Less than' },
  { value: 'lte', label: 'Less or equal' },
] as const;
