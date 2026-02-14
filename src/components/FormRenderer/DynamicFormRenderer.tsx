'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Box,
  Button,
  Grid,
  TextField,
  FormControlLabel,
  Checkbox,
  Radio,
  RadioGroup,
  Switch,
  FormHelperText,
  Paper,
  Typography,
  Alert,
} from '@mui/material';
import type { FormSchema, FormSection, FormFieldDefinition } from '@/types/form-schema';
import { isFieldVisible, isFieldDisabled, validateForm } from '@/lib/validation';

interface DynamicFormRendererProps {
  schema: FormSchema;
  initialData?: Record<string, unknown>;
  onSubmit: (data: Record<string, unknown>) => void;
  onSaveDraft?: (data: Record<string, unknown>) => void;
  submitLabel?: string;
  showDraft?: boolean;
  showClear?: boolean;
  readOnly?: boolean;
}

function getDefaultValue(field: FormFieldDefinition): unknown {
  if (field.defaultValue !== undefined && field.defaultValue !== '') {
    return field.defaultValue;
  }
  switch (field.type) {
    case 'checkbox':
    case 'toggle':
      return false;
    case 'radio':
    case 'dropdown':
      return field.options?.[0]?.value;
    default:
      return '';
  }
}

function buildInitialValues(sections: FormSection[]): Record<string, unknown> {
  const values: Record<string, unknown> = {};
  for (const section of sections) {
    for (const field of section.fields) {
      values[field.name] = getDefaultValue(field);
    }
  }
  return values;
}

