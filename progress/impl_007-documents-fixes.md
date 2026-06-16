# Post-review fixes: 007-documents

## Resumen ejecutivo
Dos correcciones aplicadas tras la revision del reviewer: (1) se anadio
`takeUntilDestroyed(this.destroyRef)` a todas las suscripciones HTTP de los
tres componentes de la feature (G-S3); (2) se crearon los archivos de progreso
que faltaban.

## Fix 1 — G-S3: takeUntilDestroyed en suscripciones HTTP

### Archivos modificados
- `src/app/features/documents/documents-list/documents-list.component.ts`
  - Import: `DestroyRef` anadido a `@angular/core`; `takeUntilDestroyed`
    importado de `@angular/core/rxjs-interop`
  - Inyeccion: `private readonly destroyRef = inject(DestroyRef);`
  - Suscripcion afectada: `loadDocuments()` (1 suscripcion)

- `src/app/features/documents/document-detail/document-detail.component.ts`
  - Import: `DestroyRef` anadido a `@angular/core`; `takeUntilDestroyed`
    importado de `@angular/core/rxjs-interop`
  - Inyeccion: `private readonly destroyRef = inject(DestroyRef);`
  - Suscripciones afectadas: `loadDocument()`, `onDownload()`,
    `deleteDocument()` (3 suscripciones)

- `src/app/features/documents/document-upload-modal/document-upload-modal.component.ts`
  - Import: `DestroyRef` anadido a `@angular/core`; `takeUntilDestroyed`
    importado de `@angular/core/rxjs-interop`
  - Inyeccion: `private readonly destroyRef = inject(DestroyRef);`
  - Suscripciones afectadas: `onSubmit()` — 3 ramas (updateDocument$,
    createDocument$ con file, createDocument$ con external_url)

## Fix 2 — Archivos de progreso creados
- `progress/impl_007-documents.md` — resumen de implementacion con cobertura RF-1..RF-13
- `progress/manual_007-documents.md` — plan de pruebas manuales CA-1..CA-30

## Verificacion automatica
```
ng lint   OK — All files pass linting.
tsc       OK — sin errores de tipos
ng test   OK — 174 tests pasan; 9 fallos preexistentes en LoginComponent (no relacionados)
ng build  OK — produccion compilada correctamente
```

## Desviaciones
Ninguna. Los cambios son estrictamente correctivos respecto al spec.
