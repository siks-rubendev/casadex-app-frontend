# A11y Code Fixes — 007-documents

Date: 2026-06-16

## Summary

Four accessibility issues identified in the a11y audit for feature 007-documents were fixed.
All changes are confined to `frontend/`. `./init.sh` passes green (ng lint OK, tsc OK,
ng test OK: 174 pass / 9 pre-existing LoginComponent failures, ng build OK).

---

## A-C1 — SERIOUS — Warning badge contrast ratio (WCAG 1.4.3)

**File:** `src/theme/variables.scss`

Added explicit white contrast tokens for `--ion-color-warning` so Ionic uses them
instead of the default `#000000`, improving the contrast ratio from 3.26:1 to 6.44:1.

```scss
--ion-color-warning-contrast:           #ffffff;
--ion-color-warning-contrast-rgb:       255, 255, 255;
```

---

## A-C2 — MODERATE — Spinners in action buttons lack aria-label (WCAG 4.1.3)

### a) document-detail.component.ts

- Added `aria-label="Descargando..."` to the spinner inside the Download button.
- Added `[attr.aria-busy]="downloading()"` to the Download `ion-button`.

### b) document-upload-modal.component.ts

- Added `aria-label="Guardando..."` to the spinner inside the Save button.
- Added `[attr.aria-busy]="saving()"` to the Save `ion-button`.

---

## A-C3 — MODERATE — Manual test plan missing a11y verification (WCAG 2.1.1, 4.1.3)

**File:** `progress/manual_007-documents.md`

Appended a new section "Verificacion de accesibilidad" with:
- Keyboard navigation steps (Tab / Enter / Escape) covering the FAB, modal, filters and detail buttons.
- Screen-reader steps (VoiceOver iOS / TalkBack Android) covering page title, expiry badge,
  inline error announcement, download spinner, and segment selection.

---

## A-C4 — MINOR — Redundant aria-label on ion-input / ion-select (WCAG 4.1.2)

**File:** `src/app/features/documents/document-upload-modal/document-upload-modal.component.ts`

Removed three redundant aria-label attributes that overrode the visible Ionic `label` prop
and omitted the required-field asterisk:

1. `aria-label="Nombre del documento"` removed from the name `ion-input`.
2. `[attr.aria-label]="'Tipo de documento'"` removed from the `ion-select`.
3. `[attr.aria-label]="'Fecha de caducidad del documento'"` removed from the warranty_expires `ion-input`.

`aria-describedby` associations and `aria-invalid` bindings were left intact.

---

## Files modified

| File | Change |
|------|--------|
| `src/theme/variables.scss` | Added `--ion-color-warning-contrast` tokens |
| `src/app/features/documents/document-detail/document-detail.component.ts` | Spinner aria-label + aria-busy on Download button |
| `src/app/features/documents/document-upload-modal/document-upload-modal.component.ts` | Spinner aria-label + aria-busy on Save button; removed 3 redundant aria-label attrs |
| `progress/manual_007-documents.md` | Appended accessibility verification section |

---

## Verification

```
./init.sh  →  ng lint OK | tsc OK | ng test 174 pass (9 pre-existing) | ng build OK
```
