'use client';

import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Box, Typography, Button, Alert, Paper } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { DynamicFormRenderer } from '@/components/FormRenderer/DynamicFormRenderer';
import { useSubmissionsStore } from '@/stores/submissionsStore';
import { useFormsStore } from '@/stores/formsStore';

export default function EditSubmissionPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const getSubmission = useSubmissionsStore((s) => s.getSubmission);
  const updateSubmission = useSubmissionsStore((s) => s.updateSubmission);
  const getSchema = useFormsStore((s) => s.getSchema);

  const submission = getSubmission(id);
  const schema = submission ? getSchema(submission.formId, submission.formVersion) : undefined;

  if (!submission) {
    return (
      <Box>
        <Alert severity="error">Submission not found.</Alert>
        <Button component={Link} href="/submissions" sx={{ mt: 1 }}>
          Back to list
        </Button>
      </Box>
    );
  }

  if (!schema) {
    return (
      <Box>
        <Alert severity="warning">
          Form version v{submission.formVersion} is not available. Cannot edit with layout.
        </Alert>
        <Button component={Link} href={`/submissions/${id}`} sx={{ mt: 1 }}>
          View submission
        </Button>
      </Box>
    );
  }

  const handleSubmit = (data: Record<string, unknown>) => {
    updateSubmission(id, data);
    router.push(`/submissions/${id}`);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
        <Button component={Link} href={`/submissions/${id}`} startIcon={<ArrowBackIcon />} size="small">
          Back
        </Button>
      </Box>
      <Typography variant="h5" fontWeight={600} gutterBottom>
        Edit submission
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Form: {schema.name} (v{schema.version})
      </Typography>
      <Paper variant="outlined" sx={{ p: 3 }}>
        <DynamicFormRenderer
          schema={schema}
          initialData={submission.data as Record<string, unknown>}
          onSubmit={handleSubmit}
          submitLabel="Save changes"
          showDraft={false}
          showClear={false}
        />
      </Paper>
    </Box>
  );
}
