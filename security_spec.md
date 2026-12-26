# Security Specification — Tandon Finance & Insurance

## 1. Data Invariants
1. **PII Isolation**: `leads`, `customers`, `contactMessages`, `leadNotes`, `followUps`, `users`, `admins`, `notifications`, and `activityLogs` contain personally identifiable or internal CRM data and MUST NEVER be readable (`get` or `list`) by unauthenticated or non-admin users.
2. **Public Enquiry Integrity**: Unauthenticated visitors may only `create` documents in `leads` (with `status == 'new'` and `consentAccepted == true`) and `contactMessages` (with `status == 'new'`), and atomically create a linked `notifications` document using `existsAfter`.
3. **Strict Timestamps**: All `createdAt` and `updatedAt` fields must equal `request.time`. `createdAt` is immutable on updates.
4. **Relational Integrity**: `leadNotes` and `followUps` cannot be created unless the referenced `leadId` document exists in `/leads/{leadId}`.
5. **Admin Spoof Prevention**: `isAdmin()` requires `request.auth != null`, `request.auth.token.email_verified == true`, and either the verified primary admin email (`tandonsoumya5@gmail.com`) or an authoritative document in `/admins/{uid}`. Users cannot self-assign `role: 'admin'` in `/users/{uid}` or create `/admins/{uid}`.
6. **Published Blog Query Enforcement**: Public `blogs` reads (`get` and `list`) are strictly filtered in rules via `resource.data.published == true || isAdmin()`, preventing draft article leaks even if client queries omit the filter.
7. **Immutable Audit Trail**: `activityLogs` can be created and read by admins only; updates and deletes are permanently denied.

## 2. Dirty Dozen Adversarial Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Lead Read**: `get /leads/lead-1` or `list /leads` without auth -> `PERMISSION_DENIED`.
2. **Lead Status Bypass on Public Create**: `create /leads/lead-2` unauthenticated with `status: "converted"` -> `PERMISSION_DENIED`.
3. **Lead Shadow Field Injection**: `create /leads/lead-3` with extra field `isAdmin: true` -> `PERMISSION_DENIED`.
4. **Consent Bypass**: `create /leads/lead-4` with `consentAccepted: false` -> `PERMISSION_DENIED`.
5. **Forged Timestamp on Lead**: `create /leads/lead-5` with client-supplied past timestamp instead of `request.time` -> `PERMISSION_DENIED`.
6. **Unverified Admin Email Spoof**: `get /leads/lead-1` with `token.email == 'tandonsoumya5@gmail.com'` and `token.email_verified == false` -> `PERMISSION_DENIED`.
7. **Self-Assigned Admin Escalation**: Non-admin user attempts `create /admins/{uid}` or `update /users/{uid}` setting `role: "admin"` -> `PERMISSION_DENIED`.
8. **Draft Blog Scraping**: Unauthenticated user attempts `get /blogs/draft-1` where `published: false` or `list /blogs` without `where('published', '==', true)` -> `PERMISSION_DENIED`.
9. **Orphan LeadNote Creation**: Admin attempts `create /leadNotes/note-1` referencing non-existent `leadId: "missing-lead"` -> `PERMISSION_DENIED`.
10. **Orphan Notification Spam**: Unauthenticated user attempts `create /notifications/notif-1` without an atomic `leads` or `contactMessages` batch write (`existsAfter`) -> `PERMISSION_DENIED`.
11. **ID Poisoning**: Attempt `create /leads/invalid$$id` or >128 char document ID -> `PERMISSION_DENIED`.
12. **ActivityLog Tampering**: Admin attempts `update /activityLogs/log-1` or `delete /activityLogs/log-1` -> `PERMISSION_DENIED`.
