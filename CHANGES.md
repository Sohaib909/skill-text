# Skill Test — Changes Log

## Problem 1 — Fix "Add New Notice" Page

**Location:** `/app/notices/add`
**Issue:** Clicking *Save* did not persist the `description` field.

### Root Cause

The description `TextField` in `NoticeForm` was registered under the key `'content'` (`register('content')`), but the form schema, API payload, and initial state all expected the key `'description'`. Because of this mismatch, the field value was never captured by React Hook Form and was always sent as `undefined`.

### Files Changed

| File | Change |
|------|--------|
| `frontend/src/domains/notice/components/notice-form.tsx` | Changed `register('content')` → `register('description')` so the TextField is correctly bound to the form state |
| `frontend/src/domains/notice/pages/add-notice-page.tsx` | Fixed `initialState` — changed `content: ''` → `description: ''` to match the form schema |
| `frontend/src/domains/notice/components/notice-data.tsx` | Added the `description` column to the notices table so saved descriptions are visible in the list |

---

## Problem 2 — Complete CRUD Operations in Student Management

**Location:** `backend/src/modules/students/` and corresponding frontend files
**Issue:** Controller stubs were empty (`//write your code`). Update logic used the wrong repository function. Delete operation was entirely missing end-to-end.

---

### Backend

#### `students-controller.js`

Implemented all five empty handler stubs and added a new delete handler:

| Handler | What it does |
|---------|-------------|
| `handleGetAllStudents` | Reads `name`, `className`, `section`, `roll` from query string, calls service, returns `{ students }` |
| `handleAddStudent` | Passes `req.body` to service, returns result |
| `handleGetStudentDetail` | Reads `id` from params, calls service, returns student object |
| `handleUpdateStudent` | Reads `id` from params, merges with `req.body`, calls service |
| `handleStudentStatus` | Reads `userId` from params, `reviewerId` from `req.user`, `status` from body |
| `handleDeleteStudent` *(new)* | Reads `id` from params, calls `deleteStudent` service, returns success message |

#### `students-service.js`

- **Fixed `updateStudent`:** Was incorrectly calling `addOrUpdateStudent` (the insert/upsert stored procedure). Changed to call `findStudentToUpdate` (the proper UPDATE queries) and added the missing `checkStudentId` guard.
- **Added `deleteStudent`:** Validates student exists via `checkStudentId`, calls `deleteStudentById`, throws `ApiError(500)` if no rows were deleted.

#### `students-repository.js`

- **Fixed `findStudentToUpdate`:** Previous implementation only updated `name` and `email` in the `users` table. Rewrote to update all profile fields across both `users` and `user_profiles` tables (phone, gender, dob, class, section, roll, admission date, all parent/guardian fields, addresses, system access).
- **Added `deleteStudentById`:** Deletes the `user_profiles` row first (foreign key dependency), then deletes the `users` row. Returns `rowCount` so the service can detect failure.

#### `sudents-router.js`

Added the missing `DELETE /:id` route:

```js
router.delete("/:id", studentController.handleDeleteStudent);
```

---

### Frontend

#### `frontend/src/domains/student/api/student-api.ts`

- **Fixed `updateStudent` mutation:** The query was spreading `{ id, ...payload }` and accidentally including `email` in the PUT body, which caused a backend rejection. Fixed by destructuring `email` out: `{ id, email: _email, ...payload }`.
- **Added `deleteStudent` mutation:** Sends `DELETE /students/:id`. Invalidates both the specific student cache entry and the full `STUDENTS` list tag so the table re-fetches automatically. Exported `useDeleteStudentMutation`.

#### `frontend/src/constants.ts`

Added two missing keys to `menuItemTexts` so the confirmation modal renders the correct title when the Delete action is triggered from the table row menu:

```ts
DELETE_STAFF: 'Delete Staff',
DELETE_STUDENT: 'Delete Student',
```

#### `frontend/src/hooks/use-handle-menu-action.ts`

- Imported `useDeleteStudentMutation` from the student API.
- Instantiated `deleteStudent` mutation hook.
- Added `DELETE_STUDENT` entry to `actionHandlers` map, wired to `deleteStudent(selectedId).unwrap()`.

#### `frontend/src/domains/student/hooks/use-get-student-detail.ts`

Refactored so the fetch logic lives in a `useCallback` (`fetchStudentDetail`) instead of an inline async function inside `useEffect`. This allows callers to re-trigger the fetch on demand. The hook now returns:

```ts
{ student, refetchStudent }
```

The lazy query is called with `preferCacheValue: false` to always bypass the cache and hit the server.

#### `frontend/src/domains/student/components/views/student-account-edit.tsx`

After a successful `updateStudent` call, `refetchStudent()` is now awaited before `navigate(redirectPath)`. This ensures the RTK Query cache is hydrated with the latest server data before the user leaves the edit page, so the detail view they land on always reflects the saved state.

#### `frontend/src/components/user-account-profile/student-profile.tsx`

Updated to use the new hook return shape (`{ student }` destructuring) — no functional change, purely adapting to the refactored hook signature.

---

## Summary Table

| Area | File | Type of Change |
|------|------|----------------|
| Backend | `students-controller.js` | Implemented 5 empty stubs + added DELETE handler |
| Backend | `students-service.js` | Fixed update logic + added delete service |
| Backend | `students-repository.js` | Fixed update query + added delete query |
| Backend | `sudents-router.js` | Added `DELETE /:id` route |
| Frontend | `student-api.ts` | Fixed update mutation + added delete mutation |
| Frontend | `constants.ts` | Added `DELETE_STUDENT` / `DELETE_STAFF` menu text keys |
| Frontend | `use-handle-menu-action.ts` | Wired `DELETE_STUDENT` action handler |
| Frontend | `use-get-student-detail.ts` | Exposed `refetchStudent` for post-update cache refresh |
| Frontend | `student-account-edit.tsx` | Calls `refetchStudent()` after successful update |
| Frontend | `student-profile.tsx` | Adapted to new hook return shape |
| Frontend | `notice-form.tsx` | Fixed field binding `content` → `description` |
| Frontend | `add-notice-page.tsx` | Fixed initial state key `content` → `description` |
| Frontend | `notice-data.tsx` | Added description column to notices table |
