'use client';

import { useParams, useRouter } from 'next/navigation';
import { Box, Typography, Alert, Paper } from '@mui/material';
import { DynamicFormRenderer } from '@/components/FormRenderer/DynamicFormRenderer';
import { useFormsStore } from '@/stores/formsStore';
import { useSubmissionsStore } from '@/stores/submissionsStore';
import { useDraftsStore } from '@/stores/draftsStore';

export default function FillFormPage() {
  const params = useParams();
  const router = useRouter();
  const formId = params.id as string;
  const getSchema = useFormsStore((s) => s.getSchema);
  const addSubmission = useSubmissionsStore((s) => s.addSubmission);
  const getDraft = useDraftsStore((s) => s.getDraft);
  const setDraft = useDraftsStore((s) => s.setDraft);
  const clearDraft = useDraftsStore((s) => s.clearDraft);

  const schema = getSchema(formId);
  const draft = getDraft(formId);

  if (!schema) {
    return (
      <Box>
        <Alert severity="error">Form not found.</Alert>
      </Box>
    );
  }

  const initialData = draft && draft.formVersion === schema.version ? draft.data : undefined;

  const handleSubmit = (data: Record<string, unknown>) => {
    addSubmission(formId, schema.version, data);
    clearDraft(formId);
    router.push('/submissions');
  };

  const handleSaveDraft = (data: Record<string, unknown>) => {
    setDraft(formId, schema.version, data);
  };

  return (
    <Box>
      <Typography variant="h5" fontWeight={600} gutterBottom>
        {schema.name}
      </Typography>
      <Paper variant="outlined" sx={{ p: 3 }}>
        <DynamicFormRenderer
          schema={schema}
          initialData={initialData}
          onSubmit={handleSubmit}
          onSaveDraft={handleSaveDraft}
          submitLabel="Submit"
          showDraft
          showClear
        />
      </Paper>
    </Box>
  );
}
