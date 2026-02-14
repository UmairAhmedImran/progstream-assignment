import { create } from 'zustand';
import type { FormSubmission } from '@/types/form-schema';
import { generateId } from '@/lib/id';

interface SubmissionsState {
  submissions: FormSubmission[];
  addSubmission: (formId: string, formVersion: number, data: Record<string, unknown>) => FormSubmission;
  updateSubmission: (id: string, data: Record<string, unknown>) => void;
  deleteSubmission: (id: string) => void;
  getSubmission: (id: string) => FormSubmission | undefined;
  getSubmissionsByForm: (formId: string) => FormSubmission[];
  setSubmissions: (submissions: FormSubmission[]) => void;
}

const now = () => new Date().toISOString();

export const useSubmissionsStore = create<SubmissionsState>((set, get) => ({
  submissions: [],

  addSubmission: (formId, formVersion, data) => {
    const submission: FormSubmission = {
      id: generateId(),
      formId,
      formVersion,
      data,
      submittedAt: now(),
      updatedAt: now(),
    };
    set((state) => ({ submissions: [...state.submissions, submission] }));
    return submission;
  },

  updateSubmission: (id, data) => {
    const nowStr = now();
    set((state) => ({
      submissions: state.submissions.map((s) =>
        s.id === id ? { ...s, data, updatedAt: nowStr } : s
      ),
    }));
  },

  deleteSubmission: (id) => {
    set((state) => ({ submissions: state.submissions.filter((s) => s.id !== id) }));
  },

  getSubmission: (id) => get().submissions.find((s) => s.id === id),

  getSubmissionsByForm: (formId) =>
    get().submissions.filter((s) => s.formId === formId).sort(
      (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
    ),

  setSubmissions: (submissions) => set({ submissions }),
}));
