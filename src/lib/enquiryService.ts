import { doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';

function generateId(prefix: string): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}_${randomPart}`;
}

export interface LifeEnquiryInput {
  fullName: string;
  mobile: string;
  email: string;
  dob: string;
  occupation: string;
  desiredCoverage: string;
  requirement: string;
  preferredCallbackTime: string;
  consentAccepted: boolean;
  sourcePage?: string;
}

export interface MotorEnquiryInput {
  fullName: string;
  mobile: string;
  email: string;
  vehicleCategory: string;
  vehicleMake: string;
  vehicleModel: string;
  manufacturingYear: string;
  registrationNumber?: string;
  existingPolicyStatus: string;
  renewalDate?: string;
  requirement: string;
  consentAccepted: boolean;
  sourcePage?: string;
}

export interface ContactEnquiryInput {
  fullName: string;
  mobile: string;
  email: string;
  requiredService: 'Life Insurance' | 'Motor Insurance' | 'General Enquiry';
  message: string;
}

export async function submitLifeEnquiry(
  input: LifeEnquiryInput
): Promise<{ leadId: string; emailSent: boolean }> {
  const leadId = generateId('lead');
  const notifId = generateId('notif');
  const batch = writeBatch(db);

  batch.set(doc(db, 'leads', leadId), {
    serviceType: 'life',
    fullName: input.fullName.trim(),
    mobile: input.mobile.trim(),
    email: input.email.trim(),
    status: 'new',
    dob: input.dob.trim(),
    occupation: input.occupation.trim(),
    desiredCoverage: input.desiredCoverage.trim(),
    preferredCallbackTime: input.preferredCallbackTime.trim(),
    requirement: input.requirement.trim(),
    consentAccepted: true,
    sourcePage: input.sourcePage || '/life-insurance',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(doc(db, 'notifications', notifId), {
    type: 'new_lead',
    title: 'New Life Insurance Enquiry',
    message: `${input.fullName.trim()} requested life insurance guidance (${input.desiredCoverage.trim()}).`,
    relatedId: leadId,
    read: false,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `leads/${leadId}`);
  }

  let emailSent = false;
  try {
    const res = await fetch('/api/notify-enquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        leadId,
        serviceType: 'life',
        fullName: input.fullName.trim(),
        mobile: input.mobile.trim(),
        email: input.email.trim(),
        summary: `Desired Coverage: ${input.desiredCoverage} | Callback: ${input.preferredCallbackTime}`,
      }),
    });
    if (res.ok) {
      const json = (await res.json()) as { emailSent?: boolean };
      emailSent = Boolean(json.emailSent);
    }
  } catch {
    // Email notification is best-effort after Firestore persistence succeeds
  }

  return { leadId, emailSent };
}

export async function submitMotorEnquiry(
  input: MotorEnquiryInput
): Promise<{ leadId: string; emailSent: boolean }> {
  const leadId = generateId('lead');
  const notifId = generateId('notif');
  const batch = writeBatch(db);

  const payload: Record<string, unknown> = {
    serviceType: 'motor',
    fullName: input.fullName.trim(),
    mobile: input.mobile.trim(),
    email: input.email.trim(),
    status: 'new',
    vehicleCategory: input.vehicleCategory.trim(),
    vehicleMake: input.vehicleMake.trim(),
    vehicleModel: input.vehicleModel.trim(),
    manufacturingYear: input.manufacturingYear.trim(),
    existingPolicyStatus: input.existingPolicyStatus.trim(),
    requirement: input.requirement.trim(),
    consentAccepted: true,
    sourcePage: input.sourcePage || '/motor-insurance',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (input.registrationNumber?.trim()) {
    payload.registrationNumber = input.registrationNumber.trim();
  }
  if (input.renewalDate?.trim()) {
    payload.renewalDate = input.renewalDate.trim();
  }

  batch.set(doc(db, 'leads', leadId), payload);

  batch.set(doc(db, 'notifications', notifId), {
    type: 'new_lead',
    title: 'New Motor Insurance Enquiry',
    message: `${input.fullName.trim()} requested ${input.vehicleCategory.trim()} cover (${input.vehicleMake.trim()} ${input.vehicleModel.trim()}).`,
    relatedId: leadId,
    read: false,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `leads/${leadId}`);
  }

  let emailSent = false;
  try {
    const res = await fetch('/api/notify-enquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        leadId,
        serviceType: 'motor',
        fullName: input.fullName.trim(),
        mobile: input.mobile.trim(),
        email: input.email.trim(),
        summary: `${input.vehicleCategory}: ${input.vehicleMake} ${input.vehicleModel} (${input.manufacturingYear})`,
      }),
    });
    if (res.ok) {
      const json = (await res.json()) as { emailSent?: boolean };
      emailSent = Boolean(json.emailSent);
    }
  } catch {
    // Email notification is best-effort
  }

  return { leadId, emailSent };
}

export async function submitContactEnquiry(
  input: ContactEnquiryInput
): Promise<{ messageId: string; emailSent: boolean }> {
  const messageId = generateId('msg');
  const notifId = generateId('notif');
  const batch = writeBatch(db);

  batch.set(doc(db, 'contactMessages', messageId), {
    fullName: input.fullName.trim(),
    mobile: input.mobile.trim(),
    email: input.email.trim(),
    requiredService: input.requiredService,
    message: input.message.trim(),
    status: 'new',
    createdAt: serverTimestamp(),
  });

  batch.set(doc(db, 'notifications', notifId), {
    type: 'new_contact',
    title: 'New Contact Message',
    message: `${input.fullName.trim()} sent a message regarding ${input.requiredService}.`,
    relatedId: messageId,
    read: false,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `contactMessages/${messageId}`);
  }

  let emailSent = false;
  try {
    const res = await fetch('/api/notify-contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messageId,
        fullName: input.fullName.trim(),
        mobile: input.mobile.trim(),
        email: input.email.trim(),
        requiredService: input.requiredService,
        message: input.message.trim(),
      }),
    });
    if (res.ok) {
      const json = (await res.json()) as { emailSent?: boolean };
      emailSent = Boolean(json.emailSent);
    }
  } catch {
    // Best-effort email notification
  }

  return { messageId, emailSent };
}
