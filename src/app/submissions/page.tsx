'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardActions,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  IconButton,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { useSubmissionsStore } from '@/stores/submissionsStore';
import { useFormsStore } from '@/stores/formsStore';

export default function SubmissionsListPage() {
  const [formFilter, setFormFilter] = useState<string>('');
  const submissions = useSubmissionsStore((s) => s.submissions);
  const deleteSubmission = useSubmissionsStore((s) => s.deleteSubmission);
  const forms = useFormsStore((s) => s.forms);
  const getForm = useFormsStore((s) => s.getForm);

  const filtered = useMemo(() => {
    if (!formFilter) return submissions;
    return submissions.filter((s) => s.formId === formFilter);
  }, [submissions, formFilter]);

  const sorted = useMemo(
    () => [...filtered].sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()),
    [filtered]
  );

  const formName = (formId: string) => getForm(formId)?.meta.name ?? formId;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2, mb: 2 }}>
        <Typography variant="h5" fontWeight={600}>
          Submissions
        </Typography>
        <FormControl size="small" sx={{ minWidth: 200 }}>
          <InputLabel>Filter by form</InputLabel>
          <Select
            value={formFilter}
            label="Filter by form"
            onChange={(e) => setFormFilter(e.target.value)}
          >
            <MenuItem value="">All forms</MenuItem>
            {forms.map((f) => (
              <MenuItem key={f.meta.id} value={f.meta.id}>
                {f.meta.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>
      {sorted.length === 0 ? (
        <Card variant="outlined">
          <CardContent>
            <Typography color="text.secondary">No submissions yet.</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Fill a form from the Forms list to create a submission.
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          {sorted.map((sub) => (
            <Card key={sub.id} variant="outlined">
              <CardContent sx={{ py: 1.5, '&:last-child': { pb: 1.5 } }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                  <Typography variant="subtitle1">{formName(sub.formId)}</Typography>
                  <Chip label={`v${sub.formVersion}`} size="small" variant="outlined" />
                  <Typography variant="body2" color="text.secondary">
                    {new Date(sub.submittedAt).toLocaleString()}
                  </Typography>
                </Box>
              </CardContent>
              <CardActions sx={{ pt: 0 }}>
                <Button
                  component={Link}
                  href={`/submissions/${sub.id}`}
                  size="small"
                  startIcon={<VisibilityIcon />}
                >
                  View
                </Button>
                <Button
                  component={Link}
                  href={`/submissions/${sub.id}/edit`}
                  size="small"
                  startIcon={<EditIcon />}
                >
                  Edit
                </Button>
                <IconButton
                  size="small"
                  color="error"
                  onClick={() => {
                    if (typeof window !== 'undefined' && window.confirm('Delete this submission?')) {
                      deleteSubmission(sub.id);
                    }
                  }}
                  aria-label="Delete submission"
                >
                  <DeleteIcon />
                </IconButton>
              </CardActions>
            </Card>
          ))}
        </Box>
      )}
    </Box>
  );
}
