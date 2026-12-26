import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import { STARTER_BLOG_CATEGORIES, STARTER_BLOG_POSTS } from './defaults';
import type {
  ActivityLog,
  BlogCategory,
  BlogPost,
  ContactMessage,
  ContactStatus,
  Customer,
  FollowUp,
  FollowUpStatus,
  Lead,
  LeadNote,
  LeadStatus,
  NotificationItem,
  WebsiteSettings,
} from '../types/insurance';

function makeId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 14)
      : `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  return `${prefix}_${rand}`;
}

export async function logAdminActivity(
  action: string,
  targetType: string,
  targetId: string,
  details?: string
): Promise<void> {
  const current = auth.currentUser;
  if (!current) return;
  const logId = makeId('log');
  try {
    await setDoc(doc(db, 'activityLogs', logId), {
      actorUid: current.uid,
      actorEmail: current.email || 'admin',
      action,
      targetType,
      targetId,
      ...(details ? { details: details.slice(0, 480) } : {}),
      createdAt: serverTimestamp(),
    });
  } catch {
    // Audit logging never blocks UI actions if write fails
  }
}

export async function fetchLeads(): Promise<Lead[]> {
  try {
    const q = query(collection(db, 'leads'), orderBy('createdAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Lead);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'leads');
  }
}

export async function fetchCustomers(): Promise<Customer[]> {
  try {
    const q = query(collection(db, 'customers'), orderBy('updatedAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Customer);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'customers');
  }
}

export async function fetchFollowUps(): Promise<FollowUp[]> {
  try {
    const q = query(collection(db, 'followUps'), orderBy('scheduledAt', 'asc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as FollowUp);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'followUps');
  }
}

export async function fetchAllBlogsAdmin(): Promise<BlogPost[]> {
  try {
    const q = query(collection(db, 'blogs'), orderBy('updatedAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as BlogPost);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'blogs');
  }
}

export async function fetchAllCategoriesAdmin(): Promise<BlogCategory[]> {
  try {
    const q = query(collection(db, 'blogCategories'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as BlogCategory);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'blogCategories');
  }
}

export async function fetchContactMessages(): Promise<ContactMessage[]> {
  try {
    const q = query(collection(db, 'contactMessages'), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as ContactMessage);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'contactMessages');
  }
}

export async function fetchNotifications(): Promise<NotificationItem[]> {
  try {
    const q = query(collection(db, 'notifications'), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as NotificationItem);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'notifications');
  }
}

export async function fetchActivityLogs(): Promise<ActivityLog[]> {
  try {
    const q = query(collection(db, 'activityLogs'), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as ActivityLog);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'activityLogs');
  }
}

export async function createManualLead(input: {
  serviceType: 'life' | 'motor';
  fullName: string;
  mobile: string;
  email: string;
  requirement: string;
  assignedTo?: string;
  desiredCoverage?: string;
  vehicleCategory?: string;
  vehicleMake?: string;
  vehicleModel?: string;
}): Promise<string> {
  const id = makeId('lead');
  try {
    await setDoc(doc(db, 'leads', id), {
      serviceType: input.serviceType,
      fullName: input.fullName.trim(),
      mobile: input.mobile.trim(),
      email: input.email.trim(),
      status: 'new',
      requirement: input.requirement.trim(),
      consentAccepted: true,
      sourcePage: '/admin',
      ...(input.assignedTo ? { assignedTo: input.assignedTo.trim() } : {}),
      ...(input.desiredCoverage ? { desiredCoverage: input.desiredCoverage.trim() } : {}),
      ...(input.vehicleCategory ? { vehicleCategory: input.vehicleCategory.trim() } : {}),
      ...(input.vehicleMake ? { vehicleMake: input.vehicleMake.trim() } : {}),
      ...(input.vehicleModel ? { vehicleModel: input.vehicleModel.trim() } : {}),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await logAdminActivity('create_lead', 'leads', id, `Created lead for ${input.fullName}`);
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `leads/${id}`);
  }
}

export async function updateLeadFields(
  leadId: string,
  updates: Partial<{ status: LeadStatus; assignedTo: string }>
): Promise<void> {
  try {
    await updateDoc(doc(db, 'leads', leadId), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
    await logAdminActivity(
      'update_lead',
      'leads',
      leadId,
      `Updated ${Object.keys(updates).join(', ')}`
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `leads/${leadId}`);
  }
}

export async function fetchLeadNotes(leadId: string): Promise<LeadNote[]> {
  try {
    const q = query(
      collection(db, 'leadNotes'),
      where('leadId', '==', leadId),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as LeadNote);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'leadNotes');
  }
}

export async function addLeadNote(leadId: string, note: string): Promise<void> {
  const current = auth.currentUser;
  if (!current) throw new Error('Not authenticated');
  const noteId = makeId('note');
  try {
    await setDoc(doc(db, 'leadNotes', noteId), {
      leadId,
      authorUid: current.uid,
      authorName: current.displayName || current.email || 'Admin',
      note: note.trim(),
      createdAt: serverTimestamp(),
    });
    await logAdminActivity('add_lead_note', 'leadNotes', noteId, `Note added on lead ${leadId}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `leadNotes/${noteId}`);
  }
}

