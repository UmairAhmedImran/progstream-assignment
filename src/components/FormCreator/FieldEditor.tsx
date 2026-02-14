'use client';

import { useState } from 'react';
import {
  Box,
  TextField,
  FormControlLabel,
  Switch,
  Button,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  IconButton,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip,
  Stack,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import type { FormFieldDefinition, ValidationRule, FieldCondition, FormFieldOption } from '@/types/form-schema';
import { FIELD_TYPE_LABELS, FIELD_TYPES_WITH_OPTIONS, COLUMN_SPAN_OPTIONS, CONDITION_OPERATORS } from '@/constants/field-types';

interface FieldEditorProps {
  field: FormFieldDefinition;
  allFieldNames: string[];
  onChange: (field: FormFieldDefinition) => void;
  onDelete: () => void;
}

function OptionsEditor({
  options,
  onChange,
}: {
  options: FormFieldOption[];
  onChange: (options: FormFieldOption[]) => void;
}) {
  const addOption = () => {
    onChange([...options, { label: '', value: '' }]);
  };
  const updateOption = (index: number, key: 'label' | 'value', value: string) => {
    const next = [...options];
    next[index] = { ...next[index], [key]: value };
    onChange(next);
  };
  const removeOption = (index: number) => {
    onChange(options.filter((_, i) => i !== index));
  };

  return (
    <Box>
      <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
        Options
      </Typography>
      {options.map((opt, i) => (
        <Stack key={i} direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
          <TextField
            size="small"
            label="Label"
            value={opt.label}
            onChange={(e) => updateOption(i, 'label', e.target.value)}
            sx={{ flex: 1 }}
          />
          <TextField
            size="small"
            label="Value"
            value={String(opt.value)}
            onChange={(e) => updateOption(i, 'value', e.target.value)}
            sx={{ flex: 1 }}
          />
          <IconButton size="small" onClick={() => removeOption(i)} color="error">
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Stack>
      ))}
      <Button size="small" startIcon={<AddIcon />} onClick={addOption}>
        Add option
      </Button>
    </Box>
  );
}

function ValidationRuleEditor({
  rules,
  onChange,
}: {
  rules: ValidationRule[];
  onChange: (rules: ValidationRule[]) => void;
}) {
  const addRule = () => {
    onChange([...rules, { type: 'required', message: 'This field is required' }]);
  };
  const updateRule = (index: number, updates: Partial<ValidationRule>) => {
    const next = [...rules];
    next[index] = { ...next[index], ...updates };
    onChange(next);
  };
  const removeRule = (index: number) => {
    onChange(rules.filter((_, i) => i !== index));
  };

  return (
    <Box>
      <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
        Validation rules
      </Typography>
      {rules.map((r, i) => (
        <Stack key={i} direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }} flexWrap="wrap">
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Type</InputLabel>
            <Select
              value={r.type}
              label="Type"
              onChange={(e) => updateRule(i, { type: e.target.value as ValidationRule['type'] })}
            >
              <MenuItem value="required">Required</MenuItem>
              <MenuItem value="minLength">Min length</MenuItem>
              <MenuItem value="maxLength">Max length</MenuItem>
              <MenuItem value="min">Min</MenuItem>
              <MenuItem value="max">Max</MenuItem>
              <MenuItem value="email">Email</MenuItem>
              <MenuItem value="pattern">Pattern</MenuItem>
            </Select>
          </FormControl>
          {(r.type === 'minLength' || r.type === 'maxLength' || r.type === 'min' || r.type === 'max' || r.type === 'pattern') && (
            <TextField
              size="small"
              label="Value"
              type={r.type === 'pattern' ? 'text' : 'number'}
              value={r.value ?? ''}
              onChange={(e) => updateRule(i, { value: r.type === 'pattern' ? e.target.value : Number(e.target.value) })}
              sx={{ width: 100 }}
            />
          )}
          <TextField
            size="small"
            label="Message"
            value={r.message}
            onChange={(e) => updateRule(i, { message: e.target.value })}
            sx={{ flex: 1, minWidth: 140 }}
          />
          <IconButton size="small" onClick={() => removeRule(i)} color="error">
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Stack>
      ))}
      <Button size="small" startIcon={<AddIcon />} onClick={addRule}>
        Add rule
      </Button>
    </Box>
  );
}

