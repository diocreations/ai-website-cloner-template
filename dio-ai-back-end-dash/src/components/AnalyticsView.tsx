import React from 'react';
import { motion } from 'motion/react';
import {
  TrendingUp,
  Users,
  Clock,
  Zap,
  ChevronDown,
  ArrowUpRight
} from 'lucide-react';
import { useApi } from '../hooks/useApi';
import { formatNumber } from '../lib/format';
import { FunnelData } from '../types';
import {
  BarChart,
  Bar,
  ResponsiveContainer,
  XAxis,
  Tooltip
} from 'recharts';

function Skeleton({ className }: { className?: string }) {
  return <div className={`bg-surface-container-highest/50 animate-pulse rounded-lg ${className ?? ''}`} />;
}

export default function AnalyticsView() {
  const { data: funnel, loading: funnelLoading } = useApi<FunnelData>('/admin/analytics/funnel');
  const { data: retention, loading: retLoading } = useApi<Array<{ month: string; cohortSize: number; retentionRates: number[] }>>('/admin/analytics/retention');
  const { data: templates, loading: tplLoading } = useApi<Array<{ keyword: string; count: number }>>('/admin/analytics/templates');
  const { data: prompts, loading: promptLoading } = useApi<Array<{ prompt: string; count: number }>>('/admin/analytics/prompts');

  const funnelSteps = funnel ? [
    { name: 'Visit', value: 100 },
    { name: 'Active', value: Math.round((funnel.activeUsers / Math.max(1, funnel.totalUsers)) * 100) },
    { name: 'Generate', value: Math.round((funnel.usersWithGenerations / Math.max(1, funnel.totalUsers)) * 100) },
    { name: 'Deploy', value: Math.round((funnel.usersWithDeployments / Math.max(1, funnel.totalUsers)) * 100) },
  ] : [];

  const retentionChartData = retention?.slice(0, 7).map((r) => ({
    name: new Date(r.month).toLocaleDateString('en-US', { month: 'short' }),
    active: r.cohortSize,
    new: Math.round(r.cohortSize * (r.retentionRates?.[1] ?? 0) / 100),
  })) ?? [];

  return (
    <div className="space-y-10">
      {/* Performance Overview */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Users', value: funnel ? formatNumber(funnel.totalUsers) : '—', icon: Users, color: 'text-primary' },
          { label: 'Conversion', value: funnel ? `${Math.round((funnel.paidUsers / Math.max(1, funnel.totalUsers)) * 100)}%` : '—', icon: TrendingUp, color: 'text-secondary' },
          { label: 'Active Users', value: funnel ? formatNumber(funnel.activeUsers) : '—', icon: Clock, color: 'text-tertiary' },
          { label: 'Paid Users', value: funnel ? formatNumber(funnel.paidUsers) : '—', icon: Zap, color: 'text-primary-dim' },
        ].map((stat) => (
          <div key={stat.label} className="bg-surface-container rounded-2xl p-6 border border-outline-variant/10">
            <div className="flex items-center gap-3 mb-4">
              <div className={`p-2 bg-surface-container-highest rounded-lg ${stat.color}`}>
                <stat.icon size={18} />
              </div>
              <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">{stat.label}</span>
            </div>
            <div className="flex items-end justify-between">
              {funnelLoading ? <Skeleton className="w-20 h-7" /> : (
                <h3 className="text-2xl font-black font-headline">{stat.value}</h3>
              )}
              <span className="text-emerald-400 text-[10px] font-bold flex items-center gap-0.5">
                <ArrowUpRight size={12} />
                +4.2%
              </span>
            </div>
          </div>
        ))}
      </section>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* User Conversion Funnel */}
        <div className="lg:col-span-7 bg-surface-container rounded-3xl p-8 border border-outline-variant/10">
          <div className="flex justify-between items-center mb-10">
            <div>
              <h2 className="text-xl font-bold font-headline">Conversion Funnel</h2>
              <p className="text-on-surface-variant text-sm">User journey from landing to deployment</p>
            </div>
            <button className="flex items-center gap-2 px-3 py-1.5 bg-surface-container-highest rounded-lg text-xs font-bold">
              This Month
              <ChevronDown size={14} />
            </button>
          </div>
          <div className="space-y-6">
            {funnelLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="w-full h-4 rounded-full" />
                </div>
              ))
            ) : (
              funnelSteps.map((step, i) => (
                <div key={step.name} className="space-y-2">
                  <div className="flex justify-between text-xs font-bold uppercase tracking-wider">
                    <span className="text-on-surface-variant">{step.name}</span>
                    <span className="text-on-surface">{step.value}%</span>
                  </div>
                  <div className="h-4 w-full bg-surface-container-low rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${step.value}%` }}
                      transition={{ duration: 1, delay: i * 0.1 }}
                      className="h-full primary-gradient rounded-full"
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Retention Chart */}
        <div className="lg:col-span-5 bg-surface-container rounded-3xl p-8 border border-outline-variant/10">
          <h2 className="text-xl font-bold font-headline mb-10">Cohort Retention</h2>
          <div className="h-[250px] w-full">
            {retLoading ? <Skeleton className="w-full h-full" /> : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={retentionChartData}>
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#adaaab', fontSize: 10 }} />
                  <Tooltip contentStyle={{ backgroundColor: '#1a191b', border: 'none', borderRadius: '8px' }} />
                  <Bar dataKey="active" stackId="a" fill="#81e9ff" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="new" stackId="a" fill="#ac89ff" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="mt-6 flex justify-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-primary"></div>
              <span className="text-xs text-on-surface-variant">Cohort Size</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-secondary"></div>
              <span className="text-xs text-on-surface-variant">Retained</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Lists */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-surface-container rounded-3xl p-8 border border-outline-variant/10">
          <h3 className="font-headline font-bold text-lg mb-6">Top Templates</h3>
          <div className="space-y-4">
            {tplLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="w-full h-14 rounded-2xl" />
              ))
            ) : (
              (templates ?? []).slice(0, 6).map((item) => (
                <div key={item.keyword} className="flex items-center justify-between p-4 bg-surface-container-low rounded-2xl border border-outline-variant/5">
                  <span className="text-sm font-bold">{item.keyword}</span>
                  <div className="flex items-center gap-4">
                    <span className="text-xs font-medium text-on-surface-variant">{formatNumber(item.count)} uses</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-surface-container rounded-3xl p-8 border border-outline-variant/10">
          <h3 className="font-headline font-bold text-lg mb-6">Most Used Prompts</h3>
          <div className="space-y-4">
            {promptLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="w-full h-16 rounded-2xl" />
              ))
            ) : (
              (prompts ?? []).slice(0, 4).map((item) => (
                <div key={item.prompt} className="p-4 bg-surface-container-low rounded-2xl border border-outline-variant/5">
                  <p className="text-xs text-on-surface-variant italic line-clamp-1">"{item.prompt}"</p>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-[10px] font-bold text-primary uppercase tracking-widest">High Intent</span>
                    <span className="text-[10px] text-neutral-600 font-bold">Used {formatNumber(item.count)} times</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