export async function saveCustomer(
  customer: {
    id?: string;
    fullName: string;
    mobile: string;
    email: string;
    city?: string;
    notes?: string;
    primaryService: 'life' | 'motor' | 'both';
  }
): Promise<string> {
  const isEdit = Boolean(customer.id);
  const id = customer.id || makeId('cust');
  try {
    if (isEdit) {
      await updateDoc(doc(db, 'customers', id), {
        fullName: customer.fullName.trim(),
        mobile: customer.mobile.trim(),
        email: customer.email.trim(),
        city: (customer.city || '').trim(),
        notes: (customer.notes || '').trim(),
        primaryService: customer.primaryService,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'customers', id), {
        fullName: customer.fullName.trim(),
        mobile: customer.mobile.trim(),
        email: customer.email.trim(),
        ...(customer.city ? { city: customer.city.trim() } : {}),
        ...(customer.notes ? { notes: customer.notes.trim() } : {}),
        primaryService: customer.primaryService,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await logAdminActivity(
      isEdit ? 'update_customer' : 'create_customer',
      'customers',
      id,
      customer.fullName
    );
    return id;
  } catch (err) {
    handleFirestoreError(err, isEdit ? OperationType.UPDATE : OperationType.CREATE, `customers/${id}`);
  }
}

export async function removeCustomer(customerId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'customers', customerId));
    await logAdminActivity('delete_customer', 'customers', customerId);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `customers/${customerId}`);
  }
}

export async function createFollowUp(input: {
  leadId: string;
  leadName: string;
  leadMobile: string;
  serviceType: 'life' | 'motor';
  scheduledAt: string;
  notes?: string;
  assignedTo?: string;
}): Promise<string> {
  const id = makeId('fu');
  try {
    await setDoc(doc(db, 'followUps', id), {
      leadId: input.leadId,
      leadName: input.leadName.trim(),
      leadMobile: input.leadMobile.trim(),
      serviceType: input.serviceType,
      scheduledAt: input.scheduledAt,
      status: 'pending',
      ...(input.notes ? { notes: input.notes.trim() } : {}),
      ...(input.assignedTo ? { assignedTo: input.assignedTo.trim() } : {}),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await logAdminActivity('schedule_followup', 'followUps', id, `Follow-up for ${input.leadName}`);
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `followUps/${id}`);
  }
}

export async function updateFollowUpStatus(
  followUpId: string,
  status: FollowUpStatus
): Promise<void> {
  try {
    await updateDoc(doc(db, 'followUps', followUpId), {
      status,
      updatedAt: serverTimestamp(),
    });
    await logAdminActivity('update_followup', 'followUps', followUpId, `Marked ${status}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `followUps/${followUpId}`);
  }
}

export async function upsertBlogPost(post: {
  id?: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  categorySlug: string;
  categoryName: string;
  tags: string[];
  featuredImage?: string;
  imageAlt?: string;
  metaTitle?: string;
  metaDescription?: string;
  authorName: string;
  published: boolean;
  publishedAt?: string;
}): Promise<string> {
  const isEdit = Boolean(post.id);
  const id = post.id || makeId('blog');
  const pubDate =
    post.published && !post.publishedAt
      ? new Date().toISOString().slice(0, 10)
      : post.publishedAt || '';

  const payload = {
    slug: post.slug.trim(),
    title: post.title.trim(),
    excerpt: post.excerpt.trim(),
    content: post.content.trim(),
    categorySlug: post.categorySlug.trim(),
    categoryName: post.categoryName.trim(),
    tags: post.tags.slice(0, 10),
    featuredImage: (post.featuredImage || '').trim(),
    imageAlt: (post.imageAlt || post.title).trim(),
    metaTitle: (post.metaTitle || post.title).trim().slice(0, 120),
    metaDescription: (post.metaDescription || post.excerpt).trim().slice(0, 220),
    authorName: post.authorName.trim(),
    published: post.published,
    publishedAt: pubDate,
    updatedAt: serverTimestamp(),
  };

  try {
    if (isEdit) {
      await updateDoc(doc(db, 'blogs', id), payload);
    } else {
      await setDoc(doc(db, 'blogs', id), {
        ...payload,
        createdAt: serverTimestamp(),
      });
    }
    await logAdminActivity(isEdit ? 'update_blog' : 'create_blog', 'blogs', id, post.title);
    return id;
  } catch (err) {
    handleFirestoreError(err, isEdit ? OperationType.UPDATE : OperationType.CREATE, `blogs/${id}`);
  }
}

export async function deleteBlogPost(blogId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'blogs', blogId));
    await logAdminActivity('delete_blog', 'blogs', blogId);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `blogs/${blogId}`);
  }
}

export async function seedStarterBlogsToFirestore(): Promise<void> {
  const batch = writeBatch(db);
  for (const cat of STARTER_BLOG_CATEGORIES) {
    batch.set(doc(db, 'blogCategories', cat.id), {
      slug: cat.slug,
      name: cat.name,
      description: cat.description || '',
      createdAt: serverTimestamp(),
    });
  }
  for (const post of STARTER_BLOG_POSTS) {
    batch.set(doc(db, 'blogs', post.id), {
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt,
      content: post.content,
      categorySlug: post.categorySlug,
      categoryName: post.categoryName,
      tags: post.tags,
      featuredImage: post.featuredImage || '',
      imageAlt: post.imageAlt || post.title,
      metaTitle: post.metaTitle || post.title,
      metaDescription: post.metaDescription || post.excerpt,
      authorName: post.authorName,
      published: post.published,
      publishedAt: post.publishedAt || '2026-04-01',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  try {
    await batch.commit();
    await logAdminActivity('seed_blogs', 'blogs', 'starter_pack', 'Seeded initial blog guides');
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'blogs/starter_pack');
  }
}

export async function updateContactStatus(
  messageId: string,
  status: ContactStatus
): Promise<void> {
  try {
    await updateDoc(doc(db, 'contactMessages', messageId), { status });
    await logAdminActivity('update_contact', 'contactMessages', messageId, `Status -> ${status}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `contactMessages/${messageId}`);
  }
}

export async function markNotificationRead(notificationId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'notifications', notificationId), { read: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `notifications/${notificationId}`);
  }
}

