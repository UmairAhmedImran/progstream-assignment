const FORMS_KEY = 'form-builder-forms';
const SUBMISSIONS_KEY = 'form-builder-submissions';
const DRAFTS_KEY = 'form-builder-drafts';

export function loadForms(): unknown {
  if (typeof window === 'undefined') return undefined;
  try {
    const raw = localStorage.getItem(FORMS_KEY);
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return undefined;
  }
}

export function saveForms(data: unknown): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(FORMS_KEY, JSON.stringify(data));

}

export function loadSubmissions(): unknown {
  if (typeof window === 'undefined') return undefined;
  try {
    const raw = localStorage.getItem(SUBMISSIONS_KEY);
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return undefined;
  }
}

export function saveSubmissions(data: unknown): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(SUBMISSIONS_KEY, JSON.stringify(data));

}

export function loadDrafts(): unknown {
  if (typeof window === 'undefined') return undefined;
  try {
    const raw = localStorage.getItem(DRAFTS_KEY);
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return undefined;
  }
}

export function saveDrafts(data: unknown): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(DRAFTS_KEY, JSON.stringify(data));

}
