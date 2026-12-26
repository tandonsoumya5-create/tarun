import React, { useMemo, useState } from 'react';
import { CalendarPlus, Eye, Plus, Search, UserPlus, X } from 'lucide-react';
import {
  addLeadNote,
  createFollowUp,
  createManualLead,
  fetchLeadNotes,
  formatTimestamp,
  saveCustomer,
  updateLeadFields,
} from '../../lib/adminService';
import type { Lead, LeadNote, LeadStatus } from '../../types/insurance';

interface LeadsModuleProps {
  leads: Lead[];
  onRefresh: () => Promise<void>;
}

const STATUS_LABELS: Record<LeadStatus, string> = {
  new: 'New',
  contacted: 'Contacted',
  follow_up: 'Follow-Up',
  converted: 'Converted',
  closed: 'Closed',
};

export const LeadsModule: React.FC<LeadsModuleProps> = ({ leads, onRefresh }) => {
  const [search, setSearch] = useState('');
  const [serviceFilter, setServiceFilter] = useState<'all' | 'life' | 'motor'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | LeadStatus>('all');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [notes, setNotes] = useState<LeadNote[]>([]);
  const [newNote, setNewNote] = useState('');
  const [assignedInput, setAssignedInput] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [followUpNote, setFollowUpNote] = useState('');
  const [busyAction, setBusyAction] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [manualForm, setManualForm] = useState({
    serviceType: 'life' as 'life' | 'motor',
    fullName: '',
    mobile: '',
    email: '',
    requirement: '',
    assignedTo: '',
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((l) => {
      const matchService = serviceFilter === 'all' || l.serviceType === serviceFilter;
      const matchStatus = statusFilter === 'all' || l.status === statusFilter;
      const matchQuery =
        !q ||
        l.fullName.toLowerCase().includes(q) ||
        l.mobile.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q);
      return matchService && matchStatus && matchQuery;
    });
  }, [leads, search, serviceFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const openLeadDrawer = async (lead: Lead) => {
    setSelectedLead(lead);
    setAssignedInput(lead.assignedTo || '');
    setFeedback(null);
    try {
      const loaded = await fetchLeadNotes(lead.id);
      setNotes(loaded);
    } catch {
      setNotes([]);
    }
  };

  const handleStatusChange = async (leadId: string, status: LeadStatus) => {
    setBusyAction(true);
    try {
      await updateLeadFields(leadId, { status });
      await onRefresh();
      if (selectedLead?.id === leadId) {
        setSelectedLead({ ...selectedLead, status });
      }
      setFeedback('Lead status updated.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleAssignSave = async () => {
    if (!selectedLead) return;
    setBusyAction(true);
    try {
      await updateLeadFields(selectedLead.id, { assignedTo: assignedInput.trim() });
      await onRefresh();
      setSelectedLead({ ...selectedLead, assignedTo: assignedInput.trim() });
      setFeedback('Lead assignment saved.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLead || !newNote.trim()) return;
    setBusyAction(true);
    try {
      await addLeadNote(selectedLead.id, newNote.trim());
      setNewNote('');
      const refreshed = await fetchLeadNotes(selectedLead.id);
      setNotes(refreshed);
      setFeedback('Internal note added.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleScheduleFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLead || !followUpDate) return;
    setBusyAction(true);
    try {
      await createFollowUp({
        leadId: selectedLead.id,
        leadName: selectedLead.fullName,
        leadMobile: selectedLead.mobile,
        serviceType: selectedLead.serviceType,
        scheduledAt: followUpDate,
        notes: followUpNote,
        assignedTo: selectedLead.assignedTo,
      });
      await updateLeadFields(selectedLead.id, { status: 'follow_up' });
      setFollowUpDate('');
      setFollowUpNote('');
      await onRefresh();
      setFeedback('Callback follow-up scheduled.');
    } finally {
      setBusyAction(false);
    }
  };

  const handlePromoteCustomer = async () => {
    if (!selectedLead) return;
    setBusyAction(true);
    try {
      await saveCustomer({
        fullName: selectedLead.fullName,
        mobile: selectedLead.mobile,
        email: selectedLead.email,
        primaryService: selectedLead.serviceType,
        notes: `Created from lead ${selectedLead.id}: ${selectedLead.requirement}`,
      });
      await onRefresh();
      setFeedback('Customer record saved in Customers directory.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleCreateManualLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualForm.fullName || !manualForm.mobile || !manualForm.email || !manualForm.requirement) {
      return;
    }
    setBusyAction(true);
    try {
      await createManualLead(manualForm);
      setShowCreateModal(false);
      setManualForm({
        serviceType: 'life',
        fullName: '',
        mobile: '',
        email: '',
        requirement: '',
        assignedTo: '',
      });
      await onRefresh();
    } finally {
      setBusyAction(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by name or mobile..."
              className="pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 w-64"
            />
          </div>

          <select
            aria-label="Filter by service"
            value={serviceFilter}
            onChange={(e) => {
              setServiceFilter(e.target.value as 'all' | 'life' | 'motor');
              setPage(1);
            }}
            className="px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
          >
            <option value="all">All Services</option>
            <option value="life">Life Insurance</option>
            <option value="motor">Motor Insurance</option>
          </select>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as 'all' | LeadStatus);
              setPage(1);
            }}
            className="px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
          >
            <option value="all">All Statuses</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="follow_up">Follow-Up</option>
            <option value="converted">Converted</option>
            <option value="closed">Closed</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#102B46] text-white text-sm font-medium rounded-lg hover:bg-[#176B87] transition-colors whitespace-nowrap self-start lg:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Lead
        </button>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Applicant</th>
                <th className="py-3 px-4">Mobile</th>
                <th className="py-3 px-4">Service</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Assigned</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-500">
                    No matching enquiries found.
                  </td>
                </tr>
              ) : (
                paged.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-50/80">
                    <td className="py-3 px-4">
                      <p className="font-medium text-[#102B46]">{lead.fullName}</p>
                      <p className="text-xs text-slate-500">{lead.email}</p>
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-700">
                      {lead.mobile}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700">
                      {lead.serviceType === 'life' ? 'Life Insurance' : 'Motor Insurance'}
                    </td>
                    <td className="py-3 px-4">
                      <select
                        aria-label={`Status for ${lead.fullName}`}
                        value={lead.status}
                        onChange={(e) =>
                          void handleStatusChange(lead.id, e.target.value as LeadStatus)
                        }
                        className="px-2.5 py-1 text-xs font-medium rounded border border-slate-300 bg-white text-[#102B46]"
                      >
                        {Object.entries(STATUS_LABELS).map(([val, label]) => (
                          <option key={val} value={val}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">
                      {lead.assignedTo || 'Unassigned'}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-500">
                      {formatTimestamp(lead.createdAt)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => void openLeadDrawer(lead)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#102B46] border border-slate-300 rounded-md hover:bg-slate-100"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Manage
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-4 py-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
          <span className="tabular-nums">
            Showing {paged.length} of {filtered.length} enquiries
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-3 py-1 border border-slate-300 rounded disabled:opacity-40"
            >
              Previous
            </button>
            <span className="font-mono tabular-nums">
              {page} / {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1 border border-slate-300 rounded disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Lead Detail & CRM Drawer */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 bg-black/40 flex justify-end">
          <div className="bg-white w-full max-w-xl h-full overflow-y-auto p-6 sm:p-8 space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <p className="text-xs font-medium text-[#176B87]">
                  {selectedLead.serviceType === 'life' ? 'Life Insurance' : 'Motor Insurance'} ·{' '}
                  {STATUS_LABELS[selectedLead.status]}
                </p>
                <h2 className="font-editorial text-2xl font-semibold text-[#102B46]">
                  {selectedLead.fullName}
                </h2>
                <p className="text-xs font-mono text-slate-500 mt-0.5">
                  {selectedLead.mobile} · {selectedLead.email}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close drawer"
                onClick={() => setSelectedLead(null)}
                className="p-2 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {feedback && (
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                {feedback}
              </div>
            )}

            {/* Enquiry Details */}
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2 text-sm">
              <p className="font-medium text-[#102B46]">Requirement</p>
              <p className="text-slate-600 text-xs leading-relaxed">{selectedLead.requirement}</p>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200 text-xs">
                {selectedLead.desiredCoverage && (
                  <div>
                    <span className="text-slate-500 block">Coverage</span>
                    <span className="font-medium text-[#102B46]">{selectedLead.desiredCoverage}</span>
                  </div>
                )}
                {selectedLead.preferredCallbackTime && (
                  <div>
                    <span className="text-slate-500 block">Callback Window</span>
                    <span className="font-medium text-[#102B46]">
                      {selectedLead.preferredCallbackTime}
                    </span>
                  </div>
                )}
                {selectedLead.occupation && (
                  <div>
                    <span className="text-slate-500 block">Occupation</span>
                    <span className="font-medium text-[#102B46]">{selectedLead.occupation}</span>
                  </div>
                )}
                {selectedLead.dob && (
                  <div>
                    <span className="text-slate-500 block">DOB</span>
                    <span className="font-medium text-[#102B46]">{selectedLead.dob}</span>
                  </div>
                )}
                {selectedLead.vehicleCategory && (
                  <div>
                    <span className="text-slate-500 block">Vehicle</span>
                    <span className="font-medium text-[#102B46]">
                      {selectedLead.vehicleCategory} · {selectedLead.vehicleMake}{' '}
                      {selectedLead.vehicleModel} ({selectedLead.manufacturingYear})
                    </span>
                  </div>
                )}
                {selectedLead.existingPolicyStatus && (
                  <div>
                    <span className="text-slate-500 block">Policy Status</span>
                    <span className="font-medium text-[#102B46]">
                      {selectedLead.existingPolicyStatus}
                    </span>
                  </div>
                )}
                {selectedLead.renewalDate && (
                  <div>
                    <span className="text-slate-500 block">Renewal Date</span>
                    <span className="font-medium text-[#102B46]">{selectedLead.renewalDate}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Assign & Promote */}
            <div className="space-y-3">
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <label className="block text-xs font-medium text-[#102B46] mb-1">
                    Assign Lead To
                  </label>
                  <input
                    type="text"
                    value={assignedInput}
                    onChange={(e) => setAssignedInput(e.target.value)}
                    placeholder="Advisor name or email"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                  />
                </div>
                <button
                  type="button"
                  disabled={busyAction}
                  onClick={() => void handleAssignSave()}
                  className="px-4 py-2 bg-[#102B46] text-white text-xs font-medium rounded-lg hover:bg-[#176B87]"
                >
                  Save
                </button>
              </div>

              <button
                type="button"
                disabled={busyAction}
                onClick={() => void handlePromoteCustomer()}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#176B87] hover:underline"
              >
                <UserPlus className="w-3.5 h-3.5" />
                Save to Customer Directory
              </button>
            </div>

            {/* Schedule Callback */}
            <form
              onSubmit={handleScheduleFollowUp}
              className="p-4 rounded-lg border border-slate-200 space-y-3"
            >
              <h3 className="text-sm font-semibold text-[#102B46] flex items-center gap-1.5">
                <CalendarPlus className="w-4 h-4 text-[#176B87]" />
                Schedule Callback Follow-Up
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="datetime-local"
                  required
                  value={followUpDate}
                  onChange={(e) => setFollowUpDate(e.target.value)}
                  className="px-3 py-2 text-xs rounded-lg border border-slate-300"
                />
                <input
                  type="text"
                  value={followUpNote}
                  onChange={(e) => setFollowUpNote(e.target.value)}
                  placeholder="Callback agenda..."
                  className="px-3 py-2 text-xs rounded-lg border border-slate-300"
                />
              </div>
              <button
                type="submit"
                disabled={busyAction}
                className="px-4 py-2 bg-[#176B87] text-white text-xs font-medium rounded-lg hover:bg-[#102B46]"
              >
                Schedule Follow-Up
              </button>
            </form>

            {/* Internal Notes */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-[#102B46]">Internal Notes</h3>
              <form onSubmit={handleAddNote} className="flex gap-2">
                <input
                  type="text"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Add an internal note..."
                  className="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
                <button
                  type="submit"
                  disabled={busyAction || !newNote.trim()}
                  className="px-4 py-2 bg-[#102B46] text-white text-xs font-medium rounded-lg disabled:opacity-50"
                >
                  Add
                </button>
              </form>
              {notes.length === 0 ? (
                <p className="text-xs text-slate-500">No internal notes recorded yet.</p>
              ) : (
                <ul className="space-y-2">
                  {notes.map((n) => (
                    <li
                      key={n.id}
                      className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                    >
                      <p className="text-[#102B46]">{n.note}</p>
                      <p className="text-slate-400 mt-1">
                        {n.authorName} · {formatTimestamp(n.createdAt)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Manual Lead Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateManualLead}
            className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-xl font-semibold text-[#102B46]">
                Add Manual Lead
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1 hover:bg-slate-100 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <select
              value={manualForm.serviceType}
              onChange={(e) =>
                setManualForm({ ...manualForm, serviceType: e.target.value as 'life' | 'motor' })
              }
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
            >
              <option value="life">Life Insurance</option>
              <option value="motor">Motor Insurance</option>
            </select>
            <input
              type="text"
              required
              placeholder="Full Name"
              value={manualForm.fullName}
              onChange={(e) => setManualForm({ ...manualForm, fullName: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
            />
            <input
              type="tel"
              required
              placeholder="Mobile Number"
              value={manualForm.mobile}
              onChange={(e) => setManualForm({ ...manualForm, mobile: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
            />
            <input
              type="email"
              required
              placeholder="Email Address"
              value={manualForm.email}
              onChange={(e) => setManualForm({ ...manualForm, email: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
            />
            <input
              type="text"
              placeholder="Assign To (optional)"
              value={manualForm.assignedTo}
              onChange={(e) => setManualForm({ ...manualForm, assignedTo: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
            />
            <textarea
              rows={3}
              required
              placeholder="Requirement summary..."
              value={manualForm.requirement}
              onChange={(e) => setManualForm({ ...manualForm, requirement: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 text-sm text-slate-600 border border-slate-300 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyAction}
                className="px-4 py-2 text-sm font-medium bg-[#102B46] text-white rounded-lg"
              >
                Save Lead
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
