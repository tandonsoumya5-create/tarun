import React, { useMemo, useState } from 'react';
import { BellRing, Check, Plus, X } from 'lucide-react';
import { auth } from '../../lib/firebase';
import { createFollowUp, updateFollowUpStatus } from '../../lib/adminService';
import type { FollowUp, Lead } from '../../types/insurance';

interface FollowUpsModuleProps {
  followUps: FollowUp[];
  leads: Lead[];
  onRefresh: () => Promise<void>;
}

export const FollowUpsModule: React.FC<FollowUpsModuleProps> = ({
  followUps,
  leads,
  onRefresh,
}) => {
  const [filter, setFilter] = useState<'upcoming' | 'overdue' | 'completed'>('upcoming');
  const [showCreate, setShowCreate] = useState(false);
  const [selectedLeadId, setSelectedLeadId] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [reminderNotice, setReminderNotice] = useState<string | null>(null);

  const nowIso = new Date().toISOString().slice(0, 16);

  const filtered = useMemo(() => {
    return followUps.filter((f) => {
      if (filter === 'completed') return f.status === 'completed';
      if (f.status !== 'pending') return false;
      if (filter === 'overdue') return f.scheduledAt < nowIso;
      return f.scheduledAt >= nowIso;
    });
  }, [followUps, filter, nowIso]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const lead = leads.find((l) => l.id === selectedLeadId);
    if (!lead || !scheduledAt) return;
    setBusy(true);
    try {
      await createFollowUp({
        leadId: lead.id,
        leadName: lead.fullName,
        leadMobile: lead.mobile,
        serviceType: lead.serviceType,
        scheduledAt,
        notes,
        assignedTo: lead.assignedTo,
      });
      setShowCreate(false);
      setSelectedLeadId('');
      setScheduledAt('');
      setNotes('');
      await onRefresh();
    } finally {
      setBusy(false);
    }
  };

  const handleComplete = async (id: string) => {
    setBusy(true);
    try {
      await updateFollowUpStatus(id, 'completed');
      await onRefresh();
    } finally {
      setBusy(false);
    }
  };

  const handleSendReminder = async (fu: FollowUp) => {
    setReminderNotice(null);
    const token = await auth.currentUser?.getIdToken();
    if (!token) return;
    const res = await fetch('/api/send-followup-reminder', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        leadName: fu.leadName,
        leadMobile: fu.leadMobile,
        serviceType: fu.serviceType,
        scheduledAt: fu.scheduledAt,
        notes: fu.notes || '',
      }),
    });
    const data = (await res.json()) as { ok?: boolean; configured?: boolean; message?: string };
    if (data.ok) {
      setReminderNotice(`Reminder email sent for ${fu.leadName}.`);
    } else if (data.configured === false) {
      setReminderNotice('Resend email credentials are not configured yet (set RESEND_API_KEY in Secrets).');
    } else {
      setReminderNotice(data.message || 'Could not send reminder.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
          {(['upcoming', 'overdue', 'completed'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md capitalize transition-colors ${
                filter === tab ? 'bg-white text-[#102B46] shadow-sm' : 'text-slate-600'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowCreate(true)}
          disabled={leads.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#102B46] text-white text-sm font-medium rounded-lg hover:bg-[#176B87] disabled:opacity-50 whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Schedule Follow-Up
        </button>
      </div>

      {reminderNotice && (
        <div className="p-3.5 rounded-lg bg-[#E8F2F5] border border-slate-200 text-xs text-[#102B46]">
          {reminderNotice}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Lead</th>
                <th className="py-3 px-4">Service</th>
                <th className="py-3 px-4">Scheduled At</th>
                <th className="py-3 px-4">Notes</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-500">
                    No {filter} follow-ups.
                  </td>
                </tr>
              ) : (
                filtered.map((fu) => (
                  <tr key={fu.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4">
                      <p className="font-medium text-[#102B46]">{fu.leadName}</p>
                      <p className="text-xs font-mono text-slate-500">{fu.leadMobile}</p>
                    </td>
                    <td className="py-3 px-4 text-xs">
                      {fu.serviceType === 'life' ? 'Life Insurance' : 'Motor Insurance'}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-xs text-[#102B46]">
                      {fu.scheduledAt.replace('T', ' ')}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 max-w-xs truncate">
                      {fu.notes || '—'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        {fu.status === 'pending' && (
                          <>
                            <button
                              type="button"
                              onClick={() => void handleSendReminder(fu)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs border border-slate-300 rounded hover:bg-slate-100"
                            >
                              <BellRing className="w-3.5 h-3.5" />
                              Remind
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleComplete(fu.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs bg-emerald-700 text-white rounded hover:bg-emerald-800"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Complete
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showCreate && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreate}
            className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-xl font-semibold text-[#102B46]">
                Schedule Follow-Up
              </h3>
              <button type="button" onClick={() => setShowCreate(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <select
              required
              value={selectedLeadId}
              onChange={(e) => setSelectedLeadId(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
            >
              <option value="">Select Lead...</option>
              {leads.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.fullName} ({l.mobile}) — {l.serviceType}
                </option>
              ))}
            </select>
            <input
              type="datetime-local"
              required
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
            />
            <textarea
              rows={3}
              placeholder="Follow-up notes..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="px-4 py-2 text-sm border border-slate-300 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="px-4 py-2 text-sm font-medium bg-[#102B46] text-white rounded-lg"
              >
                Schedule
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
