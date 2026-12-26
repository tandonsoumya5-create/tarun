import { z } from 'zod';

export const MOBILE_REGEX = /^[0-9+\-\s()]{7,20}$/;
export const SLUG_REGEX = /^[a-z0-9-]+$/;

export const lifeEnquirySchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name').max(120),
  mobile: z
    .string()
    .trim()
    .min(7, 'Please enter a valid mobile number')
    .max(20)
    .regex(MOBILE_REGEX, 'Mobile number may contain digits, spaces, +, -, or parentheses'),
  email: z.string().trim().email('Please enter a valid email address').max(160),
  dob: z.string().trim().min(4, 'Please enter your date of birth').max(32),
  occupation: z.string().trim().min(2, 'Please enter your occupation').max(120),
  desiredCoverage: z.string().trim().min(2, 'Please select or enter desired coverage').max(80),
  requirement: z
    .string()
    .trim()
    .min(5, 'Please briefly describe your life insurance requirement')
    .max(2000),
  preferredCallbackTime: z.string().trim().min(2, 'Please select a preferred callback time').max(80),
  consentAccepted: z.boolean().refine((val) => val === true, {
    message: 'Please accept the consent declaration to submit your enquiry',
  }),
});

export const motorEnquirySchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name').max(120),
  mobile: z
    .string()
    .trim()
    .min(7, 'Please enter a valid mobile number')
    .max(20)
    .regex(MOBILE_REGEX, 'Mobile number may contain digits, spaces, +, -, or parentheses'),
  email: z.string().trim().email('Please enter a valid email address').max(160),
  vehicleCategory: z.string().trim().min(2, 'Please select a vehicle category').max(60),
  vehicleMake: z.string().trim().min(1, 'Please enter vehicle make').max(80),
  vehicleModel: z.string().trim().min(1, 'Please enter vehicle model').max(80),
  manufacturingYear: z.string().trim().min(4, 'Please enter manufacturing year').max(10),
  registrationNumber: z.string().trim().max(32).optional().default(''),
  existingPolicyStatus: z.string().trim().min(2, 'Please select existing policy status').max(60),
  renewalDate: z.string().trim().max(32).optional().default(''),
  requirement: z
    .string()
    .trim()
    .min(5, 'Please briefly describe your motor insurance requirement')
    .max(2000),
  consentAccepted: z.boolean().refine((val) => val === true, {
    message: 'Please accept the consent declaration to submit your enquiry',
  }),
});

export const contactMessageSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your name').max(120),
  mobile: z
    .string()
    .trim()
    .min(7, 'Please enter a valid mobile number')
    .max(20)
    .regex(MOBILE_REGEX, 'Mobile number may contain digits, spaces, +, -, or parentheses'),
  email: z.string().trim().email('Please enter a valid email address').max(160),
  requiredService: z.enum(['Life Insurance', 'Motor Insurance', 'General Enquiry']),
  message: z.string().trim().min(5, 'Please enter your message').max(2000),
});

export function toSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 150);
}