function ConditionEditor({
  conditions,
  allFieldNames,
  onChange,
  label,
}: {
  conditions: FieldCondition[];
  allFieldNames: string[];
  onChange: (c: FieldCondition[]) => void;
  label: string;
}) {
  const add = () => {
    onChange([...conditions, { field: allFieldNames[0] ?? '', operator: 'equals', value: '' }]);
  };
  const update = (index: number, updates: Partial<FieldCondition>) => {
    const next = [...conditions];
    next[index] = { ...next[index], ...updates };
    onChange(next);
  };
  const remove = (index: number) => {
    onChange(conditions.filter((_, i) => i !== index));
  };

  return (
    <Box>
      <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
        {label}
      </Typography>
      {conditions.map((c, i) => (
        <Stack key={i} direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }} flexWrap="wrap">
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Field</InputLabel>
            <Select
              value={c.field}
              label="Field"
              onChange={(e) => update(i, { field: e.target.value })}
            >
              {allFieldNames.map((name) => (
                <MenuItem key={name} value={name}>{name}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Operator</InputLabel>
            <Select
              value={c.operator}
              label="Operator"
              onChange={(e) => update(i, { operator: e.target.value as FieldCondition['operator'] })}
            >
              {CONDITION_OPERATORS.map((op) => (
                <MenuItem key={op.value} value={op.value}>{op.label}</MenuItem>
              ))}
            </Select>
          </FormControl>
          {!['isEmpty', 'isNotEmpty'].includes(c.operator) && (
            <TextField
              size="small"
              label="Value"
              value={c.value ?? ''}
              onChange={(e) => {
                const v = e.target.value;
                const num = Number(v);
                update(i, { value: Number.isNaN(num) ? v : num });
              }}
              sx={{ width: 100 }}
            />
          )}
          <IconButton size="small" onClick={() => remove(i)} color="error">
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Stack>
      ))}
      <Button size="small" startIcon={<AddIcon />} onClick={add} disabled={allFieldNames.length === 0}>
        Add condition
      </Button>
    </Box>
  );
}

export function FieldEditor({ field, allFieldNames, onChange, onDelete }: FieldEditorProps) {
  const [expanded, setExpanded] = useState(true);
  const hasOptions = FIELD_TYPES_WITH_OPTIONS.includes(field.type);

  const update = (updates: Partial<FormFieldDefinition>) => {
    onChange({ ...field, ...updates });
  };

  const handleDeleteKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      onDelete();
    }
  };

  return (
    <Accordion expanded={expanded} onChange={() => setExpanded(!expanded)} sx={{ mb: 1 }}>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
          <Chip label={FIELD_TYPE_LABELS[field.type]} size="small" />
          <Typography variant="body2">{field.label || field.name || 'Unnamed field'}</Typography>
          <Box
            component="span"
            role="button"
            tabIndex={0}
            onClick={(e) => { e.stopPropagation(); onDelete(); }}
            onKeyDown={handleDeleteKeyDown}
            aria-label="Delete field"
            sx={{
              ml: 'auto',
              p: 0.5,
              color: 'error.main',
              cursor: 'pointer',
              borderRadius: 1,
              '&:hover': { bgcolor: 'action.hover' },
              '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main' },
            }}
          >
            <DeleteIcon sx={{ fontSize: 20 }} />
          </Box>
        </Box>
      </AccordionSummary>
      <AccordionDetails>
        <Stack spacing={2}>
          <FormControl size="small" sx={{ minWidth: 180 }}>
            <InputLabel>Field type</InputLabel>
            <Select
              value={field.type}
              label="Field type"
              onChange={(e) => update({ type: e.target.value as FormFieldDefinition['type'] })}
            >
              {(Object.entries(FIELD_TYPE_LABELS) as [FormFieldDefinition['type'], string][]).map(([t, l]) => (
                <MenuItem key={t} value={t}>{l}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            size="small"
            label="Label"
            value={field.label}
            onChange={(e) => update({ label: e.target.value })}
            fullWidth
          />
          <TextField
            size="small"
            label="Name (key)"
            value={field.name}
            onChange={(e) => update({ name: e.target.value })}
            fullWidth
            helperText="Unique key for form data"
          />
          <TextField
            size="small"
            label="Placeholder"
            value={field.placeholder ?? ''}
            onChange={(e) => update({ placeholder: e.target.value || undefined })}
            fullWidth
          />
          <FormControlLabel
            control={
              <Switch
                checked={field.required}
                onChange={(e) => update({ required: e.target.checked })}
              />
            }
            label="Required"
          />
          {field.type !== 'checkbox' && field.type !== 'toggle' && (
            <TextField
              size="small"
              label="Default value"
              value={field.defaultValue ?? ''}
              onChange={(e) => update({ defaultValue: e.target.value || undefined })}
              fullWidth
            />
          )}
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Column span</InputLabel>
            <Select
              value={field.columnSpan}
              label="Column span"
              onChange={(e) => update({ columnSpan: Number(e.target.value) as FormFieldDefinition['columnSpan'] })}
            >
              {COLUMN_SPAN_OPTIONS.map((n) => (
                <MenuItem key={n} value={n}>{n}</MenuItem>
              ))}
            </Select>
          </FormControl>
          {hasOptions && (
            <OptionsEditor
              options={field.options ?? []}
              onChange={(options) => update({ options })}
            />
          )}
          <Box>
            <ValidationRuleEditor
              rules={field.validationRules ?? []}
              onChange={(validationRules) => update({ validationRules })}
            />
          </Box>
          <ConditionEditor
            label="Visible when (all must match)"
            conditions={field.visibleWhen ?? []}
            allFieldNames={allFieldNames.filter((n) => n !== field.name)}
            onChange={(visibleWhen) => update({ visibleWhen })}
          />
          <ConditionEditor
            label="Disabled when (any matches)"
            conditions={field.disabledWhen ?? []}
            allFieldNames={allFieldNames.filter((n) => n !== field.name)}
            onChange={(disabledWhen) => update({ disabledWhen })}
          />
        </Stack>
      </AccordionDetails>
    </Accordion>
  );
}
