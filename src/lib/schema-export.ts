import type { FormSchema, FormSchemaJSON } from '@/types/form-schema';

export function toFormSchemaJSON(schema: FormSchema): FormSchemaJSON {
  return {
    id: schema.id,
    version: schema.version,
    name: schema.name,
    description: schema.description,
    sections: JSON.parse(JSON.stringify(schema.sections)),
  };
}

export function fromFormSchemaJSON(json: FormSchemaJSON): FormSchema['sections'] {
  return JSON.parse(JSON.stringify(json.sections));
}
