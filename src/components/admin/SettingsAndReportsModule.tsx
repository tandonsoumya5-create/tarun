import React, { useEffect, useState } from 'react';
import { CheckCircle2, Download, Mail, Save, Upload } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { auth } from '../../lib/firebase';
import {
  exportLeadsCsv,
  formatTimestamp,
  saveWebsiteSettings,
  toJsDate,
  updateContactStatus,
  uploadImageWithAuth,
} from '../../lib/adminService';
import type { ContactMessage, Lead, WebsiteSettings } from '../../types/insurance';

interface SettingsAndReportsModuleProps {
  mode: 'settings' | 'reports' | 'messages';
  leads: Lead[];
  messages: ContactMessage[];
  onRefresh: () => Promise<void>;
}

export const SettingsAndReportsModule: React.FC<SettingsAndReportsModuleProps> = ({
  mode,
  leads,
  messages,
  onRefresh,
}) => {
  const { settings, refreshSettings } = useApp();
  const [form, setForm] = useState<WebsiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [emailStatus, setEmailStatus] = useState<{
    configured: boolean;
    hasAdminRecipient: boolean;
  } | null>(null);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  useEffect(() => {
    if (mode !== 'settings') return;
    auth.currentUser?.getIdToken().then((token) => {
      fetch('/api/email-status', {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data) setEmailStatus(data);
        })
        .catch(() => undefined);
    });
  }, [mode]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    try {
      await saveWebsiteSettings(form);
      await refreshSettings();
      setSavedMsg('Website settings saved to Firestore.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSaving(true);
    try {
      const url = await uploadImageWithAuth(file);
      setForm((prev) => ({ ...prev, logoUrl: url }));
    } finally {
      setSaving(false);
    }
  };

  if (mode === 'messages') {
    return (
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-[#102B46]">
            Contact Form Messages ({messages.length})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Sender</th>
                <th className="py-3 px-4">Service</th>
                <th className="py-3 px-4">Message</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {messages.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-500">
                    No contact form submissions yet.
                  </td>
                </tr>
              ) : (
                messages.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4">
                      <p className="font-medium text-[#102B46]">{m.fullName}</p>
                      <p className="text-xs text-slate-500">
                        {m.mobile} · {m.email}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700">{m.requiredService}</td>
                    <td className="py-3 px-4 text-xs text-slate-600 max-w-sm">{m.message}</td>
                    <td className="py-3 px-4">
                      <select
                        value={m.status}
                        onChange={async (e) => {
                          await updateContactStatus(
                            m.id,
                            e.target.value as 'new' | 'replied' | 'archived'
                          );
                          await onRefresh();
                        }}
                        className="px-2.5 py-1 text-xs rounded border border-slate-300 bg-white"
                      >
                        <option value="new">New</option>
                        <option value="replied">Replied</option>
                        <option value="archived">Archived</option>
                      </select>
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-500">
                      {formatTimestamp(m.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (mode === 'reports') {
    const lifeLeads = leads.filter((l) => l.serviceType === 'life');
    const motorLeads = leads.filter((l) => l.serviceType === 'motor');
    const now = new Date();
    const monthlyLeads = leads.filter((l) => {
      const d = toJsDate(l.createdAt);
      return d && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });

    const statusCounts = [
      { label: 'New', count: leads.filter((l) => l.status === 'new').length },
      { label: 'Contacted', count: leads.filter((l) => l.status === 'contacted').length },
      { label: 'Follow-Up', count: leads.filter((l) => l.status === 'follow_up').length },
      { label: 'Converted', count: leads.filter((l) => l.status === 'converted').length },
      { label: 'Closed', count: leads.filter((l) => l.status === 'closed').length },
    ];

    return (
      <div className="space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[#102B46]">Lead &amp; Enquiry Reports</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              All metrics are aggregated directly from live Firestore lead documents.
            </p>
          </div>
          <button
            type="button"
            onClick={() => exportLeadsCsv(leads)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#102B46] text-white text-sm font-medium rounded-lg hover:bg-[#176B87] whitespace-nowrap self-start sm:self-auto"
          >
            <Download className="w-4 h-4" />
            Export Leads CSV
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h3 className="text-sm font-semibold text-[#102B46] mb-3">Monthly Lead Report</h3>
            <p className="text-3xl font-mono tabular-nums font-semibold text-[#102B46]">
              {monthlyLeads.length}
            </p>
            <p className="text-xs text-slate-500 mt-1">Enquiries submitted this calendar month</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h3 className="text-sm font-semibold text-[#102B46] mb-3">Life Insurance Enquiries</h3>
            <p className="text-3xl font-mono tabular-nums font-semibold text-[#176B87]">
              {lifeLeads.length}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Converted: {lifeLeads.filter((l) => l.status === 'converted').length}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h3 className="text-sm font-semibold text-[#102B46] mb-3">Motor Insurance Enquiries</h3>
            <p className="text-3xl font-mono tabular-nums font-semibold text-[#D5A84B]">
              {motorLeads.length}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Converted: {motorLeads.filter((l) => l.status === 'converted').length}
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h3 className="text-sm font-semibold text-[#102B46] mb-4">Lead Status Breakdown</h3>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            {statusCounts.map((s) => (
              <div key={s.label} className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                <p className="text-xs text-slate-500">{s.label}</p>
                <p className="text-xl font-mono tabular-nums font-semibold text-[#102B46] mt-1">
                  {s.count}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSaveSettings}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-base font-semibold text-[#102B46]">Website &amp; Contact Settings</h2>
            <p className="text-xs text-slate-500">
              Updates reflect immediately across the public header, footer, Contact page, and WhatsApp links.
            </p>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#102B46] text-white text-sm font-medium rounded-lg hover:bg-[#176B87] disabled:opacity-60 whitespace-nowrap self-start sm:self-auto"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>

        {savedMsg && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            {savedMsg}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#102B46] mb-1">Business Name</label>
            <input
              type="text"
              required
              value={form.businessName}
              onChange={(e) => setForm({ ...form, businessName: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#102B46] mb-1">Tagline</label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#102B46] mb-1">Phone Number</label>
            <input
              type="text"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#102B46] mb-1">Business Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#102B46] mb-1">
              WhatsApp Number (with country code, digits only)
            </label>
            <input
              type="text"
              required
              value={form.whatsappNumber}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              placeholder="e.g., 919876543210"
              className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#102B46] mb-1">Office Hours</label>
            <input
              type="text"
              value={form.officeHours || ''}
              onChange={(e) => setForm({ ...form, officeHours: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#102B46] mb-1">
            WhatsApp Prefill Message
          </label>
          <input
            type="text"
            required
            value={form.whatsappDefaultMessage}
            onChange={(e) => setForm({ ...form, whatsappDefaultMessage: e.target.value })}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#102B46] mb-1">Office Address</label>
          <input
            type="text"
            required
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#102B46] mb-1">
              Logo URL (or upload)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={form.logoUrl || ''}
                onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                placeholder="/uploads/logo.png"
                className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-300"
              />
              <label className="inline-flex items-center gap-1 px-3 py-2 text-xs border border-slate-300 rounded-lg cursor-pointer hover:bg-slate-50">
                <Upload className="w-3.5 h-3.5" />
                Upload
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#102B46] mb-1">
              Google Analytics 4 Measurement ID (Optional)
            </label>
            <input
              type="text"
              value={form.gaMeasurementId || ''}
              onChange={(e) => setForm({ ...form, gaMeasurementId: e.target.value })}
              placeholder="G-XXXXXXXXXX"
              className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-300"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#102B46] mb-1">LinkedIn URL</label>
            <input
              type="url"
              value={form.linkedinUrl || ''}
              onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
              placeholder="https://linkedin.com/..."
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#102B46] mb-1">Facebook URL</label>
            <input
              type="url"
              value={form.facebookUrl || ''}
              onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
              placeholder="https://facebook.com/..."
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#102B46] mb-1">Instagram URL</label>
            <input
              type="url"
              value={form.instagramUrl || ''}
              onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
              placeholder="https://instagram.com/..."
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
            />
          </div>
        </div>
      </form>

      {/* Resend Transactional Email Status */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex items-start gap-3">
          <Mail className="w-5 h-5 text-[#176B87] mt-0.5 shrink-0" />
          <div>
            <h3 className="text-sm font-semibold text-[#102B46]">
              Transactional Email Integration (Resend)
            </h3>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              {emailStatus?.configured
                ? `Resend email dispatch is active on the server${
                    emailStatus.hasAdminRecipient
                      ? ' with admin alert recipient configured.'
                      : ' (set ADMIN_NOTIFICATION_EMAIL in Secrets to also receive admin alert emails).'
                  }`
                : 'Resend API key is not configured yet. Customer enquiries are saved safely in Firestore; to enable automated acknowledgement and reminder emails, add RESEND_API_KEY, RESEND_FROM_EMAIL, and ADMIN_NOTIFICATION_EMAIL in AI Studio Secrets.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