function FieldRenderer({
  field,
  value,
  error,
  onChange,
  disabled,
}: {
  field: FormFieldDefinition;
  value: unknown;
  error?: string;
  onChange: (value: unknown) => void;
  disabled: boolean;
}) {
  const common = {
    fullWidth: true,
    size: 'small' as const,
    error: !!error,
    helperText: error,
    disabled,
    name: field.name,
  };

  switch (field.type) {
    case 'text':
      return (
        <TextField
          {...common}
          label={field.label}
          placeholder={field.placeholder}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    case 'email':
      return (
        <TextField
          {...common}
          type="email"
          label={field.label}
          placeholder={field.placeholder}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    case 'password':
      return (
        <TextField
          {...common}
          type="password"
          label={field.label}
          placeholder={field.placeholder}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    case 'textarea':
      return (
        <TextField
          {...common}
          label={field.label}
          placeholder={field.placeholder}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
          multiline
          rows={3}
        />
      );
    case 'date':
      return (
        <TextField
          {...common}
          type="date"
          label={field.label}
          value={typeof value === 'string' ? value : ''}
          onChange={(e) => onChange(e.target.value)}
          InputLabelProps={{ shrink: true }}
        />
      );
    case 'datetime':
      return (
        <TextField
          {...common}
          type="datetime-local"
          label={field.label}
          value={typeof value === 'string' ? value : ''}
          onChange={(e) => onChange(e.target.value)}
          InputLabelProps={{ shrink: true }}
        />
      );
    case 'dropdown':
      return (
        <TextField
          {...common}
          select
          SelectProps={{ native: true }}
          label={field.label}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
        >
          <option value="">Select...</option>
          {(field.options ?? []).map((opt) => (
            <option key={String(opt.value)} value={String(opt.value)}>
              {opt.label}
            </option>
          ))}
        </TextField>
      );
    case 'checkbox':
      return (
        <Box>
          <FormControlLabel
            control={
              <Checkbox
                checked={Boolean(value)}
                onChange={(e) => onChange(e.target.checked)}
                disabled={disabled}
              />
            }
            label={field.label}
          />
          {error && <FormHelperText error>{error}</FormHelperText>}
        </Box>
      );
    case 'radio':
      return (
        <Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
            {field.label}
            {field.required && ' *'}
          </Typography>
          <RadioGroup
            value={value ?? ''}
            onChange={(e) => onChange(e.target.value)}
            name={field.name}
          >
            {(field.options ?? []).map((opt) => (
              <FormControlLabel
                key={String(opt.value)}
                value={String(opt.value)}
                control={<Radio disabled={disabled} />}
                label={opt.label}
              />
            ))}
          </RadioGroup>
          {error && <FormHelperText error>{error}</FormHelperText>}
        </Box>
      );
    case 'toggle':
      return (
        <Box>
          <FormControlLabel
            control={
              <Switch
                checked={Boolean(value)}
                onChange={(e) => onChange(e.target.checked)}
                disabled={disabled}
              />
            }
            label={field.label}
          />
          {error && <FormHelperText error>{error}</FormHelperText>}
        </Box>
      );
    default:
      return (
        <TextField
          {...common}
          label={field.label}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
        />
      );
  }
}

export function DynamicFormRenderer({
  schema,
  initialData,
  onSubmit,
  onSaveDraft,
  submitLabel = 'Submit',
  showDraft = true,
  showClear = true,
  readOnly = false,
}: DynamicFormRendererProps) {
  const allFields = useMemo(
    () => schema.sections.flatMap((s) => s.fields),
    [schema.sections]
  );
  const defaultValues = useMemo(() => buildInitialValues(schema.sections), [schema.sections]);

  const [data, setData] = useState<Record<string, unknown>>(() => ({
    ...defaultValues,
    ...initialData,
  }));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (initialData) {
      setData({ ...defaultValues, ...initialData });
    }
  }, [initialData, defaultValues]);

  const handleChange = useCallback((name: string, value: unknown) => {
    setData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[name];
      return next;
    });
    setSubmitError(null);
  }, []);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      setSubmitError(null);
      const visibleFields = allFields.filter((f) => isFieldVisible(f, data));
      const newErrors = validateForm(visibleFields, data);
      setErrors(newErrors);
      if (Object.keys(newErrors).length > 0) {
        setSubmitError('Please fix the errors below.');
        return;
      }
      onSubmit(data);
    },
    [data, allFields, onSubmit]
  );

  const handleClear = useCallback(() => {
    setData({ ...defaultValues });
    setErrors({});
    setSubmitError(null);
  }, [defaultValues]);

  const handleSaveDraft = useCallback(() => {
    onSaveDraft?.(data);
  }, [data, onSaveDraft]);

  return (
    <form onSubmit={handleSubmit}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {schema.description && (
          <Typography variant="body2" color="text.secondary">
            {schema.description}
          </Typography>
        )}
        {submitError && (
          <Alert severity="error" onClose={() => setSubmitError(null)}>
            {submitError}
          </Alert>
        )}
        {schema.sections.map((section) => {
          const visibleSection =
            !section.visibleWhen?.length ||
            section.visibleWhen.every((c) => {
              const v = data[c.field];
              if (c.operator === 'equals') return v === c.value;
              if (c.operator === 'notEquals') return v !== c.value;
              if (c.operator === 'isEmpty') return v === undefined || v === null || v === '';
              if (c.operator === 'isNotEmpty') return v !== undefined && v !== null && v !== '';
              if (c.operator === 'contains' && typeof v === 'string' && typeof c.value === 'string')
                return v.includes(c.value);
              return true;
            });
          if (!visibleSection) return null;

          return (
            <Paper key={section.id} variant="outlined" sx={{ p: 2 }}>
              <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1 }}>
                {section.title}
              </Typography>
              {section.description && (
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  {section.description}
                </Typography>
              )}
              <Grid container spacing={2}>
                {section.fields
                  .filter((f) => isFieldVisible(f, data))
                  .map((field) => (
                    <Grid
                      size={{ xs: 12, sm: 6, md: 12 / field.columnSpan }}
                      key={field.id}
                    >
                      <FieldRenderer
                        field={field}
                        value={data[field.name]}
                        error={errors[field.name]}
                        onChange={(value) => handleChange(field.name, value)}
                        disabled={readOnly || isFieldDisabled(field, data)}
                      />
                    </Grid>
                  ))}
              </Grid>
            </Paper>
          );
        })}
        {!readOnly && (
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Button type="submit" variant="contained">
              {submitLabel}
            </Button>
            {showDraft && onSaveDraft && (
              <Button type="button" variant="outlined" onClick={handleSaveDraft}>
                Save as draft
              </Button>
            )}
            {showClear && (
              <Button type="button" variant="outlined" color="secondary" onClick={handleClear}>
                Clear form
              </Button>
            )}
          </Box>
        )}
      </Box>
    </form>
  );
}
