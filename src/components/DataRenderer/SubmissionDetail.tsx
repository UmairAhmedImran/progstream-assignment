'use client';

import { useMemo } from 'react';
import { Box, Grid, Paper, Typography } from '@mui/material';
import type { FormSchema } from '@/types/form-schema';

interface SubmissionDetailProps {
  schema: FormSchema;
  data: Record<string, unknown>;
  layout?: 'detail' | 'compact';
}

function formatValue(value: unknown): string {
  if (value === null || value === undefined) return '—';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (value instanceof Date) return value.toLocaleString();
  return String(value);
}

export function SubmissionDetail({ schema, data, layout = 'detail' }: SubmissionDetailProps) {
  const rows = useMemo(() => {
    const out: { sectionTitle: string; fields: { label: string; value: string }[] }[] = [];
    for (const section of schema.sections) {
      const fields: { label: string; value: string }[] = [];
      for (const field of section.fields) {
        const value = data[field.name];
        fields.push({
          label: field.label || field.name,
          value: formatValue(value),
        });
      }
      if (fields.length) {
        out.push({ sectionTitle: section.title, fields });
      }
    }
    return out;
  }, [schema, data]);

  if (layout === 'compact') {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        {rows.flatMap((r) => r.fields).map((f, i) => (
          <Box key={i} sx={{ display: 'flex', gap: 1 }}>
            <Typography variant="body2" color="text.secondary" sx={{ minWidth: 120 }}>
              {f.label}:
            </Typography>
            <Typography variant="body2">{f.value}</Typography>
          </Box>
        ))}
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {rows.map(({ sectionTitle, fields }) => (
        <Paper key={sectionTitle} variant="outlined" sx={{ p: 2 }}>
          <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1 }}>
            {sectionTitle}
          </Typography>
          <Grid container spacing={2}>
            {fields.map((f, i) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={i}>
                <Typography variant="caption" color="text.secondary" display="block">
                  {f.label}
                </Typography>
                <Typography variant="body1">{f.value}</Typography>
              </Grid>
            ))}
          </Grid>
        </Paper>
      ))}
    </Box>
  );
}
