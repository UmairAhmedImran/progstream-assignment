'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Box, Typography, Button, Alert } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { SubmissionDetail } from '@/components/DataRenderer/SubmissionDetail';
import { useSubmissionsStore } from '@/stores/submissionsStore';
import { useFormsStore } from '@/stores/formsStore';

export default function SubmissionDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const getSubmission = useSubmissionsStore((s) => s.getSubmission);
  const getSchema = useFormsStore((s) => s.getSchema);

  const submission = getSubmission(id);
  const schema = submission ? getSchema(submission.formId, submission.formVersion) : undefined;
  const form = submission ? useFormsStore.getState().getForm(submission.formId) : undefined;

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
          Form version v{submission.formVersion} is not available. Displaying raw data.
        </Alert>
        <Typography variant="body2" sx={{ mt: 1 }}>
          Form: {form?.meta.name ?? submission.formId}
        </Typography>
        <pre style={{ background: '#f5f5f5', padding: 16, borderRadius: 8, overflow: 'auto' }}>
          {JSON.stringify(submission.data, null, 2)}
        </pre>
        <Button component={Link} href="/submissions" startIcon={<ArrowBackIcon />} sx={{ mt: 1 }}>
          Back to list
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
        <Button component={Link} href="/submissions" startIcon={<ArrowBackIcon />} size="small">
          Back
        </Button>
      </Box>
      <Typography variant="h5" fontWeight={600} gutterBottom>
        {schema.name} — Submission
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Version {schema.version} · Submitted {new Date(submission.submittedAt).toLocaleString()}
      </Typography>
      <SubmissionDetail schema={schema} data={submission.data} />
    </Box>
  );
}
