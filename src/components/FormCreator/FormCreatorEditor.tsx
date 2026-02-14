'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Box,
  Button,
  TextField,
  Typography,
  Alert,
  Paper,
  Divider,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import AddIcon from '@mui/icons-material/Add';
import type { FormSchema, FormSection } from '@/types/form-schema';
import { SectionEditor } from './SectionEditor';
import { generateId } from '@/lib/id';

interface FormCreatorEditorProps {
  formId: string;
  initialSchema: FormSchema | null;
  formName: string;
  formDescription?: string;
  onSave: (name: string, description: string | undefined, sections: FormSection[]) => void;
  onSaveAsNewVersion?: (name: string, description: string | undefined, sections: FormSection[]) => void;
  isNewVersion?: boolean;
}

function createEmptySection(order: number): FormSection {
  return {
    id: generateId(),
    title: 'New Section',
    fields: [],
    order,
  };
}

export function FormCreatorEditor({
  formId,
  initialSchema,
  formName,
  formDescription,
  onSave,
  onSaveAsNewVersion,
}: FormCreatorEditorProps) {
  const [name, setName] = useState(formName);
  const [description, setDescription] = useState(formDescription ?? '');
  const [sections, setSections] = useState<FormSection[]>(() =>
    initialSchema?.sections?.length
      ? initialSchema.sections.map((s, i) => ({ ...s, order: i }))
      : [createEmptySection(0)]
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setName(formName);
    setDescription(formDescription ?? '');
    if (initialSchema?.sections?.length) {
      setSections(initialSchema.sections.map((s, i) => ({ ...s, order: i })));
    }
  }, [formId, formName, formDescription, initialSchema]);

  const updateSection = useCallback((index: number, section: FormSection) => {
    setSections((prev) => {
      const next = [...prev];
      next[index] = section;
      return next;
    });
  }, []);

  const addSection = useCallback(() => {
    setSections((prev) => [...prev, createEmptySection(prev.length)]);
  }, []);

  const removeSection = useCallback((index: number) => {
    setSections((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const moveSection = useCallback((index: number, direction: 1 | -1) => {
    setSections((prev) => {
      const to = index + direction;
      if (to < 0 || to >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[to]] = [next[to], next[index]];
      return next.map((s, i) => ({ ...s, order: i }));
    });
  }, []);

  const allFieldNames = sections.flatMap((s) => s.fields.map((f) => f.name)).filter(Boolean);

  const handleSave = useCallback(() => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Form name is required.');
      return;
    }
    setError(null);
    onSave(trimmedName, description.trim() || undefined, sections);
  }, [name, description, sections, onSave]);

  const handleSaveAsNewVersion = useCallback(() => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Form name is required.');
      return;
    }
    setError(null);
    onSaveAsNewVersion?.(trimmedName, description.trim() || undefined, sections);
  }, [name, description, sections, onSaveAsNewVersion]);

  return (
    <Box>
      <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
        <Typography variant="h6" gutterBottom>
          Form details
        </Typography>
        <TextField
          label="Form name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          fullWidth
          required
          sx={{ mb: 2 }}
        />
        <TextField
          label="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          fullWidth
          multiline
          rows={2}
        />
      </Paper>
      {error && (
        <Alert severity="error" onClose={() => setError(null)} sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      <Typography variant="h6" sx={{ mb: 1 }}>
        Sections & fields
      </Typography>
      {sections.map((section, index) => (
        <SectionEditor
          key={section.id}
          section={section}
          allFieldNames={allFieldNames}
          onChange={(s) => updateSection(index, s)}
          onDelete={() => removeSection(index)}
          onMoveUp={index > 0 ? () => moveSection(index, -1) : undefined}
          onMoveDown={index < sections.length - 1 ? () => moveSection(index, 1) : undefined}
          canMoveUp={index > 0}
          canMoveDown={index < sections.length - 1}
        />
      ))}
      <Button startIcon={<AddIcon />} onClick={addSection} variant="outlined" sx={{ mb: 2 }}>
        Add section
      </Button>
      <Divider sx={{ my: 2 }} />
      <Box sx={{ display: 'flex', gap: 1 }}>
        <Button variant="contained" startIcon={<SaveIcon />} onClick={handleSave}>
          {initialSchema ? 'Update current version' : 'Create form'}
        </Button>
        {initialSchema && onSaveAsNewVersion && (
          <Button variant="outlined" onClick={handleSaveAsNewVersion}>
            Save as new version
          </Button>
        )}
      </Box>
    </Box>
  );
}
