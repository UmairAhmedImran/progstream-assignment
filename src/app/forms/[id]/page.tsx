'use client';

import { useParams, useRouter } from 'next/navigation';
import { Box, Typography, Alert, Button } from '@mui/material';
import CodeIcon from '@mui/icons-material/Code';
import { FormCreatorEditor } from '@/components/FormCreator/FormCreatorEditor';
import { useFormsStore } from '@/stores/formsStore';
import { toFormSchemaJSON } from '@/lib/schema-export';
import type { FormSection } from '@/types/form-schema';

export default function EditFormPage() {
  const params = useParams();
  const router = useRouter();
  const formId = params.id as string;
  const getForm = useFormsStore((s) => s.getForm);
  const getSchema = useFormsStore((s) => s.getSchema);
  const updateFormMeta = useFormsStore((s) => s.updateFormMeta);
  const updateSchema = useFormsStore((s) => s.updateSchema);
  const addSchemaVersion = useFormsStore((s) => s.addSchemaVersion);

  const form = getForm(formId);
  const schema = getSchema(formId);

  if (!form) {
    return (
      <Box>
        <Alert severity="error">Form not found.</Alert>
      </Box>
    );
  }

  const handleSave = (name: string, description: string | undefined, sections: FormSection[]) => {
    updateFormMeta(formId, { name, description });
    if (schema) {
      updateSchema(formId, schema.version, { name, description, sections });
    }
    router.push('/forms');
  };

  const handleSaveAsNewVersion = (name: string, description: string | undefined, sections: FormSection[]) => {
    updateFormMeta(formId, { name, description });
    addSchemaVersion(formId, { name, description, sections });
    router.push('/forms');
  };

  const handleExportSchema = () => {
    if (!schema) return;
    const json = toFormSchemaJSON(schema);
    const blob = new Blob([JSON.stringify(json, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `form-${form.meta.name.replace(/\s+/g, '-')}-v${schema.version}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 2 }}>
        <Typography variant="h5" fontWeight={600}>
          Edit form: {form.meta.name}
        </Typography>
        {schema && (
          <Button variant="outlined" size="small" startIcon={<CodeIcon />} onClick={handleExportSchema}>
            Export JSON schema
          </Button>
        )}
      </Box>
      <FormCreatorEditor
        formId={formId}
        initialSchema={schema ?? null}
        formName={form.meta.name}
        formDescription={form.meta.description}
        onSave={handleSave}
        onSaveAsNewVersion={handleSaveAsNewVersion}
      />
    </Box>
  );
}
