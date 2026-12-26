import type { Timestamp } from 'firebase/firestore';

export type ServiceType = 'life' | 'motor';
export type LeadStatus = 'new' | 'contacted' | 'follow_up' | 'converted' | 'closed';
export type FollowUpStatus = 'pending' | 'completed' | 'cancelled';
export type ContactStatus = 'new' | 'replied' | 'archived';

export interface Lead {
  id: string;
  serviceType: ServiceType;
  fullName: string;
  mobile: string;
  email: string;
  status: LeadStatus;
  assignedTo?: string;
  dob?: string;
  occupation?: string;
  desiredCoverage?: string;
  preferredCallbackTime?: string;
  vehicleCategory?: string;
  vehicleMake?: string;
  vehicleModel?: string;
  manufacturingYear?: string;
  registrationNumber?: string;
  existingPolicyStatus?: string;
  renewalDate?: string;
  requirement: string;
  consentAccepted: boolean;
  sourcePage?: string;
  createdAt?: Timestamp | Date | string;
  updatedAt?: Timestamp | Date | string;
}

export interface LeadNote {
  id: string;
  leadId: string;
  authorUid: string;
  authorName: string;
  note: string;
  createdAt?: Timestamp | Date | string;
}

export interface Customer {
  id: string;
  fullName: string;
  mobile: string;
  email: string;
  city?: string;
  notes?: string;
  primaryService: 'life' | 'motor' | 'both';
  createdAt?: Timestamp | Date | string;
  updatedAt?: Timestamp | Date | string;
}

export interface FollowUp {
  id: string;
  leadId: string;
  leadName: string;
  leadMobile: string;
  serviceType: ServiceType;
  scheduledAt: string;
  status: FollowUpStatus;
  notes?: string;
  assignedTo?: string;
  createdAt?: Timestamp | Date | string;
  updatedAt?: Timestamp | Date | string;
}

export interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  summary: string;
  active: boolean;
  order: number;
  updatedAt?: Timestamp | Date | string;
}

export interface BlogPost {
  id: string;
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
  createdAt?: Timestamp | Date | string;
  updatedAt?: Timestamp | Date | string;
}

export interface BlogCategory {
  id: string;
  slug: string;
  name: string;
  description?: string;
  createdAt?: Timestamp | Date | string;
}

export interface ContactMessage {
  id: string;
  fullName: string;
  mobile: string;
  email: string;
  requiredService: 'Life Insurance' | 'Motor Insurance' | 'General Enquiry';
  message: string;
  status: ContactStatus;
  createdAt?: Timestamp | Date | string;
}

export interface NotificationItem {
  id: string;
  type: 'new_lead' | 'new_contact' | 'follow_up_due';
  title: string;
  message: string;
  relatedId: string;
  read: boolean;
  createdAt?: Timestamp | Date | string;
}

export interface ActivityLog {
  id: string;
  actorUid: string;
  actorEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  details?: string;
  createdAt?: Timestamp | Date | string;
}

export interface WebsiteSettings {
  businessName: string;
  tagline: string;
  logoUrl?: string;
  phone: string;
  whatsappNumber: string;
  whatsappDefaultMessage: string;
  email: string;
  address: string;
  officeHours?: string;
  facebookUrl?: string;
  linkedinUrl?: string;
  instagramUrl?: string;
  gaMeasurementId?: string;
  updatedAt?: Timestamp | Date | string;
}

export interface UserProfile {
  id: string;
  uid: string;
  email: string;
  displayName: string;
  role: 'admin' | 'advisor' | 'viewer';
  active: boolean;
  createdAt?: Timestamp | Date | string;
  updatedAt?: Timestamp | Date | string;
}
