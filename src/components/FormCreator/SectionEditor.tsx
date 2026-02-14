'use client';

import {
  Box,
  Card,
  CardContent,
  TextField,
  IconButton,
  Button,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import type { FormSection, FormFieldDefinition } from '@/types/form-schema';
import { FieldEditor } from './FieldEditor';
import { generateId } from '@/lib/id';

const DEFAULT_FIELD: FormFieldDefinition = {
  id: '',
  type: 'text',
  label: '',
  name: '',
  required: false,
  columnSpan: 1,
  order: 0,
};

function createNewField(order: number): FormFieldDefinition {
  return {
    ...DEFAULT_FIELD,
    id: generateId(),
    name: `field_${order}`,
    order,
  };
}

interface SectionEditorProps {
  section: FormSection;
  allFieldNames: string[];
  onChange: (section: FormSection) => void;
  onDelete: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  canMoveUp: boolean;
  canMoveDown: boolean;
}

export function SectionEditor({
  section,
  allFieldNames,
  onChange,
  onDelete,
  onMoveUp,
  onMoveDown,
  canMoveUp,
  canMoveDown,
}: SectionEditorProps) {
  const update = (updates: Partial<FormSection>) => {
    onChange({ ...section, ...updates });
  };

  const addField = () => {
    const order = section.fields.length;
    const newField = createNewField(order);
    update({ fields: [...section.fields, newField] });
  };

  const updateField = (index: number, field: FormFieldDefinition) => {
    const next = [...section.fields];
    next[index] = field;
    update({ fields: next });
  };

  const removeField = (index: number) => {
    update({ fields: section.fields.filter((_, i) => i !== index) });
  };

  const moveField = (from: number, to: number) => {
    if (to < 0 || to >= section.fields.length) return;
    const next = [...section.fields];
    const [removed] = next.splice(from, 1);
    next.splice(to, 0, removed);
    const reordered = next.map((f, i) => ({ ...f, order: i }));
    update({ fields: reordered });
  };

  const allNames = allFieldNames.length > 0
    ? allFieldNames
    : section.fields.map((f) => f.name).filter(Boolean);

  return (
    <Card variant="outlined" sx={{ mb: 2 }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.5, mb: 2 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            {canMoveUp && (
              <IconButton size="small" onClick={onMoveUp} aria-label="Move section up">
                <DragIndicatorIcon sx={{ transform: 'rotate(-90deg)' }} />
              </IconButton>
            )}
            {canMoveDown && (
              <IconButton size="small" onClick={onMoveDown} aria-label="Move section down">
                <DragIndicatorIcon sx={{ transform: 'rotate(90deg)' }} />
              </IconButton>
            )}
          </Box>
          <Box sx={{ flex: 1 }}>
            <TextField
              size="small"
              label="Section title"
              value={section.title}
              onChange={(e) => update({ title: e.target.value })}
              fullWidth
              sx={{ mb: 1 }}
            />
            <TextField
              size="small"
              label="Description (optional)"
              value={section.description ?? ''}
              onChange={(e) => update({ description: e.target.value || undefined })}
              fullWidth
              multiline
            />
          </Box>
          <IconButton onClick={onDelete} color="error" aria-label="Delete section">
            <DeleteIcon />
          </IconButton>
        </Box>
        <Box sx={{ pl: 2 }}>
          {section.fields.map((field, index) => (
            <Box key={field.id} sx={{ mb: 1 }}>
              <FieldEditor
                field={field}
                allFieldNames={allNames}
                onChange={(f) => updateField(index, f)}
                onDelete={() => removeField(index)}
              />
              <Box sx={{ display: 'flex', gap: 0.5, mt: 0.5, ml: 2 }}>
                <Button
                  size="small"
                  disabled={index === 0}
                  onClick={() => moveField(index, index - 1)}
                >
                  Move up
                </Button>
                <Button
                  size="small"
                  disabled={index === section.fields.length - 1}
                  onClick={() => moveField(index, index + 1)}
                >
                  Move down
                </Button>
              </Box>
            </Box>
          ))}
          <Button startIcon={<AddIcon />} onClick={addField} variant="outlined" sx={{ mt: 1 }}>
            Add field
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
}
