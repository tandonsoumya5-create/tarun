import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  CalendarClock,
  ExternalLink,
  FileText,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  RefreshCw,
  Settings,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { useApp } from '../contexts/AppContext';
import {
  fetchActivityLogs,
  fetchAllBlogsAdmin,
  fetchAllCategoriesAdmin,
  fetchContactMessages,
  fetchCustomers,
  fetchFollowUps,
  fetchLeads,
  fetchNotifications,
  markNotificationRead,
} from '../lib/adminService';
import { OverviewModule } from '../components/admin/OverviewModule';
import { LeadsModule } from '../components/admin/LeadsModule';
import { CustomersModule } from '../components/admin/CustomersModule';
import { FollowUpsModule } from '../components/admin/FollowUpsModule';
import { BlogsModule } from '../components/admin/BlogsModule';
import { SettingsAndReportsModule } from '../components/admin/SettingsAndReportsModule';
import type {
  ActivityLog,
  BlogCategory,
  BlogPost,
  ContactMessage,
  Customer,
  FollowUp,
  Lead,
  NotificationItem,
} from '../types/insurance';

type AdminTab =
  | 'overview'
  | 'leads'
  | 'customers'
  | 'followups'
  | 'messages'
  | 'blogs'
  | 'reports'
  | 'settings';

const SIDEBAR_ITEMS: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'leads', label: 'Leads CRM', icon: Users },
  { id: 'customers', label: 'Customers', icon: UserCheck },
  { id: 'followups', label: 'Follow-Ups', icon: CalendarClock },
  { id: 'messages', label: 'Contact Inbox', icon: Inbox },
  { id: 'blogs', label: 'Blog & SEO', icon: FileText },
  { id: 'reports', label: 'Reports & CSV', icon: BarChart3 },
  { id: 'settings', label: 'Website Settings', icon: Settings },
];

export const AdminDashboardPage: React.FC = () => {
  const { user, signOutUser, settings } = useApp();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const [leads, setLeads] = useState<Lead[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [followUps, setFollowUps] = useState<FollowUp[]>([]);
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [l, c, f, b, cat, m, n, a] = await Promise.all([
        fetchLeads(),
        fetchCustomers(),
        fetchFollowUps(),
        fetchAllBlogsAdmin(),
        fetchAllCategoriesAdmin(),
        fetchContactMessages(),
        fetchNotifications(),
        fetchActivityLogs(),
      ]);
      setLeads(l);
      setCustomers(c);
      setFollowUps(f);
      setBlogs(b);
      setCategories(cat);
      setMessages(m);
      setNotifications(n);
      setActivityLogs(a);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleMarkNotif = async (id: string) => {
    await markNotificationRead(id);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  return (
    <>
      <SeoHead
        title="Admin Dashboard"
        description="Tandon Finance & Insurance lead CRM, customer directory, follow-ups, blog management, and settings."
      />

      <div className="min-h-screen bg-[#F8FAFC] flex">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex lg:flex-col w-64 bg-[#102B46] text-slate-200 shrink-0">
          <div className="p-6 border-b border-white/10">
            <p className="font-editorial text-lg font-semibold text-white">
              {settings.businessName}
            </p>
            <p className="text-xs text-slate-400 mt-1 truncate">{user?.email}</p>
          </div>

          <nav className="flex-1 p-4 space-y-1">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#176B87] text-white'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="p-4 border-t border-white/10 space-y-2">
            <Link
              to="/"
              className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-lg text-xs text-slate-300 hover:bg-white/10"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              View Public Site
            </Link>
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-lg text-xs text-slate-300 hover:bg-white/10"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </aside>

        {/* Mobile Sidebar Drawer */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div className="w-64 bg-[#102B46] text-slate-200 flex flex-col h-full p-4">
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <span className="font-editorial font-semibold text-white">Admin Portal</span>
                <button type="button" onClick={() => setSidebarOpen(false)}>
                  <X className="w-5 h-5 text-white" />
                </button>
              </div>
              <nav className="flex-1 py-4 space-y-1">
                {SIDEBAR_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        setSidebarOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium ${
                        active ? 'bg-[#176B87] text-white' : 'text-slate-300'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </button>
                  );
                })}
              </nav>
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="flex items-center gap-2 px-3.5 py-2 text-xs text-slate-300"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
            <div className="flex-1 bg-black/40" onClick={() => setSidebarOpen(false)} />
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 min-w-0 flex flex-col">
          <header className="bg-white border-b border-slate-200 px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Open admin menu"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-lg border border-slate-200 text-[#102B46]"
              >
                <Menu className="w-5 h-5" />
              </button>
              <h1 className="text-lg font-semibold text-[#102B46]">
                {SIDEBAR_ITEMS.find((i) => i.id === activeTab)?.label}
              </h1>
            </div>

            <button
              type="button"
              onClick={() => void loadAll()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#102B46] border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </header>

          <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
            {loading && leads.length === 0 ? (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="h-24 bg-white border border-slate-200 rounded-xl" />
                ))}
              </div>
            ) : (
              <>
                {activeTab === 'overview' && (
                  <OverviewModule
                    leads={leads}
                    followUps={followUps}
                    notifications={notifications}
                    activityLogs={activityLogs}
                    onMarkNotificationRead={handleMarkNotif}
                    onNavigateTab={(tab) => setActiveTab(tab as AdminTab)}
                  />
                )}
                {activeTab === 'leads' && <LeadsModule leads={leads} onRefresh={loadAll} />}
                {activeTab === 'customers' && (
                  <CustomersModule customers={customers} leads={leads} onRefresh={loadAll} />
                )}
                {activeTab === 'followups' && (
                  <FollowUpsModule followUps={followUps} leads={leads} onRefresh={loadAll} />
                )}
                {activeTab === 'blogs' && (
                  <BlogsModule blogs={blogs} categories={categories} onRefresh={loadAll} />
                )}
                {(activeTab === 'messages' ||
                  activeTab === 'reports' ||
                  activeTab === 'settings') && (
                  <SettingsAndReportsModule
                    mode={activeTab}
                    leads={leads}
                    messages={messages}
                    onRefresh={loadAll}
                  />
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </>
  );
};
