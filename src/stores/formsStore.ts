import { create } from 'zustand';
import type { Form, FormMeta, FormSchema } from '@/types/form-schema';
import { generateId } from '@/lib/id';

interface FormsState {
  forms: Form[];
  addForm: (name: string, description?: string) => Form;
  updateFormMeta: (id: string, meta: Partial<Pick<FormMeta, 'name' | 'description'>>) => void;
  deleteForm: (id: string) => void;
  getForm: (id: string) => Form | undefined;
  addSchemaVersion: (formId: string, schema: Omit<FormSchema, 'id' | 'version' | 'createdAt' | 'updatedAt'>) => FormSchema;
  getSchema: (formId: string, version?: number) => FormSchema | undefined;
  getLatestSchema: (formId: string) => FormSchema | undefined;
  updateSchema: (formId: string, version: number, schema: Partial<FormSchema>) => void;
  setForms: (forms: Form[]) => void;
}

const now = () => new Date().toISOString();

export const useFormsStore = create<FormsState>((set, get) => ({
  forms: [],

  addForm: (name, description) => {
    const id = generateId();
    const meta: FormMeta = {
      id,
      name,
      description,
      currentVersion: 1,
      createdAt: now(),
      updatedAt: now(),
    };
    const initialSchema: FormSchema = {
      id,
      version: 1,
      name,
      description,
      sections: [],
      createdAt: now(),
      updatedAt: now(),
    };
    const form: Form = { meta, versions: [initialSchema] };
    set((state) => ({ forms: [...state.forms, form] }));
    return form;
  },

  updateFormMeta: (id, metaUpdates) => {
    set((state) => ({
      forms: state.forms.map((f) =>
        f.meta.id === id
          ? {
              ...f,
              meta: {
                ...f.meta,
                ...metaUpdates,
                updatedAt: now(),
              },
            }
          : f
      ),
    }));
  },

  deleteForm: (id) => {
    set((state) => ({ forms: state.forms.filter((f) => f.meta.id !== id) }));
  },

  getForm: (id) => get().forms.find((f) => f.meta.id === id),

  addSchemaVersion: (formId, schemaInput) => {
    const form = get().getForm(formId);
    if (!form) throw new Error(`Form ${formId} not found`);
    const nextVersion = form.meta.currentVersion + 1;
    const newSchema: FormSchema = {
      ...schemaInput,
      id: formId,
      version: nextVersion,
      name: schemaInput.name ?? form.meta.name,
      description: schemaInput.description ?? form.meta.description,
      sections: schemaInput.sections ?? [],
      createdAt: now(),
      updatedAt: now(),
    };
    set((state) => ({
      forms: state.forms.map((f) =>
        f.meta.id === formId
          ? {
              ...f,
              meta: { ...f.meta, currentVersion: nextVersion, updatedAt: now() },
              versions: [...f.versions, newSchema],
            }
          : f
      ),
    }));
    return newSchema;
  },

  getSchema: (formId, version) => {
    const form = get().getForm(formId);
    if (!form) return undefined;
    if (version !== undefined) {
      return form.versions.find((s) => s.version === version);
    }
    return form.versions.find((s) => s.version === form.meta.currentVersion);
  },

  getLatestSchema: (formId) => {
    const form = get().getForm(formId);
    if (!form) return undefined;
    return form.versions[form.versions.length - 1];
  },

  updateSchema: (formId, version, schemaUpdates) => {
    set((state) => ({
      forms: state.forms.map((f) =>
        f.meta.id === formId
          ? {
              ...f,
              versions: f.versions.map((s) =>
                s.version === version
                  ? { ...s, ...schemaUpdates, updatedAt: now() }
                  : s
              ),
            }
          : f
      ),
    }));
  },

  setForms: (forms) => set({ forms }),
}));
