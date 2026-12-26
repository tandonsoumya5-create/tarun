import React, { useState } from 'react';
import { CheckCircle2, Loader2, ShieldCheck } from 'lucide-react';
import { lifeEnquirySchema } from '../lib/validation';
import { submitLifeEnquiry } from '../lib/enquiryService';

interface LifeEnquiryFormProps {
  sourcePage?: string;
}

export const LifeEnquiryForm: React.FC<LifeEnquiryFormProps> = ({
  sourcePage = '/life-insurance',
}) => {
  const [form, setForm] = useState({
    fullName: '',
    mobile: '',
    email: '',
    dob: '',
    occupation: '',
    desiredCoverage: '₹50 Lakh – ₹1 Crore',
    requirement: '',
    preferredCallbackTime: 'Morning (10 AM – 1 PM)',
    consentAccepted: false,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setSubmitError(null);

    const parsed = lifeEnquirySchema.safeParse(form);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] || 'form');
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitLifeEnquiry({
        ...parsed.data,
        sourcePage,
      });
      setSubmittedId(result.leadId);
      setForm({
        fullName: '',
        mobile: '',
        email: '',
        dob: '',
        occupation: '',
        desiredCoverage: '₹50 Lakh – ₹1 Crore',
        requirement: '',
        preferredCallbackTime: 'Morning (10 AM – 1 PM)',
        consentAccepted: false,
      });
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? 'Could not save your enquiry right now. Please verify your details and try again.'
          : 'Unexpected error while submitting.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedId) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
        <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <h3 className="text-xl font-semibold text-[#102B46] mb-2">
          Life Insurance Enquiry Received
        </h3>
        <p className="text-sm text-slate-600 max-w-md mx-auto mb-4">
          Thank you for connecting with Tandon Finance &amp; Insurance. Our advisory team will review your coverage goals and reach out during your preferred callback window.
        </p>
        <p className="text-xs font-mono text-slate-500 mb-6">
          Reference ID: {submittedId}
        </p>
        <button
          type="button"
          onClick={() => setSubmittedId(null)}
          className="px-5 py-2.5 text-sm font-medium text-[#102B46] border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
        >
          Submit Another Enquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5"
    >
      <div>
        <h3 className="font-editorial text-2xl font-semibold text-[#102B46]">
          Request Life Insurance Guidance
        </h3>
        <p className="text-sm text-slate-600 mt-1">
          Share your household protection priorities and preferred callback slot.
        </p>
      </div>

      {submitError && (
        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
          {submitError}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="life-fullName" className="block text-sm font-medium text-[#102B46] mb-1">
            Full Name *
          </label>
          <input
            id="life-fullName"
            type="text"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            placeholder="e.g., Ananya Sharma"
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#176B87] focus:border-[#176B87]"
          />
          {errors.fullName && <p className="text-xs text-red-700 mt-1">{errors.fullName}</p>}
        </div>

        <div>
          <label htmlFor="life-mobile" className="block text-sm font-medium text-[#102B46] mb-1">
            Mobile Number *
          </label>
          <input
            id="life-mobile"
            type="tel"
            value={form.mobile}
            onChange={(e) => setForm({ ...form, mobile: e.target.value })}
            placeholder="e.g., +91 98765 43210"
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#176B87] focus:border-[#176B87]"
          />
          {errors.mobile && <p className="text-xs text-red-700 mt-1">{errors.mobile}</p>}
        </div>

        <div>
          <label htmlFor="life-email" className="block text-sm font-medium text-[#102B46] mb-1">
            Email Address *
          </label>
          <input
            id="life-email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.com"
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#176B87] focus:border-[#176B87]"
          />
          {errors.email && <p className="text-xs text-red-700 mt-1">{errors.email}</p>}
        </div>

        <div>
          <label htmlFor="life-dob" className="block text-sm font-medium text-[#102B46] mb-1">
            Date of Birth *
          </label>
          <input
            id="life-dob"
            type="date"
            value={form.dob}
            onChange={(e) => setForm({ ...form, dob: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#176B87] focus:border-[#176B87]"
          />
          {errors.dob && <p className="text-xs text-red-700 mt-1">{errors.dob}</p>}
        </div>

        <div>
          <label htmlFor="life-occupation" className="block text-sm font-medium text-[#102B46] mb-1">
            Occupation *
          </label>
          <input
            id="life-occupation"
            type="text"
            value={form.occupation}
            onChange={(e) => setForm({ ...form, occupation: e.target.value })}
            placeholder="e.g., Salaried Engineer / Business Owner"
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#176B87] focus:border-[#176B87]"
          />
          {errors.occupation && <p className="text-xs text-red-700 mt-1">{errors.occupation}</p>}
        </div>

        <div>
          <label htmlFor="life-coverage" className="block text-sm font-medium text-[#102B46] mb-1">
            Desired Coverage Amount *
          </label>
          <select
            id="life-coverage"
            value={form.desiredCoverage}
            onChange={(e) => setForm({ ...form, desiredCoverage: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#176B87] focus:border-[#176B87]"
          >
            <option value="₹25 Lakh – ₹50 Lakh">₹25 Lakh – ₹50 Lakh</option>
            <option value="₹50 Lakh – ₹1 Crore">₹50 Lakh – ₹1 Crore</option>
            <option value="₹1 Crore – ₹2 Crore">₹1 Crore – ₹2 Crore</option>
            <option value="Above ₹2 Crore">Above ₹2 Crore</option>
            <option value="Need Advisor Guidance">Need Advisor Guidance</option>
          </select>
          {errors.desiredCoverage && (
            <p className="text-xs text-red-700 mt-1">{errors.desiredCoverage}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="life-callback" className="block text-sm font-medium text-[#102B46] mb-1">
          Preferred Callback Time *
        </label>
        <select
          id="life-callback"
          value={form.preferredCallbackTime}
          onChange={(e) => setForm({ ...form, preferredCallbackTime: e.target.value })}
          className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#176B87] focus:border-[#176B87]"
        >
          <option value="Morning (10 AM – 1 PM)">Morning (10 AM – 1 PM)</option>
          <option value="Afternoon (1 PM – 4 PM)">Afternoon (1 PM – 4 PM)</option>
          <option value="Evening (4 PM – 7 PM)">Evening (4 PM – 7 PM)</option>
          <option value="Weekend Callback">Weekend Callback</option>
        </select>
        {errors.preferredCallbackTime && (
          <p className="text-xs text-red-700 mt-1">{errors.preferredCallbackTime}</p>
        )}
      </div>

      <div>
        <label htmlFor="life-requirement" className="block text-sm font-medium text-[#102B46] mb-1">
          Insurance Requirement *
        </label>
        <textarea
          id="life-requirement"
          rows={3}
          value={form.requirement}
          onChange={(e) => setForm({ ...form, requirement: e.target.value })}
          placeholder="Describe your family protection goals, dependents, or policy questions..."
          className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#176B87] focus:border-[#176B87]"
        />
        {errors.requirement && <p className="text-xs text-red-700 mt-1">{errors.requirement}</p>}
      </div>

      <div>
        <label className="flex items-start gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            checked={form.consentAccepted}
            onChange={(e) => setForm({ ...form, consentAccepted: e.target.checked })}
            className="mt-1 h-4 w-4 rounded border-slate-300 text-[#102B46] focus:ring-[#176B87]"
          />
          <span className="text-xs text-slate-600 leading-relaxed">
            I consent to Tandon Finance &amp; Insurance contacting me via phone, email, or WhatsApp regarding my life insurance enquiry.
          </span>
        </label>
        {errors.consentAccepted && (
          <p className="text-xs text-red-700 mt-1">{errors.consentAccepted}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#102B46] text-white text-sm font-medium rounded-lg hover:bg-[#176B87] disabled:opacity-60 transition-colors"
      >
        {submitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Submitting Enquiry...
          </>
        ) : (
          <>
            <ShieldCheck className="w-4 h-4" />
            Submit Life Insurance Enquiry
          </>
        )}
      </button>
    </form>
  );
};
