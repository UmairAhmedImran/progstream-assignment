## Dynamic Form Builder (Next.js + MUI + Zustand)

This project is a **dynamic form builder system** built with **Next.js (App Router)**, **React**, **TypeScript**, **Material UI (MUI)**, and **Zustand**.

It provides:
- **Form Creator** – visually design forms with sections, layouts, validations, and conditional logic.
- **Form Renderer** – render forms from a JSON schema, with validation and draft support.
- **Data Renderer** – list, view, and edit submitted records with version compatibility.

---

### 1. Getting started

**Prerequisites**
- Node.js 18+ recommended

**Install dependencies**

```bash
npm install
```

**Run the dev server**

```bash
npm run dev
```

Then open `http://localhost:3000` in your browser.

**Production build**

```bash
npm run build
npm start
```

---

### 2. High-level architecture

#### 2.1 App routes (Next.js App Router)

- `/` – Dashboard entry (links to forms and submissions).
- `/forms` – **Form list**: CRUD for forms, version badge, shortcuts to fill/edit.
- `/forms/create` – **Create form**: new form with sections & fields.
- `/forms/[id]` – **Edit form**: edit schema, save in-place or as a new version, export JSON schema.
- `/forms/[id]/fill` – **Form renderer** for a specific form/version.
- `/submissions` – **Submissions list** with optional filtering by form.
- `/submissions/[id]` – **Submission detail** rendered with the correct form version.
- `/submissions/[id]/edit` – **Edit submission** using the stored form version.

All routes are wrapped by:
- `src/app/providers/ThemeProvider.tsx` – MUI theme + `CssBaseline`.
- `src/components/Layout/AppLayout.tsx` – AppBar + navigation shell.
- `src/components/StoreHydrate.tsx` – hydrates Zustand stores from `localStorage` and persists updates.

---

### 3. Core domain model

Types live in `src/types/form-schema.ts`:

- **Field types**: `text`, `email`, `password`, `textarea`, `date`, `datetime`, `dropdown`, `checkbox`, `radio`, `toggle`.
- **Validation rules**: `required`, `minLength`, `maxLength`, `pattern`, `min`, `max`, `email`, `custom` (placeholder for extension).
- **Conditional logic** via `FieldCondition`:
  - Operators: `equals`, `notEquals`, `contains`, `isEmpty`, `isNotEmpty`, `gt`, `gte`, `lt`, `lte`.
  - Used for field + section visibility and disabled states.

Key interfaces:
- `FormFieldDefinition` – single field config (label, name, placeholder, required, default value, validation rules, options, column span, conditions).
- `FormSection` – logical group with `title`, `description`, and ordered `fields`.
- `FormSchema` – concrete version of a form, including `sections` and metadata (`version`, timestamps).
- `Form` – meta + versions: `{ meta: FormMeta; versions: FormSchema[] }`.
- `FormSubmission` – submitted data tied to `formId` + `formVersion`.
- `FormDraft` – draft data per `formId` + `formVersion`.
- `FormSchemaJSON` – reusable JSON schema exported for external rendering.

---

### 4. State management (Zustand)

All state is **client-side** and persisted to `localStorage` using `StoreHydrate` + `src/lib/persist.ts`.

- `src/stores/formsStore.ts`
  - Manages `forms: Form[]`.
  - Actions:
    - `addForm(name, description)` – create base form with version `1`.
    - `updateFormMeta(id, meta)` – rename / change description.
    - `deleteForm(id)` – delete form and its versions.
    - `addSchemaVersion(formId, schema)` – add new version (auto-increment).
    - `getSchema(formId, version?)` – get version-specific or latest schema.
    - `getLatestSchema(formId)` – latest schema only.
    - `updateSchema(formId, version, updates)` – mutate an existing version.
    - `setForms(forms)` – hydrate from persistence.

- `src/stores/submissionsStore.ts`
  - Manages `submissions: FormSubmission[]`.
  - Actions:
    - `addSubmission(formId, formVersion, data)` – on submit.
    - `updateSubmission(id, data)` – edit existing submission.
    - `deleteSubmission(id)` – delete.
    - `getSubmission(id)` – by id.
    - `getSubmissionsByForm(formId)` – for a given form.
    - `setSubmissions(submissions)` – hydrate.

- `src/stores/draftsStore.ts`
  - Manages `drafts: FormDraft[]`.
  - Actions:
    - `getDraft(formId)` – per form (latest version only).
    - `setDraft(formId, formVersion, data)` – save as draft.
    - `clearDraft(formId)` – on successful submit or explicit clear.
    - `setDrafts(drafts)` – hydrate.

---

### 5. Form Creator

Components under `src/components/FormCreator`:

- `FieldEditor.tsx`
  - Edits a single `FormFieldDefinition`.
  - Supports:
    - Field type, label, name, placeholder, required, default value.
    - Column span (1–4) for 4-column layout in renderer.
    - Options for dropdown & radio.
    - Validation rules (`required`, `minLength`, `maxLength`, `min`, `max`, `email`, `pattern`).
    - Conditional visibility / disabled rules (`visibleWhen`, `disabledWhen`).
  - Uses MUI `Accordion` for collapsible field sections.

- `SectionEditor.tsx`
  - Edits a `FormSection`:
    - Title, optional description.
    - Fields list, ordering (move up/down), add/remove.

- `FormCreatorEditor.tsx`
  - Full form editor (name, description, sections, fields).
  - Used by:
    - `/forms/create` – create + initialize version 1.
    - `/forms/[id]` – edit existing form and:
      - Update current version, or
      - Save as **new version**.

JSON export helper:
- `src/lib/schema-export.ts`
  - `toFormSchemaJSON(schema: FormSchema): FormSchemaJSON` – used by “Export JSON schema” button on `/forms/[id]`.

---

### 6. Form Renderer

`src/components/FormRenderer/DynamicFormRenderer.tsx`

- Takes a `FormSchema` (or compatible `FormSchemaJSON`) and:
  - Builds initial values from defaults/options.
  - Renders sections and fields in a responsive MUI `Grid` (4-column layout via `columnSpan`).
  - Applies:
    - Required & rule-based validation (`src/lib/validation.ts`).
    - Conditional visibility (`visibleWhen`) and disabled state (`disabledWhen`).
- Exposes:
  - `onSubmit(data)` – called only when validation passes.
  - `onSaveDraft(data)` – optional, for draft handling.
  - `initialData` – for editing or loading a draft.
  - `submitLabel`, `showDraft`, `showClear`, `readOnly` flags.

Validation behavior:
- **Empty + required** → required message.
- **Non-empty but invalid** → first failing rule’s message (e.g. min length, pattern, etc.).
- Optional fields can be left empty without triggering length/pattern rules.

---

### 7. Data Renderer

`src/components/DataRenderer/SubmissionDetail.tsx`

- Renders submission data using the **correct form version**:
  - Section titles as groups.
  - Field labels + values in a grid detail layout.
- When the schema version no longer exists, the UI falls back to raw JSON with a warning.

Used by:
- `/submissions/[id]` – detail view.
- `/submissions/[id]/edit` – together with `DynamicFormRenderer` for editing.

---

### 8. Sample JSON schema

See the separate file: `sample-form-schema.json` in the project root for a ready-to-use example compatible with `FormSchemaJSON`.

You can:
- Import it into another system that knows this schema shape.
- Or load it into the renderer (e.g., adapt a route/component to accept a `FormSchemaJSON` and convert sections via `fromFormSchemaJSON`).

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
