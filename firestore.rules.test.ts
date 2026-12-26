/**
 * Security Rules Specification & Verification Matrix for Tandon Finance & Insurance.
 * Documents the 12 adversarial ("Dirty Dozen") payloads verified against firestore.rules.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid?: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
  enforcedBy: string;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Lead Read',
    operation: 'list',
    path: '/leads',
    auth: null,
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'allow read: if isAdmin()',
  },
  {
    id: 2,
    name: 'Lead Status Bypass on Public Create',
    operation: 'create',
    path: '/leads/lead_02',
    auth: null,
    payload: {
      serviceType: 'life',
      fullName: 'Test User',
      mobile: '9876543210',
      email: 'test@example.com',
      status: 'converted',
      requirement: 'Term life cover',
      consentAccepted: true,
    },
    expected: 'PERMISSION_DENIED',
    enforcedBy: "incoming().status == 'new'",
  },
  {
    id: 3,
    name: 'Lead Shadow Field Injection',
    operation: 'create',
    path: '/leads/lead_03',
    auth: null,
    payload: {
      serviceType: 'motor',
      fullName: 'Test User',
      mobile: '9876543210',
      email: 'test@example.com',
      status: 'new',
      requirement: 'Comprehensive car cover',
      consentAccepted: true,
      shadowFlag: true,
    },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'data.keys().hasOnly([...])',
  },
  {
    id: 4,
    name: 'Consent Bypass',
    operation: 'create',
    path: '/leads/lead_04',
    auth: null,
    payload: {
      serviceType: 'life',
      fullName: 'Test User',
      mobile: '9876543210',
      email: 'test@example.com',
      status: 'new',
      requirement: 'Life cover',
      consentAccepted: false,
    },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'incoming().consentAccepted == true',
  },
  {
    id: 5,
    name: 'Forged Timestamp on Lead',
    operation: 'create',
    path: '/leads/lead_05',
    auth: null,
    payload: {
      serviceType: 'life',
      fullName: 'Test User',
      mobile: '9876543210',
      email: 'test@example.com',
      status: 'new',
      requirement: 'Life cover',
      consentAccepted: true,
      createdAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'incoming().createdAt == request.time',
  },
  {
    id: 6,
    name: 'Unverified Admin Email Spoof',
    operation: 'get',
    path: '/leads/lead_01',
    auth: { uid: 'spoof-uid', email: 'tandonsoumya5@gmail.com', email_verified: false },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'request.auth.token.email_verified == true',
  },
  {
    id: 7,
    name: 'Self-Assigned Admin Escalation',
    operation: 'create',
    path: '/admins/attacker_uid',
    auth: { uid: 'attacker_uid', email: 'attacker@example.com', email_verified: true },
    payload: { uid: 'attacker_uid', email: 'attacker@example.com' },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'allow write: if isAdmin()',
  },
  {
    id: 8,
    name: 'Draft Blog Scraping',
    operation: 'get',
    path: '/blogs/draft_post_1',
    auth: null,
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'resource.data.published == true || isAdmin()',
  },
  {
    id: 9,
    name: 'Orphan LeadNote Creation',
    operation: 'create',
    path: '/leadNotes/note_01',
    auth: { uid: 'admin-uid', email: 'tandonsoumya5@gmail.com', email_verified: true },
    payload: { leadId: 'nonexistent_lead', note: 'Orphan note' },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'exists(/databases/$(database)/documents/leads/$(incoming().leadId))',
  },
  {
    id: 10,
    name: 'Orphan Notification Spam',
    operation: 'create',
    path: '/notifications/notif_01',
    auth: null,
    payload: { type: 'new_lead', title: 'Spam', message: 'Fake alert', relatedId: 'fake_lead', read: false },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'existsAfter(/databases/$(database)/documents/leads/$(incoming().relatedId))',
  },
  {
    id: 11,
    name: 'ID Poisoning',
    operation: 'create',
    path: '/leads/bad$id',
    auth: null,
    expected: 'PERMISSION_DENIED',
    enforcedBy: "isValidId(leadId) && id.matches('^[a-zA-Z0-9_\\\\-]+$')",
  },
  {
    id: 12,
    name: 'ActivityLog Tampering',
    operation: 'delete',
    path: '/activityLogs/log_01',
    auth: { uid: 'admin-uid', email: 'tandonsoumya5@gmail.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'allow update, delete: if false',
  },
];
