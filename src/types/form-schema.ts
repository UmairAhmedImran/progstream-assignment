export type FieldType =
  | 'text'
  | 'email'
  | 'password'
  | 'textarea'
  | 'date'
  | 'datetime'
  | 'dropdown'
  | 'checkbox'
  | 'radio'
  | 'toggle';

export type ValidationRuleType =
  | 'required'
  | 'minLength'
  | 'maxLength'
  | 'pattern'
  | 'min'
  | 'max'
  | 'email'
  | 'custom';

export interface ValidationRule {
  type: ValidationRuleType;
  value?: string | number;
  message: string;
}

export interface FieldCondition {
  field: string;
  operator: 'equals' | 'notEquals' | 'contains' | 'isEmpty' | 'isNotEmpty' | 'gt' | 'gte' | 'lt' | 'lte';
  value?: string | number | boolean;
}

export interface FormFieldOption {
  label: string;
  value: string | number | boolean;
}

export interface FormFieldDefinition {
  id: string;
  type: FieldType;
  label: string;
  name: string;
  placeholder?: string;
  required: boolean;
  defaultValue?: string | number | boolean;
  validationRules?: ValidationRule[];
  options?: FormFieldOption[];
  columnSpan: 1 | 2 | 3 | 4;
  visibleWhen?: FieldCondition[];
  disabledWhen?: FieldCondition[];
  order: number;
}

export interface FormSection {
  id: string;
  title: string;
  description?: string;
  fields: FormFieldDefinition[];
  order: number;
  visibleWhen?: FieldCondition[];
}

export interface FormSchema {
  id: string;
  version: number;
  name: string;
  description?: string;
  sections: FormSection[];
  createdAt: string;
  updatedAt: string;
}

export interface FormMeta {
  id: string;
  name: string;
  description?: string;
  currentVersion: number;
  createdAt: string;
  updatedAt: string;
}

export interface Form {
  meta: FormMeta;
  versions: FormSchema[];
}

export interface FormSubmission {
  id: string;
  formId: string;
  formVersion: number;
  data: Record<string, unknown>;
  submittedAt: string;
  updatedAt?: string;
}

export interface FormDraft {
  formId: string;
  formVersion: number;
  data: Record<string, unknown>;
  updatedAt: string;
}

export interface FormSchemaJSON {
  id: string;
  version: number;
  name: string;
  description?: string;
  sections: FormSection[];
}

export type ColumnSpan = 1 | 2 | 3 | 4;
