import React, { useState } from 'react';
import { CheckCircle2, Clock, Loader2, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { useApp } from '../contexts/AppContext';
import { contactMessageSchema } from '../lib/validation';
import { submitContactEnquiry } from '../lib/enquiryService';

export const ContactPage: React.FC = () => {
  const { settings, getWhatsAppUrl } = useApp();
  const [form, setForm] = useState({
    fullName: '',
    mobile: '',
    email: '',
    requiredService: 'Life Insurance' as 'Life Insurance' | 'Motor Insurance' | 'General Enquiry',
    message: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setSubmitError(null);

    const parsed = contactMessageSchema.safeParse(form);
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
      const res = await submitContactEnquiry(parsed.data);
      setSubmittedId(res.messageId);
      setForm({
        fullName: '',
        mobile: '',
        email: '',
        requiredService: 'Life Insurance',
        message: '',
      });
    } catch {
      setSubmitError('Could not send your message right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead
        title="Contact Us"
        description="Get in touch with Tandon Finance & Insurance for life insurance and motor insurance assistance via contact form, email, or WhatsApp."
      />

      <section className="bg-[#E8F2F5]/70 border-b border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#176B87] mb-2">Get In Touch</p>
            <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#102B46] mb-3">
              Contact Tandon Finance &amp; Insurance
            </h1>
            <p className="text-slate-600 leading-relaxed">
              Have a question about Life Insurance or Motor Insurance? Send us a message or connect directly via WhatsApp.
            </p>
          </div>
        </div>
      </section>

      <section className="py-14 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Business Contact Information */}
            <div className="lg:col-span-5 space-y-6">
              <div className="p-7 rounded-xl border border-slate-200 bg-[#F8FAFC] space-y-5">
                <h2 className="font-editorial text-2xl font-semibold text-[#102B46]">
                  Business Contact Details
                </h2>

                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#176B87] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-slate-500">Phone</p>
                    <p className="text-sm font-medium text-[#102B46]">{settings.phone}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-[#176B87] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-slate-500">Email</p>
                    <a
                      href={`mailto:${settings.email}`}
                      className="text-sm font-medium text-[#102B46] hover:text-[#176B87] break-all"
                    >
                      {settings.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#176B87] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-slate-500">Office Location</p>
                    <p className="text-sm font-medium text-[#102B46]">{settings.address}</p>
                  </div>
                </div>

                {settings.officeHours && (
                  <div className="flex items-start gap-3">
                    <Clock className="w-5 h-5 text-[#176B87] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs text-slate-500">Advisory Hours</p>
                      <p className="text-sm font-medium text-[#102B46]">{settings.officeHours}</p>
                    </div>
                  </div>
                )}

                <div className="pt-3 border-t border-slate-200">
                  <a
                    href={getWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#176B87] text-white text-sm font-medium rounded-lg hover:bg-[#102B46] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Connect on WhatsApp
                  </a>
                </div>
              </div>

              <p className="text-xs text-slate-500 leading-relaxed">
                Business phone, WhatsApp number, email address, and office address are dynamically configurable from the Admin Dashboard Website Settings.
              </p>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-7">
              {submittedId ? (
                <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
                  <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h2 className="text-xl font-semibold text-[#102B46] mb-2">
                    Message Sent Successfully
                  </h2>
                  <p className="text-sm text-slate-600 max-w-md mx-auto mb-4">
                    Thank you for contacting {settings.businessName}. Our team has received your enquiry and will respond shortly.
                  </p>
                  <p className="text-xs font-mono text-slate-500 mb-6">
                    Reference: {submittedId}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmittedId(null)}
                    className="px-5 py-2.5 text-sm font-medium text-[#102B46] border border-slate-300 rounded-lg hover:bg-slate-50"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5"
                >
                  <h2 className="font-editorial text-2xl font-semibold text-[#102B46]">
                    Send Us a Message
                  </h2>

                  {submitError && (
                    <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
                      {submitError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="contact-name" className="block text-sm font-medium text-[#102B46] mb-1">
                        Name *
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={form.fullName}
                        onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                        placeholder="Your full name"
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#176B87]"
                      />
                      {errors.fullName && <p className="text-xs text-red-700 mt-1">{errors.fullName}</p>}
                    </div>

                    <div>
                      <label htmlFor="contact-mobile" className="block text-sm font-medium text-[#102B46] mb-1">
                        Mobile Number *
                      </label>
                      <input
                        id="contact-mobile"
                        type="tel"
                        value={form.mobile}
                        onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                        placeholder="+91 98765 43210"
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#176B87]"
                      />
                      {errors.mobile && <p className="text-xs text-red-700 mt-1">{errors.mobile}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="contact-email" className="block text-sm font-medium text-[#102B46] mb-1">
                        Email Address *
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="you@example.com"
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#176B87]"
                      />
                      {errors.email && <p className="text-xs text-red-700 mt-1">{errors.email}</p>}
                    </div>

                    <div>
                      <label htmlFor="contact-service" className="block text-sm font-medium text-[#102B46] mb-1">
                        Required Service *
                      </label>
                      <select
                        id="contact-service"
                        value={form.requiredService}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            requiredService: e.target.value as
                              | 'Life Insurance'
                              | 'Motor Insurance'
                              | 'General Enquiry',
                          })
                        }
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#176B87]"
                      >
                        <option value="Life Insurance">Life Insurance</option>
                        <option value="Motor Insurance">Motor Insurance</option>
                        <option value="General Enquiry">General Enquiry</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="block text-sm font-medium text-[#102B46] mb-1">
                      Message *
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="How can we assist you with life or motor insurance?"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#176B87]"
                    />
                    {errors.message && <p className="text-xs text-red-700 mt-1">{errors.message}</p>}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#102B46] text-white text-sm font-medium rounded-lg hover:bg-[#176B87] disabled:opacity-60 transition-colors"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        Submit Message
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
