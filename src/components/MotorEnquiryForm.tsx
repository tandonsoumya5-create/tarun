import React, { useState } from 'react';
import { Car, CheckCircle2, Loader2 } from 'lucide-react';
import { motorEnquirySchema } from '../lib/validation';
import { submitMotorEnquiry } from '../lib/enquiryService';

interface MotorEnquiryFormProps {
  sourcePage?: string;
}

export const MotorEnquiryForm: React.FC<MotorEnquiryFormProps> = ({
  sourcePage = '/motor-insurance',
}) => {
  const [form, setForm] = useState({
    fullName: '',
    mobile: '',
    email: '',
    vehicleCategory: 'Private Car',
    vehicleMake: '',
    vehicleModel: '',
    manufacturingYear: '2023',
    registrationNumber: '',
    existingPolicyStatus: 'Active – Due for Renewal',
    renewalDate: '',
    requirement: '',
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

    const parsed = motorEnquirySchema.safeParse(form);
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
      const result = await submitMotorEnquiry({
        ...parsed.data,
        sourcePage,
      });
      setSubmittedId(result.leadId);
      setForm({
        fullName: '',
        mobile: '',
        email: '',
        vehicleCategory: 'Private Car',
        vehicleMake: '',
        vehicleModel: '',
        manufacturingYear: '2023',
        registrationNumber: '',
        existingPolicyStatus: 'Active – Due for Renewal',
        renewalDate: '',
        requirement: '',
        consentAccepted: false,
      });
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? 'Could not save your motor enquiry right now. Please check your entries and try again.'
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
          Motor Insurance Enquiry Received
        </h3>
        <p className="text-sm text-slate-600 max-w-md mx-auto mb-4">
          Thank you. Our team has recorded your vehicle details and will assist you with third-party or comprehensive coverage options shortly.
        </p>
        <p className="text-xs font-mono text-slate-500 mb-6">
          Reference ID: {submittedId}
        </p>
        <button
          type="button"
          onClick={() => setSubmittedId(null)}
          className="px-5 py-2.5 text-sm font-medium text-[#102B46] border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
        >
          Submit Another Vehicle Enquiry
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
          Request Motor Insurance Assistance
        </h3>
        <p className="text-sm text-slate-600 mt-1">
          Provide your car or two-wheeler details for third-party, comprehensive, or renewal guidance.
        </p>
      </div>

      {submitError && (
        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
          {submitError}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="motor-fullName" className="block text-sm font-medium text-[#102B46] mb-1">
            Full Name *
          </label>
          <input
            id="motor-fullName"
            type="text"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            placeholder="e.g., Rohan Verma"
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#176B87] focus:border-[#176B87]"
          />
          {errors.fullName && <p className="text-xs text-red-700 mt-1">{errors.fullName}</p>}
        </div>

        <div>
          <label htmlFor="motor-mobile" className="block text-sm font-medium text-[#102B46] mb-1">
            Mobile Number *
          </label>
          <input
            id="motor-mobile"
            type="tel"
            value={form.mobile}
            onChange={(e) => setForm({ ...form, mobile: e.target.value })}
            placeholder="e.g., +91 98765 43210"
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#176B87] focus:border-[#176B87]"
          />
          {errors.mobile && <p className="text-xs text-red-700 mt-1">{errors.mobile}</p>}
        </div>

        <div>
          <label htmlFor="motor-email" className="block text-sm font-medium text-[#102B46] mb-1">
            Email Address *
          </label>
          <input
            id="motor-email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.com"
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#176B87] focus:border-[#176B87]"
          />
          {errors.email && <p className="text-xs text-red-700 mt-1">{errors.email}</p>}
        </div>

        <div>
          <label htmlFor="motor-category" className="block text-sm font-medium text-[#102B46] mb-1">
            Vehicle Category *
          </label>
          <select
            id="motor-category"
            value={form.vehicleCategory}
            onChange={(e) => setForm({ ...form, vehicleCategory: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#176B87] focus:border-[#176B87]"
          >
            <option value="Private Car">Private Car</option>
            <option value="Two-Wheeler (Bike / Scooter)">Two-Wheeler (Bike / Scooter)</option>
          </select>
          {errors.vehicleCategory && (
            <p className="text-xs text-red-700 mt-1">{errors.vehicleCategory}</p>
          )}
        </div>

        <div>
          <label htmlFor="motor-make" className="block text-sm font-medium text-[#102B46] mb-1">
            Vehicle Make *
          </label>
          <input
            id="motor-make"
            type="text"
            value={form.vehicleMake}
            onChange={(e) => setForm({ ...form, vehicleMake: e.target.value })}
            placeholder="e.g., Hyundai / Honda / Maruti"
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#176B87] focus:border-[#176B87]"
          />
          {errors.vehicleMake && <p className="text-xs text-red-700 mt-1">{errors.vehicleMake}</p>}
        </div>

        <div>
          <label htmlFor="motor-model" className="block text-sm font-medium text-[#102B46] mb-1">
            Vehicle Model *
          </label>
          <input
            id="motor-model"
            type="text"
            value={form.vehicleModel}
            onChange={(e) => setForm({ ...form, vehicleModel: e.target.value })}
            placeholder="e.g., Creta SX / Activa 6G"
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#176B87] focus:border-[#176B87]"
          />
          {errors.vehicleModel && <p className="text-xs text-red-700 mt-1">{errors.vehicleModel}</p>}
        </div>

        <div>
          <label htmlFor="motor-year" className="block text-sm font-medium text-[#102B46] mb-1">
            Manufacturing Year *
          </label>
          <input
            id="motor-year"
            type="text"
            value={form.manufacturingYear}
            onChange={(e) => setForm({ ...form, manufacturingYear: e.target.value })}
            placeholder="e.g., 2023"
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#176B87] focus:border-[#176B87]"
          />
          {errors.manufacturingYear && (
            <p className="text-xs text-red-700 mt-1">{errors.manufacturingYear}</p>
          )}
        </div>

        <div>
          <label htmlFor="motor-reg" className="block text-sm font-medium text-[#102B46] mb-1">
            Vehicle Registration Number (Optional)
          </label>
          <input
            id="motor-reg"
            type="text"
            value={form.registrationNumber}
            onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })}
            placeholder="e.g., DL 01 AB 1234"
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#176B87] focus:border-[#176B87]"
          />
        </div>

        <div>
          <label htmlFor="motor-status" className="block text-sm font-medium text-[#102B46] mb-1">
            Existing Policy Status *
          </label>
          <select
            id="motor-status"
            value={form.existingPolicyStatus}
            onChange={(e) => setForm({ ...form, existingPolicyStatus: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#176B87] focus:border-[#176B87]"
          >
            <option value="Active – Due for Renewal">Active – Due for Renewal</option>
            <option value="Expired Policy">Expired Policy</option>
            <option value="Brand New Vehicle">Brand New Vehicle</option>
            <option value="Not Sure">Not Sure</option>
          </select>
          {errors.existingPolicyStatus && (
            <p className="text-xs text-red-700 mt-1">{errors.existingPolicyStatus}</p>
          )}
        </div>

        <div>
          <label htmlFor="motor-renewal" className="block text-sm font-medium text-[#102B46] mb-1">
            Renewal Date
          </label>
          <input
            id="motor-renewal"
            type="date"
            value={form.renewalDate}
            onChange={(e) => setForm({ ...form, renewalDate: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#176B87] focus:border-[#176B87]"
          />
        </div>
      </div>

      <div>
        <label htmlFor="motor-requirement" className="block text-sm font-medium text-[#102B46] mb-1">
          Insurance Requirement *
        </label>
        <textarea
          id="motor-requirement"
          rows={3}
          value={form.requirement}
          onChange={(e) => setForm({ ...form, requirement: e.target.value })}
          placeholder="Specify third-party vs. comprehensive preference, zero-depreciation add-on interest, or renewal questions..."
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
            I consent to Tandon Finance &amp; Insurance contacting me via phone, email, or WhatsApp regarding my motor insurance enquiry.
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
            <Car className="w-4 h-4" />
            Submit Motor Insurance Enquiry
          </>
        )}
      </button>
    </form>
  );
};
