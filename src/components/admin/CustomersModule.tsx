import React, { useMemo, useState } from 'react';
import { Edit2, History, Plus, Search, Trash2, X } from 'lucide-react';
import { formatTimestamp, removeCustomer, saveCustomer } from '../../lib/adminService';
import type { Customer, Lead } from '../../types/insurance';

interface CustomersModuleProps {
  customers: Customer[];
  leads: Lead[];
  onRefresh: () => Promise<void>;
}

export const CustomersModule: React.FC<CustomersModuleProps> = ({
  customers,
  leads,
  onRefresh,
}) => {
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Customer | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [historyCustomer, setHistoryCustomer] = useState<Customer | null>(null);
  const [busy, setBusy] = useState(false);

  const [form, setForm] = useState({
    fullName: '',
    mobile: '',
    email: '',
    city: '',
    primaryService: 'life' as 'life' | 'motor' | 'both',
    notes: '',
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter(
      (c) =>
        !q ||
        c.fullName.toLowerCase().includes(q) ||
        c.mobile.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q)
    );
  }, [customers, search]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      fullName: '',
      mobile: '',
      email: '',
      city: '',
      primaryService: 'life',
      notes: '',
    });
    setShowForm(true);
  };

  const openEdit = (c: Customer) => {
    setEditing(c);
    setForm({
      fullName: c.fullName,
      mobile: c.mobile,
      email: c.email,
      city: c.city || '',
      primaryService: c.primaryService,
      notes: c.notes || '',
    });
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await saveCustomer({
        id: editing?.id,
        ...form,
      });
      setShowForm(false);
      await onRefresh();
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    setBusy(true);
    try {
      await removeCustomer(id);
      await onRefresh();
    } finally {
      setBusy(false);
    }
  };

  const customerHistory = useMemo(() => {
    if (!historyCustomer) return [];
    const targetMobile = historyCustomer.mobile.replace(/\D/g, '');
    const targetEmail = historyCustomer.email.toLowerCase();
    return leads.filter(
      (l) =>
        l.email.toLowerCase() === targetEmail ||
        (targetMobile && l.mobile.replace(/\D/g, '') === targetMobile)
    );
  }, [historyCustomer, leads]);

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customers..."
            className="pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 w-64"
          />
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#102B46] text-white text-sm font-medium rounded-lg hover:bg-[#176B87] whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Customer
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Mobile</th>
                <th className="py-3 px-4">Service Focus</th>
                <th className="py-3 px-4">City</th>
                <th className="py-3 px-4">Updated</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    No customer records yet. Add a customer or promote one from Leads.
                  </td>
                </tr>
              ) : (
                filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4">
                      <p className="font-medium text-[#102B46]">{c.fullName}</p>
                      <p className="text-xs text-slate-500">{c.email}</p>
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-xs">{c.mobile}</td>
                    <td className="py-3 px-4 text-xs capitalize">{c.primaryService}</td>
                    <td className="py-3 px-4 text-xs text-slate-600">{c.city || '—'}</td>
                    <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-500">
                      {formatTimestamp(c.updatedAt)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setHistoryCustomer(c)}
                          title="View enquiry history"
                          className="p-1.5 text-slate-600 hover:text-[#102B46] border border-slate-200 rounded"
                        >
                          <History className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(c)}
                          title="Edit customer"
                          className="p-1.5 text-slate-600 hover:text-[#102B46] border border-slate-200 rounded"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleDelete(c.id)}
                          title="Delete customer"
                          className="p-1.5 text-red-600 hover:bg-red-50 border border-slate-200 rounded"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-xl font-semibold text-[#102B46]">
                {editing ? 'Edit Customer' : 'Add Customer'}
              </h3>
              <button type="button" onClick={() => setShowForm(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              required
              placeholder="Full Name"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
            />
            <input
              type="tel"
              required
              placeholder="Mobile Number"
              value={form.mobile}
              onChange={(e) => setForm({ ...form, mobile: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
            />
            <input
              type="email"
              required
              placeholder="Email Address"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="City"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
              <select
                value={form.primaryService}
                onChange={(e) =>
                  setForm({
                    ...form,
                    primaryService: e.target.value as 'life' | 'motor' | 'both',
                  })
                }
                className="px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
              >
                <option value="life">Life Insurance</option>
                <option value="motor">Motor Insurance</option>
                <option value="both">Both</option>
              </select>
            </div>
            <textarea
              rows={3}
              placeholder="Notes..."
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 text-sm border border-slate-300 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="px-4 py-2 text-sm font-medium bg-[#102B46] text-white rounded-lg"
              >
                Save Customer
              </button>
            </div>
          </form>
        </div>
      )}

      {historyCustomer && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="font-editorial text-xl font-semibold text-[#102B46]">
                  Enquiry History: {historyCustomer.fullName}
                </h3>
                <p className="text-xs text-slate-500">
                  {historyCustomer.mobile} · {historyCustomer.email}
                </p>
              </div>
              <button type="button" onClick={() => setHistoryCustomer(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            {customerHistory.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">
                No matching enquiry records found for this mobile or email.
              </p>
            ) : (
              <ul className="space-y-3 max-h-80 overflow-y-auto">
                {customerHistory.map((h) => (
                  <li key={h.id} className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                    <div className="flex justify-between font-medium text-[#102B46] mb-1">
                      <span>
                        {h.serviceType === 'life' ? 'Life Insurance' : 'Motor Insurance'} ({h.status})
                      </span>
                      <span className="font-mono">{formatTimestamp(h.createdAt)}</span>
                    </div>
                    <p className="text-slate-600">{h.requirement}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
