'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardActions,
  Button,
  IconButton,
  Grid,
  Chip,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { useFormsStore } from '@/stores/formsStore';

export default function FormsListPage() {
  const forms = useFormsStore((s) => s.forms);
  const deleteForm = useFormsStore((s) => s.deleteForm);

  const sortedForms = useMemo(
    () => [...forms].sort((a, b) => new Date(b.meta.updatedAt).getTime() - new Date(a.meta.updatedAt).getTime()),
    [forms]
  );

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h5" fontWeight={600}>
          Forms
        </Typography>
        <Button component={Link} href="/forms/create" variant="contained" startIcon={<AddIcon />}>
          Create form
        </Button>
      </Box>
      {sortedForms.length === 0 ? (
        <Card variant="outlined">
          <CardContent>
            <Typography color="text.secondary">No forms yet. Create one to get started.</Typography>
            <Button component={Link} href="/forms/create" sx={{ mt: 1, p: 0 }}>
              Create form
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={2}>
          {sortedForms.map((form) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={form.meta.id}>
              <Card variant="outlined" sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <Typography variant="h6">{form.meta.name}</Typography>
                    <Chip label={`v${form.meta.currentVersion}`} size="small" />
                  </Box>
                  {form.meta.description && (
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      {form.meta.description}
                    </Typography>
                  )}
                </CardContent>
                <CardActions sx={{ justifyContent: 'space-between' }}>
                  <Box>
                    <Button
                      component={Link}
                      href={`/forms/${form.meta.id}/fill`}
                      size="small"
                      startIcon={<PlayArrowIcon />}
                    >
                      Fill
                    </Button>
                    <Button
                      component={Link}
                      href={`/forms/${form.meta.id}`}
                      size="small"
                      startIcon={<EditIcon />}
                    >
                      Edit
                    </Button>
                  </Box>
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => {
                      if (typeof window !== 'undefined' && window.confirm('Delete this form?')) {
                        deleteForm(form.meta.id);
                      }
                    }}
                    aria-label="Delete form"
                  >
                    <DeleteIcon />
                  </IconButton>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}
