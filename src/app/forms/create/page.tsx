'use client';

import { useRouter } from 'next/navigation';
import { Box, Typography } from '@mui/material';
import type { FormSection } from '@/types/form-schema';
import { FormCreatorEditor } from '@/components/FormCreator/FormCreatorEditor';
import { useFormsStore } from '@/stores/formsStore';

export default function CreateFormPage() {
  const router = useRouter();
  const addForm = useFormsStore((s) => s.addForm);
  const updateSchema = useFormsStore((s) => s.updateSchema);

  const handleSave = (name: string, description: string | undefined, sections: FormSection[]) => {
    const form = addForm(name, description);
    updateSchema(form.meta.id, 1, { name, description, sections });
    router.push(`/forms/${form.meta.id}`);
  };

  return (
    <Box>
      <Typography variant="h5" fontWeight={600} gutterBottom>
        Create form
      </Typography>
      <FormCreatorEditor
        formId=""
        initialSchema={null}
        formName=""
        formDescription=""
        onSave={handleSave}
      />
    </Box>
  );
}
