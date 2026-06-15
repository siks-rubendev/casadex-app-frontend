# Bugfix Report: Feature 4 — Model Mismatch & Header Integration

**Date:** 2026-06-15
**Package:** frontend
**Scope:** Bugs in existing implementation of feature 004 (homes_management)

---

## Bugs Fixed

### Bug 1: HeaderComponent never rendered in Dashboard

`DashboardComponent` had its own inline stub header (`<ion-header><ion-title>Inicio (stub)</ion-title></ion-header>`). The `HeaderComponent` (with `<app-home-picker>` and settings button) was never used.

**Fix:** Replaced the stub header in `dashboard.component.ts` with `<app-header>`.

### Bug 2: Frontend model mismatch vs backend API

The `Home` interface had `members: HomeMember[]` which `GET /homes` does not return.
`HomeMember` had a flat `email` field, but `GET /homes/{id}/members` returns email nested as `member.user.email`.
`createHome$` and `renameHome$` returned `HomeResponse` (no `role`) but the signal expected `Home` (with `role`).

---

## Files Changed

| File | Change |
|------|--------|
| `src/app/core/home-context/home.model.ts` | Complete rewrite: `Home` gets `role`+`updated_at`, removes `members[]`; `HomeMember` restructured with nested `user: HomeMemberUser`; added `UpdateHomeRequest` |
| `src/app/core/home-context/home-context.service.ts` | `createHome$` and `renameHome$` use internal `HomeResponse` type and inject `role` via `map`; `inviteMember$`/`removeMember$` no longer mutate `home.members`; `leaveHome$` kept with home-list side-effect |
| `src/app/features/homes/homes-list/homes-list.component.ts` | `getUserRole()` now returns `home.role` directly instead of scanning `home.members` |
| `src/app/features/homes/home-members/home-members.component.ts` | Full rewrite: `forkJoin` loads `GET /homes/{id}` + `GET /homes/{id}/members` in parallel; new `members` signal; `isCurrentUserAdmin()` scans `members()`; template uses `member.user.email`; mutations call `homeContext.inviteMember$`/`removeMember$`/`leaveHome$` |
| `src/app/features/dashboard/dashboard.component.ts` | Replaced stub header with `<app-header>` |
| `src/app/core/home-context/home-context.service.spec.ts` | Updated `makeHome` helper; updated `inviteMember$`/`removeMember$` tests for new contract |
| `src/app/features/homes/homes-list/homes-list.component.spec.ts` | `makeHome` uses `role` field instead of `members[]` |
| `src/app/features/homes/home-members/home-members.component.spec.ts` | New `makeAdminMember`/`makeMemberMember` helpers with nested `user`; `setupWithMembers` flushes forkJoin (two HTTP requests) |
| `src/app/shared/components/create-home-modal/create-home-modal.component.spec.ts` | `makeHome` helper: removed `members`, added `role`+`updated_at` |
| `src/app/shared/components/home-picker/home-picker.component.spec.ts` | `makeHome` helper: removed `members`, added `role`+`updated_at` |

---

## Verification

### TypeScript
```
npx tsc --noEmit → 0 errors
```

### Tests
```
npx ng test --watch=false --browsers=ChromeHeadless
→ Executed 97 of 97 SUCCESS
```

Warnings visible in test output are pre-existing Ionic jsdom icon-loading warnings unrelated to these changes.
