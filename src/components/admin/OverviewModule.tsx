import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CheckCircle2 } from 'lucide-react';
import { formatTimestamp, toJsDate } from '../../lib/adminService';
import type { ActivityLog, FollowUp, Lead, NotificationItem } from '../../types/insurance';

interface OverviewModuleProps {
  leads: Lead[];
  followUps: FollowUp[];
  notifications: NotificationItem[];
  activityLogs: ActivityLog[];
  onMarkNotificationRead: (id: string) => Promise<void>;
  onNavigateTab: (tab: string) => void;
}

export const OverviewModule: React.FC<OverviewModuleProps> = ({
  leads,
  followUps,
  notifications,
  activityLogs,
  onMarkNotificationRead,
  onNavigateTab,
}) => {
  const stats = useMemo(() => {
    const now = new Date();
    const thisMonth = now.getMonth();
    const thisYear = now.getFullYear();

    const total = leads.length;
    const life = leads.filter((l) => l.serviceType === 'life').length;
    const motor = leads.filter((l) => l.serviceType === 'motor').length;
    const fresh = leads.filter((l) => l.status === 'new').length;
    const contacted = leads.filter((l) => l.status === 'contacted').length;
    const pendingFollowUps = followUps.filter((f) => f.status === 'pending').length;
    const converted = leads.filter((l) => l.status === 'converted').length;
    const monthly = leads.filter((l) => {
      const d = toJsDate(l.createdAt);
      return d && d.getMonth() === thisMonth && d.getFullYear() === thisYear;
    }).length;

    return { total, life, motor, fresh, contacted, pendingFollowUps, converted, monthly };
  }, [leads, followUps]);

  const monthlyChartData = useMemo(() => {
    const buckets = new Map<string, { month: string; Life: number; Motor: number }>();
    const now = new Date();
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-US', { month: 'short' });
      buckets.set(key, { month: label, Life: 0, Motor: 0 });
    }

    leads.forEach((lead) => {
      const d = toJsDate(lead.createdAt);
      if (!d) return;
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const bucket = buckets.get(key);
      if (!bucket) return;
      if (lead.serviceType === 'life') bucket.Life += 1;
      else bucket.Motor += 1;
    });

    return Array.from(buckets.values());
  }, [leads]);

  const statusChartData = useMemo(() => {
    const counts = {
      New: leads.filter((l) => l.status === 'new').length,
      Contacted: leads.filter((l) => l.status === 'contacted').length,
      'Follow-Up': leads.filter((l) => l.status === 'follow_up').length,
      Converted: leads.filter((l) => l.status === 'converted').length,
      Closed: leads.filter((l) => l.status === 'closed').length,
    };
    return Object.entries(counts).map(([status, count]) => ({ status, count }));
  }, [leads]);

  const kpiCards = [
    { label: 'Total Enquiries', value: stats.total },
    { label: 'Life Insurance Leads', value: stats.life },
    { label: 'Motor Insurance Leads', value: stats.motor },
    { label: 'New Enquiries', value: stats.fresh },
    { label: 'Contacted Leads', value: stats.contacted },
    { label: 'Pending Follow-Ups', value: stats.pendingFollowUps },
    { label: 'Converted Leads', value: stats.converted },
    { label: 'Monthly Enquiries', value: stats.monthly },
  ];

  const unreadNotifs = notifications.filter((n) => !n.read);

  return (
    <div className="space-y-8">
      {/* 8 Database-Calculated KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((kpi) => (
          <div
            key={kpi.label}
            className="bg-white border border-slate-200 rounded-xl p-5"
          >
            <p className="text-xs font-medium text-slate-500 mb-1">{kpi.label}</p>
            <p className="text-2xl font-semibold text-[#102B46] font-mono tabular-nums">
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-base font-semibold text-[#102B46] mb-1">
            Monthly Enquiries by Service (Last 6 Months)
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Live enquiry counts calculated from Firestore lead records.
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip />
                <Bar dataKey="Life" fill="#102B46" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Motor" fill="#176B87" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-base font-semibold text-[#102B46] mb-1">
            Lead Pipeline by Status
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Distribution of current enquiries across CRM workflow stages.
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="status" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip />
                <Bar dataKey="count" fill="#D5A84B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Notifications & Activity Log */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-[#102B46]">
              Unread Notifications ({unreadNotifs.length})
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('leads')}
              className="text-xs font-medium text-[#176B87] hover:underline"
            >
              Open Leads
            </button>
          </div>
          {unreadNotifs.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              All notifications have been reviewed.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {unreadNotifs.slice(0, 6).map((n) => (
                <li key={n.id} className="py-3 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-[#102B46]">{n.title}</p>
                    <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void onMarkNotificationRead(n.id)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#176B87] hover:text-[#102B46] shrink-0"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Dismiss
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-base font-semibold text-[#102B46] mb-4">
            Recent Admin Activity
          </h2>
          {activityLogs.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              Admin actions will appear here automatically.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {activityLogs.slice(0, 6).map((log) => (
                <li key={log.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                  <div className="truncate">
                    <span className="font-medium text-[#102B46]">{log.action}</span>
                    <span className="text-slate-400 mx-1.5">·</span>
                    <span className="text-slate-600">{log.details || log.targetId}</span>
                  </div>
                  <span className="font-mono tabular-nums text-slate-400 shrink-0">
                    {formatTimestamp(log.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