export async function saveWebsiteSettings(settings: WebsiteSettings): Promise<void> {
  try {
    await setDoc(doc(db, 'websiteSettings', 'main'), {
      businessName: settings.businessName.trim(),
      tagline: settings.tagline.trim(),
      logoUrl: (settings.logoUrl || '').trim(),
      phone: settings.phone.trim(),
      whatsappNumber: settings.whatsappNumber.trim(),
      whatsappDefaultMessage: settings.whatsappDefaultMessage.trim(),
      email: settings.email.trim(),
      address: settings.address.trim(),
      officeHours: (settings.officeHours || '').trim(),
      facebookUrl: (settings.facebookUrl || '').trim(),
      linkedinUrl: (settings.linkedinUrl || '').trim(),
      instagramUrl: (settings.instagramUrl || '').trim(),
      gaMeasurementId: (settings.gaMeasurementId || '').trim(),
      updatedAt: serverTimestamp(),
    });
    await logAdminActivity('update_settings', 'websiteSettings', 'main', 'Updated website settings');
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'websiteSettings/main');
  }
}

export async function uploadImageWithAuth(file: File): Promise<string> {
  const token = await auth.currentUser?.getIdToken();
  if (!token) throw new Error('Authentication required for upload.');
  const formData = new FormData();
  formData.append('image', file);
  const res = await fetch('/api/upload', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  const data = (await res.json()) as { url?: string; error?: string };
  if (!res.ok || !data.url) {
    throw new Error(data.error || 'Upload failed.');
  }
  return data.url;
}

export function formatTimestamp(ts: unknown): string {
  if (!ts) return '—';
  if (typeof ts === 'string') return ts.slice(0, 10);
  if (ts instanceof Date) return ts.toISOString().slice(0, 10);
  if (typeof ts === 'object' && ts !== null && 'toDate' in ts) {
    const d = (ts as { toDate: () => Date }).toDate();
    return d.toISOString().slice(0, 10);
  }
  return '—';
}

export function toJsDate(ts: unknown): Date | null {
  if (!ts) return null;
  if (ts instanceof Date) return ts;
  if (typeof ts === 'string') {
    const d = new Date(ts);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  if (typeof ts === 'object' && ts !== null && 'toDate' in ts) {
    return (ts as { toDate: () => Date }).toDate();
  }
  return null;
}

export function exportLeadsCsv(leads: Lead[]): void {
  const headers = [
    'ID',
    'Service',
    'Full Name',
    'Mobile',
    'Email',
    'Status',
    'Assigned To',
    'Requirement',
    'Created Date',
  ];
  const escapeCsv = (val: string) => `"${(val || '').replace(/"/g, '""')}"`;
  const rows = leads.map((l) => [
    l.id,
    l.serviceType === 'life' ? 'Life Insurance' : 'Motor Insurance',
    l.fullName,
    l.mobile,
    l.email,
    l.status,
    l.assignedTo || '',
    l.requirement,
    formatTimestamp(l.createdAt),
  ]);
  const csv = [headers.join(','), ...rows.map((r) => r.map(escapeCsv).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `tandon-insurance-leads-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
