import type { FormFieldDefinition, FieldCondition } from '@/types/form-schema';

export interface ValidationResult {
  valid: boolean;
  message?: string;
}

function evaluateCondition(
  condition: FieldCondition,
  formData: Record<string, unknown>
): boolean {
  const value = formData[condition.field];
  const compare = condition.value;

  switch (condition.operator) {
    case 'equals':
      return value === compare;
    case 'notEquals':
      return value !== compare;
    case 'contains':
      return typeof value === 'string' && typeof compare === 'string' && value.includes(compare);
    case 'isEmpty':
      return value === undefined || value === null || value === '';
    case 'isNotEmpty':
      return value !== undefined && value !== null && value !== '';
    case 'gt':
      return typeof value === 'number' && typeof compare === 'number' && value > compare;
    case 'gte':
      return typeof value === 'number' && typeof compare === 'number' && value >= compare;
    case 'lt':
      return typeof value === 'number' && typeof compare === 'number' && value < compare;
    case 'lte':
      return typeof value === 'number' && typeof compare === 'number' && value <= compare;
    default:
      return false;
  }
}

export function isFieldVisible(
  field: FormFieldDefinition,
  formData: Record<string, unknown>
): boolean {
  if (!field.visibleWhen?.length) return true;
  return field.visibleWhen.every((c) => evaluateCondition(c, formData));
}

export function isFieldDisabled(
  field: FormFieldDefinition,
  formData: Record<string, unknown>
): boolean {
  if (!field.disabledWhen?.length) return false;
  return field.disabledWhen.some((c) => evaluateCondition(c, formData));
}

/** Consistent "empty" check: undefined, null, '', or whitespace-only string; false for checkbox/toggle when required */
function isEmptyValue(value: unknown, field: FormFieldDefinition): boolean {
  if (value === undefined || value === null) return true;
  if (value === '') return true;
  if (typeof value === 'string' && value.trim() === '') return true;
  if ((field.type === 'checkbox' || field.type === 'toggle') && value === false) return true;
  return false;
}

/** Run validation rules in order; return the first failure so the most relevant message is shown */
export function validateField(
  field: FormFieldDefinition,
  value: unknown
): ValidationResult {
  const rules = field.validationRules ?? [];
  const empty = isEmptyValue(value, field);
  const str = typeof value === 'string' ? value : String(value ?? '');
  const num = typeof value === 'number' ? value : Number(value);

  // When value is empty: only fail with "required" if the field is required; otherwise valid
  if (empty) {
    if (field.required) {
      const requiredMsg = rules.find((r) => r.type === 'required')?.message ?? 'This field is required';
      return { valid: false, message: requiredMsg };
    }
    return { valid: true };
  }

  // Value is present: run all rules in order and return the first failure (so minLength, maxLength, etc. show instead of required)
  for (const rule of rules) {
    switch (rule.type) {
      case 'required':
        if (typeof value === 'string' && value.trim() === '') {
          return { valid: false, message: rule.message };
        }
        break;
      case 'minLength':
        if (str.length < Number(rule.value)) return { valid: false, message: rule.message };
        break;
      case 'maxLength':
        if (str.length > Number(rule.value)) return { valid: false, message: rule.message };
        break;
      case 'min':
        if (!Number.isNaN(num) && num < Number(rule.value)) return { valid: false, message: rule.message };
        break;
      case 'max':
        if (!Number.isNaN(num) && num > Number(rule.value)) return { valid: false, message: rule.message };
        break;
      case 'email': {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(str)) return { valid: false, message: rule.message };
        break;
      }
      case 'pattern':
        if (rule.value && !new RegExp(String(rule.value)).test(str)) {
          return { valid: false, message: rule.message };
        }
        break;
      default:
        break;
    }
  }
  return { valid: true };
}

export function validateForm(
  fields: FormFieldDefinition[],
  formData: Record<string, unknown>
): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const field of fields) {
    if (!isFieldVisible(field, formData)) continue;
    const result = validateField(field, formData[field.name]);
    if (!result.valid && result.message) {
      errors[field.name] = result.message;
    }
  }
  return errors;
}
