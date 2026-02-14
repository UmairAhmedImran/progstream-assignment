import { create } from 'zustand';
import type { FormDraft } from '@/types/form-schema';

interface DraftsState {
  drafts: FormDraft[];
  getDraft: (formId: string) => FormDraft | undefined;
  setDraft: (formId: string, formVersion: number, data: Record<string, unknown>) => void;
  clearDraft: (formId: string) => void;
  setDrafts: (drafts: FormDraft[]) => void;
}

const now = () => new Date().toISOString();

export const useDraftsStore = create<DraftsState>((set, get) => ({
  drafts: [],

  getDraft: (formId) => get().drafts.find((d) => d.formId === formId),

  setDraft: (formId, formVersion, data) => {
    const updated: FormDraft = {
      formId,
      formVersion,
      data,
      updatedAt: now(),
    };
    set((state) => {
      const rest = state.drafts.filter((d) => d.formId !== formId);
      return { drafts: [...rest, updated] };
    });
  },

  clearDraft: (formId) => {
    set((state) => ({ drafts: state.drafts.filter((d) => d.formId !== formId) }));
  },

  setDrafts: (drafts) => set({ drafts }),
}));
