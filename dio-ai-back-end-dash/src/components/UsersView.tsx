import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  X,
  CheckCircle2
} from 'lucide-react';
import { useApi } from '../hooks/useApi';
import api from '../lib/api';
import { formatRelativeTime, formatNumber } from '../lib/format';
import { ApiUser, PaginatedResponse } from '../types';

function Skeleton({ className }: { className?: string }) {
  return <div className={`bg-surface-container-highest/50 animate-pulse rounded-lg ${className ?? ''}`} />;
}

function planLabel(plan: string): string {
  switch (plan) {
    case 'ENTERPRISE': return 'Enterprise';
    case 'PRO': return 'Pro Tier';
    case 'FREE': return 'Free Tier';
    default: return plan;
  }
}

export default function UsersView() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [planFilter, setPlanFilter] = useState<string>('');
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  const query = new URLSearchParams({ page: String(page), limit: '20' });
  if (statusFilter) query.set('status', statusFilter);
  if (planFilter) query.set('plan', planFilter);

  const { data, loading, error, refetch } = useApi<PaginatedResponse<ApiUser>>(`/admin/users?${query}`);
  const { data: selectedUser } = useApi<ApiUser>(`/admin/users/${selectedUserId}`, { enabled: !!selectedUserId });

  const handleSuspend = async (userId: string) => {
    if (!confirm('Suspend this user?')) return;
    try {
      await api.post(`/admin/users/${userId}/suspend`, { reason: 'Admin action' });
      refetch();
      setSelectedUserId(null);
    } catch {
      // Suspend failed
    }
  };

  return (
    <div className="space-y-8 relative">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-extrabold font-headline tracking-tight mb-2">User Registry</h1>
          <p className="text-on-surface-variant max-w-lg">Manage platform access, subscription tiers, and monitor individual creative output across the network.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-surface-container rounded-xl p-1 flex">
            {[
              { label: 'All Users', value: '' },
              { label: 'Active', value: 'ACTIVE' },
              { label: 'Inactive', value: 'SUSPENDED' },
            ].map((opt) => (
              <button
                key={opt.value}
                onClick={() => { setStatusFilter(opt.value); setPage(1); }}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${statusFilter === opt.value ? 'bg-surface-container-highest text-primary' : 'text-on-surface-variant hover:text-on-surface'}`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div className="relative">
            <select
              value={planFilter}
              onChange={(e) => { setPlanFilter(e.target.value); setPage(1); }}
              className="bg-surface-container border-none rounded-xl py-2.5 pl-4 pr-10 text-sm font-medium focus:ring-1 focus:ring-primary/40 appearance-none cursor-pointer"
            >
              <option value="">All Plans</option>
              <option value="ENTERPRISE">Enterprise</option>
              <option value="PRO">Pro Tier</option>
              <option value="FREE">Free Tier</option>
            </select>
            <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant" />
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-error/10 border border-error/20 rounded-xl p-4 text-sm text-error">
          Failed to load users. Check backend connection.
        </div>
      )}

      {/* Table */}
      <div className="bg-surface-container rounded-3xl overflow-hidden border border-outline-variant/10 shadow-2xl">
        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low/50">
                <th className="px-8 py-5 text-[10px] uppercase tracking-[0.2em] font-bold text-on-surface-variant">User Profile</th>
                <th className="px-8 py-5 text-[10px] uppercase tracking-[0.2em] font-bold text-on-surface-variant">Plan Status</th>
                <th className="px-8 py-5 text-[10px] uppercase tracking-[0.2em] font-bold text-on-surface-variant text-center">Projects</th>
                <th className="px-8 py-5 text-[10px] uppercase tracking-[0.2em] font-bold text-on-surface-variant">Status</th>
                <th className="px-8 py-5 text-[10px] uppercase tracking-[0.2em] font-bold text-on-surface-variant text-right">Activity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/5">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td className="px-8 py-5"><div className="flex items-center gap-4"><Skeleton className="w-10 h-10 rounded-xl" /><div className="space-y-2"><Skeleton className="w-28 h-3" /><Skeleton className="w-36 h-2" /></div></div></td>
                    <td className="px-8 py-5"><Skeleton className="w-20 h-5 rounded-full" /></td>
                    <td className="px-8 py-5 text-center"><Skeleton className="w-8 h-5 mx-auto" /></td>
                    <td className="px-8 py-5"><Skeleton className="w-14 h-3" /></td>
                    <td className="px-8 py-5"><Skeleton className="w-16 h-3 ml-auto" /></td>
                  </tr>
                ))
              ) : (
                data?.data.map((user) => (
                  <tr
                    key={user.id}
                    onClick={() => setSelectedUserId(user.id)}
                    className="group hover:bg-surface-container-high/60 transition-all cursor-pointer"
                  >
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center border border-primary/10 text-primary font-bold text-sm">
                          {user.name.charAt(0)}
                        </div>
                        <div>
                          <div className="font-bold text-on-surface">{user.name}</div>
                          <div className="text-xs text-on-surface-variant">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                        user.plan === 'ENTERPRISE' ? 'bg-primary/10 text-primary border-primary/20' :
                        user.plan === 'PRO' ? 'bg-secondary/10 text-secondary border-secondary/20' :
                        'bg-outline-variant/20 text-on-surface-variant border-outline-variant/20'
                      }`}>
                        {planLabel(user.plan)}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-center">
                      <span className="font-headline font-bold text-lg">{user._count?.projects ?? 0}</span>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-2">
                        <div className={`w-1.5 h-1.5 rounded-full ${user.status === 'ACTIVE' ? 'bg-primary shadow-[0_0_8px_rgba(129,233,255,0.8)]' : 'bg-outline-variant'}`}></div>
                        <span className={`text-xs font-medium ${user.status === 'ACTIVE' ? 'text-primary' : 'text-on-surface-variant'}`}>{user.status === 'ACTIVE' ? 'Active' : 'Suspended'}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <span className="text-xs text-on-surface-variant font-medium">{formatRelativeTime(user.lastActivity)}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-8 py-6 bg-surface-container-low/30 flex items-center justify-between border-t border-outline-variant/5">
          <span className="text-xs font-medium text-on-surface-variant">
            Showing <span className="text-on-surface">{data ? (page - 1) * 20 + 1 : 0}-{data ? Math.min(page * 20, data.total) : 0}</span> of <span className="text-on-surface">{formatNumber(data?.total ?? 0)}</span> curators
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="w-9 h-9 rounded-lg border border-outline-variant/20 flex items-center justify-center hover:bg-surface-container-highest transition-all group disabled:opacity-30"
            >
              <ChevronLeft size={16} className="group-hover:text-primary" />
            </button>
            <div className="flex gap-1">
              {Array.from({ length: Math.min(3, data?.totalPages ?? 1) }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i + 1)}
                  className={`w-9 h-9 rounded-lg text-xs font-bold ${page === i + 1 ? 'bg-primary/10 border border-primary/20 text-primary' : 'border border-transparent text-on-surface-variant hover:border-outline-variant/20 font-medium'}`}
                >
                  {i + 1}
                </button>
              ))}
              {(data?.totalPages ?? 0) > 3 && (
                <span className="w-9 h-9 flex items-center justify-center text-on-surface-variant">...</span>
              )}
            </div>
            <button
              onClick={() => setPage(p => Math.min(data?.totalPages ?? 1, p + 1))}
              disabled={page >= (data?.totalPages ?? 1)}
              className="w-9 h-9 rounded-lg border border-outline-variant/20 flex items-center justify-center hover:bg-surface-container-highest transition-all group disabled:opacity-30"
            >
              <ChevronRight size={16} className="group-hover:text-primary" />
            </button>
          </div>
        </div>
      </div>

      {/* User Drawer */}
      <AnimatePresence>
        {selectedUserId && selectedUser && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedUserId(null)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[55]"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-screen w-[480px] z-[60] glass-panel border-l border-outline-variant/10 shadow-2xl flex flex-col"
            >
              <div className="p-8 flex items-center justify-between">
                <h2 className="font-headline text-xl font-bold">Curator Profile</h2>
                <button
                  onClick={() => setSelectedUserId(null)}
                  className="w-10 h-10 rounded-full hover:bg-surface-container-highest transition-colors flex items-center justify-center"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto no-scrollbar px-8 pb-12 space-y-10">
                <div className="flex flex-col items-center text-center">
                  <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-primary to-secondary p-0.5 mb-4">
                    <div className="w-full h-full rounded-[22px] bg-background flex items-center justify-center text-3xl font-bold text-primary">
                      {selectedUser.name.charAt(0)}
                    </div>
                  </div>
                  <h3 className="text-2xl font-bold font-headline">{selectedUser.name}</h3>
                  <p className="text-primary font-medium text-sm">{planLabel(selectedUser.plan)} • Since {new Date(selectedUser.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-surface-container-low p-5 rounded-2xl border border-outline-variant/10">
                    <span className="text-[10px] uppercase tracking-widest font-bold text-on-surface-variant block mb-2">Projects</span>
                    <div className="text-2xl font-black font-headline">{selectedUser._count?.projects ?? 0}</div>
                  </div>
                  <div className="bg-surface-container-low p-5 rounded-2xl border border-outline-variant/10">
                    <span className="text-[10px] uppercase tracking-widest font-bold text-on-surface-variant block mb-2">Generations</span>
                    <div className="text-2xl font-black font-headline">{selectedUser._count?.generations ?? 0}</div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-primary/5 to-secondary/5 p-6 rounded-3xl border border-primary/10">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <h4 className="font-bold text-lg mb-1">{planLabel(selectedUser.plan)} Plan</h4>
                      <p className="text-xs text-on-surface-variant">{selectedUser.email}</p>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-1 rounded ${selectedUser.status === 'ACTIVE' ? 'bg-primary text-on-primary' : 'bg-error/20 text-error'}`}>
                      {selectedUser.status}
                    </span>
                  </div>
                  <ul className="space-y-3">
                    <li className="flex items-center gap-3 text-sm">
                      <CheckCircle2 size={18} className="text-primary" fill="currentColor" fillOpacity={0.2} />
                      Unlimited AI Components
                    </li>
                    <li className="flex items-center gap-3 text-sm">
                      <CheckCircle2 size={18} className="text-primary" fill="currentColor" fillOpacity={0.2} />
                      White-label Deployment
                    </li>
                    <li className="flex items-center gap-3 text-sm">
                      <CheckCircle2 size={18} className="text-primary" fill="currentColor" fillOpacity={0.2} />
                      Custom AI Model Training
                    </li>
                  </ul>
                </div>

                <div className="pt-6 border-t border-outline-variant/10 flex gap-4">
                  <button
                    onClick={() => handleSuspend(selectedUser.id)}
                    className="flex-1 bg-surface-container-highest py-3 rounded-xl font-bold text-sm hover:bg-surface-bright transition-colors"
                  >
                    Suspend Account
                  </button>
                  <button className="flex-1 bg-gradient-to-r from-primary to-secondary text-on-primary-container py-3 rounded-xl font-bold text-sm shadow-lg shadow-primary/20">
                    Edit Access
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
