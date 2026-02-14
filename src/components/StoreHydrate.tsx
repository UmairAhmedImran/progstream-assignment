'use client';

import { useEffect } from 'react';
import type { Form } from '@/types/form-schema';
import type { FormSubmission } from '@/types/form-schema';
import type { FormDraft } from '@/types/form-schema';
import { useFormsStore } from '@/stores/formsStore';
import { useSubmissionsStore } from '@/stores/submissionsStore';
import { useDraftsStore } from '@/stores/draftsStore';
import {
  loadForms,
  saveForms,
  loadSubmissions,
  saveSubmissions,
  loadDrafts,
  saveDrafts,
} from '@/lib/persist';

export function StoreHydrate() {
  useEffect(() => {
    const formsData = loadForms();
    if (Array.isArray(formsData) && formsData.length >= 0) {
      useFormsStore.getState().setForms(formsData as Form[]);
    }
    const submissionsData = loadSubmissions();
    if (Array.isArray(submissionsData)) {
      useSubmissionsStore.getState().setSubmissions(submissionsData as FormSubmission[]);
    }
    const draftsData = loadDrafts();
    if (Array.isArray(draftsData)) {
      useDraftsStore.getState().setDrafts(draftsData as FormDraft[]);
    }
  }, []);

  useEffect(() => {
    const unsubForms = useFormsStore.subscribe((state) => {
      saveForms(state.forms);
    });
    const unsubSubmissions = useSubmissionsStore.subscribe((state) => {
      saveSubmissions(state.submissions);
    });
    const unsubDrafts = useDraftsStore.subscribe((state) => {
      saveDrafts(state.drafts);
    });
    return () => {
      unsubForms();
      unsubSubmissions();
      unsubDrafts();
    };
  }, []);

  return null;
}
