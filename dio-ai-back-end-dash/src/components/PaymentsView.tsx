import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  TrendingUp,
  Users,
  ArrowUpRight,
  ArrowDownRight,
  Download,
  Filter,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useApi } from '../hooks/useApi';
import { formatCurrencyDecimal, formatNumber, formatPercent, formatRelativeTime } from '../lib/format';
import { PaymentStats, ApiTransaction, PaginatedResponse } from '../types';
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

function Skeleton({ className }: { className?: string }) {
  return <div className={`bg-surface-container-highest/50 animate-pulse rounded-lg ${className ?? ''}`} />;
}

export default function PaymentsView() {
  const [period, setPeriod] = useState<'30d' | '90d' | '1y'>('30d');
  const [page, setPage] = useState(1);

  const { data: stats, loading: statsLoading } = useApi<PaymentStats>('/admin/payments/stats');
  const { data: revenueData, loading: revLoading } = useApi<Array<{ date: string; revenue: number }>>(`/admin/payments/revenue?period=${period}`);
  const { data: txData, loading: txLoading } = useApi<PaginatedResponse<ApiTransaction>>(`/admin/payments/transactions?page=${page}&limit=20`);

  const chartData = revenueData?.map(d => ({
    name: new Date(d.date).toLocaleDateString('en-US', { month: 'short' }),
    value: d.revenue,
  })) ?? [];

  return (
    <div className="space-y-10">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-surface-container rounded-2xl p-6 border border-outline-variant/10">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-primary/10 rounded-lg text-primary">
              <TrendingUp size={20} />
            </div>
            {statsLoading ? <Skeleton className="w-16 h-4" /> : (
              <div className={`flex items-center gap-1 text-xs font-bold ${(stats?.revenueChange ?? 0) >= 0 ? 'text-emerald-400' : 'text-error'}`}>
                {(stats?.revenueChange ?? 0) >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                {formatPercent(Math.abs(stats?.revenueChange ?? 0))}
              </div>
            )}
          </div>
          <p className="text-on-surface-variant text-xs font-bold uppercase tracking-widest mb-1">Monthly Recurring Revenue</p>
          {statsLoading ? <Skeleton className="w-40 h-8" /> : (
            <h3 className="text-3xl font-black font-headline">{formatCurrencyDecimal(stats?.mrr ?? 0)}</h3>
          )}
        </div>
        <div className="bg-surface-container rounded-2xl p-6 border border-outline-variant/10">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-secondary/10 rounded-lg text-secondary">
              <Users size={20} />
            </div>
            <div className="flex items-center gap-1 text-emerald-400 text-xs font-bold">
              <ArrowUpRight size={14} />
              8.2%
            </div>
          </div>
          <p className="text-on-surface-variant text-xs font-bold uppercase tracking-widest mb-1">Active Subscriptions</p>
          {statsLoading ? <Skeleton className="w-24 h-8" /> : (
            <h3 className="text-3xl font-black font-headline">{formatNumber(stats?.activeSubscriptions ?? 0)}</h3>
          )}
        </div>
        <div className="bg-surface-container rounded-2xl p-6 border border-outline-variant/10">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-tertiary/10 rounded-lg text-tertiary">
              <ArrowDownRight size={20} />
            </div>
            <div className="flex items-center gap-1 text-error text-xs font-bold">
              <ArrowDownRight size={14} />
              {formatPercent(stats?.churnRate ?? 0)}
            </div>
          </div>
          <p className="text-on-surface-variant text-xs font-bold uppercase tracking-widest mb-1">Churn Rate</p>
          {statsLoading ? <Skeleton className="w-20 h-8" /> : (
            <h3 className="text-3xl font-black font-headline">{formatPercent(stats?.churnRate ?? 0)}</h3>
          )}
        </div>
      </div>

      {/* Revenue Chart */}
      <div className="bg-surface-container rounded-3xl p-8 border border-outline-variant/10">
        <div className="flex justify-between items-center mb-10">
          <div>
            <h2 className="text-xl font-bold font-headline">Revenue Growth</h2>
            <p className="text-on-surface-variant text-sm">Historical MRR performance across all tiers</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setPeriod('30d')} className={`px-4 py-2 rounded-xl text-xs font-bold ${period === '30d' ? 'bg-primary text-on-primary-container' : 'bg-surface-container-highest'}`}>30 Days</button>
            <button onClick={() => setPeriod('90d')} className={`px-4 py-2 rounded-xl text-xs font-bold ${period === '90d' ? 'bg-primary text-on-primary-container' : 'bg-surface-container-highest'}`}>90 Days</button>
            <button onClick={() => setPeriod('1y')} className={`px-4 py-2 rounded-xl text-xs font-bold ${period === '1y' ? 'bg-primary text-on-primary-container' : 'bg-surface-container-highest'}`}>1 Year</button>
          </div>
        </div>
        <div className="h-[350px] w-full">
          {revLoading ? <Skeleton className="w-full h-full" /> : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#81e9ff" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#81e9ff" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#262627" />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#adaaab', fontSize: 12 }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#adaaab', fontSize: 12 }}
                  tickFormatter={(value) => `$${value / 1000}k`}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1a191b', border: 'none', borderRadius: '12px', color: '#fff' }}
                  itemStyle={{ color: '#81e9ff' }}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#81e9ff"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorValue)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-surface-container rounded-3xl border border-outline-variant/10 overflow-hidden">
        <div className="px-8 py-6 flex items-center justify-between bg-surface-container-high/50">
          <h3 className="font-headline text-xl font-bold">Billing History</h3>
          <div className="flex gap-3">
            <button className="p-2.5 bg-surface-container-highest rounded-xl text-on-surface-variant hover:text-on-surface transition-colors">
              <Filter size={18} />
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-surface-container-highest rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-neutral-800 transition-colors">
              <Download size={16} />
              Export CSV
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-on-surface-variant text-[10px] uppercase tracking-widest bg-surface-container-low/30">
                <th className="px-8 py-4 font-semibold">Curator</th>
                <th className="px-4 py-4 font-semibold">Description</th>
                <th className="px-4 py-4 font-semibold">Date</th>
                <th className="px-4 py-4 font-semibold">Amount</th>
                <th className="px-4 py-4 font-semibold">Status</th>
                <th className="px-8 py-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/5">
              {txLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i}>
                    <td className="px-8 py-5"><Skeleton className="w-32 h-8" /></td>
                    <td className="px-4 py-5"><Skeleton className="w-24 h-3" /></td>
                    <td className="px-4 py-5"><Skeleton className="w-20 h-3" /></td>
                    <td className="px-4 py-5"><Skeleton className="w-16 h-4" /></td>
                    <td className="px-4 py-5"><Skeleton className="w-20 h-5 rounded-full" /></td>
                    <td className="px-8 py-5"><Skeleton className="w-6 h-4 ml-auto" /></td>
                  </tr>
                ))
              ) : (
                txData?.data.map((tx) => (
                  <tr key={tx.id} className="hover:bg-surface-container-highest/30 transition-colors">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-bold">
                          {tx.user?.name?.charAt(0) ?? '?'}
                        </div>
                        <div>
                          <div className="text-sm font-bold">{tx.user?.name ?? 'Unknown'}</div>
                          <div className="text-[10px] text-on-surface-variant">{tx.user?.email ?? ''}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-5">
                      <span className="text-xs font-medium">{tx.plan ?? 'Payment'}</span>
                    </td>
                    <td className="px-4 py-5">
                      <span className="text-xs text-on-surface-variant">{new Date(tx.createdAt).toLocaleDateString()}</span>
                    </td>
                    <td className="px-4 py-5">
                      <span className="text-sm font-bold">${parseFloat(tx.amount).toFixed(2)}</span>
                    </td>
                    <td className="px-4 py-5">
                      <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        tx.status === 'SUCCESSFUL' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-error/10 text-error'
                      }`}>
                        <div className={`w-1 h-1 rounded-full ${tx.status === 'SUCCESSFUL' ? 'bg-emerald-400' : 'bg-error'}`}></div>
                        {tx.status}
                      </div>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <button className="text-on-surface-variant hover:text-on-surface p-1">
                        <MoreHorizontal size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {txData && txData.totalPages > 1 && (
          <div className="px-8 py-4 bg-surface-container-low/30 flex items-center justify-between border-t border-outline-variant/5">
            <span className="text-xs text-on-surface-variant">Page {page} of {txData.totalPages}</span>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1} className="w-8 h-8 rounded-lg border border-outline-variant/20 flex items-center justify-center disabled:opacity-30"><ChevronLeft size={14} /></button>
              <button onClick={() => setPage(p => Math.min(txData.totalPages, p + 1))} disabled={page >= txData.totalPages} className="w-8 h-8 rounded-lg border border-outline-variant/20 flex items-center justify-center disabled:opacity-30"><ChevronRight size={14} /></button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
