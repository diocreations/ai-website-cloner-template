import React from 'react';
import { motion } from 'motion/react';
import {
  Users,
  CreditCard,
  BrainCircuit,
  Cpu,
  Sparkles,
  AlertTriangle,
  Rocket,
  UserPlus,
  Check
} from 'lucide-react';
import { useApi } from '../hooks/useApi';
import { formatNumber, formatCurrency, formatRelativeTime } from '../lib/format';
import { DashboardData } from '../types';
import { BarChart, Bar, ResponsiveContainer, XAxis, Tooltip, Cell } from 'recharts';

const iconMap: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  Users,
  CreditCard,
  BrainCircuit,
  Cpu,
  Sparkles,
  AlertTriangle,
  Rocket,
  UserPlus
};

function Skeleton({ className }: { className?: string }) {
  return <div className={`bg-surface-container-highest/50 animate-pulse rounded-lg ${className ?? ''}`} />;
}

export default function DashboardView() {
  const { data, loading, error } = useApi<DashboardData>('/admin/dashboard');

  const kpis = data ? [
    { label: 'Total Users', value: formatNumber(data.stats.totalUsers), change: '+12% vs LW', trend: 'up', icon: 'Users', color: 'text-primary' },
    { label: 'Monthly Revenue', value: formatCurrency(data.stats.monthlyRevenue), change: '+8.4% vs LW', trend: 'up', icon: 'CreditCard', color: 'text-secondary' },
    { label: 'AI Generations', value: formatNumber(data.stats.totalGenerations), change: `${formatNumber(Math.round(data.stats.totalGenerations / 30))} today`, trend: 'neutral', icon: 'BrainCircuit', color: 'text-tertiary' },
    { label: 'Active Projects', value: formatNumber(data.stats.totalProjects), status: 'Growing', trend: 'neutral', icon: 'Cpu', color: 'text-primary-dim' },
  ] : [];

  const chartData = data?.chartData?.map((d, i) => ({
    name: new Date(d.date).toLocaleDateString('en-US', { day: '2-digit', month: 'short' }).toUpperCase(),
    value: d.generations,
    active: i === (data.chartData.length - 2),
  })) ?? [];

  const activities = [
    ...(data?.recentGenerations?.slice(0, 3).map(g => ({
      id: g.id,
      type: 'generation',
      title: g.status === 'COMPLETED' ? 'Generation completed' : g.status === 'RUNNING' ? 'Generation in progress' : 'Generation queued',
      description: `${g.user?.name ?? 'Unknown'}: "${g.prompt.slice(0, 50)}${g.prompt.length > 50 ? '...' : ''}"`,
      time: formatRelativeTime(g.createdAt),
      icon: 'Sparkles',
      color: g.status === 'FAILED' ? 'text-error' : 'text-primary',
    })) ?? []),
    ...(data?.recentDeployments?.slice(0, 2).map(d => ({
      id: d.id,
      type: 'deployment',
      title: d.status === 'SUCCESS' ? 'Site deployed' : 'Deployment ' + d.status.toLowerCase(),
      description: `"${d.project?.name ?? 'Unknown'}" is now live`,
      time: formatRelativeTime(d.createdAt),
      icon: 'Rocket',
      color: 'text-primary-dim',
    })) ?? []),
  ];

  if (error) {
    return (
      <div className="bg-error/10 border border-error/20 rounded-xl p-4 text-sm text-error">
        Failed to load dashboard data. Please check the backend connection.
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {/* KPI Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="glass-card p-6 rounded-xl border border-outline-variant/5 shadow-2xl">
              <Skeleton className="w-10 h-10 rounded-lg mb-4" />
              <Skeleton className="w-24 h-3 mb-2" />
              <Skeleton className="w-32 h-8" />
            </div>
          ))
        ) : (
          kpis.map((kpi, i) => {
            const Icon = iconMap[kpi.icon];
            return (
              <motion.div
                key={kpi.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="glass-card p-6 rounded-xl border border-outline-variant/5 shadow-2xl relative overflow-hidden group"
              >
                <div className="absolute -right-4 -top-4 w-24 h-24 bg-primary/10 rounded-full blur-3xl group-hover:bg-primary/20 transition-all"></div>
                <div className="flex justify-between items-start mb-4">
                  <div className={`p-2 bg-primary/10 rounded-lg ${kpi.color}`}>
                    <Icon size={20} />
                  </div>
                  {kpi.change && (
                    <span className="text-emerald-400 text-xs font-bold">{kpi.change}</span>
                  )}
                  {kpi.status && (
                    <span className="text-error text-xs font-bold">{kpi.status}</span>
                  )}
                </div>
                <h3 className="text-on-surface-variant text-xs uppercase tracking-widest font-semibold font-headline">
                  {kpi.label}
                </h3>
                <div className="flex items-end gap-3 mt-1">
                  <p className="text-3xl font-bold font-headline">{kpi.value}</p>
                </div>
              </motion.div>
            );
          })
        )}
      </section>

      {/* Main Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Usage Trends */}
        <div className="lg:col-span-8 bg-surface-container rounded-3xl p-8 relative overflow-hidden border border-outline-variant/5">
          <div className="flex justify-between items-center mb-10">
            <div>
              <h2 className="text-xl font-bold font-headline">Usage Trends</h2>
              <p className="text-on-surface-variant text-sm">Last 30 days of platform activity</p>
            </div>
            <div className="flex gap-2">
              <button className="px-4 py-1.5 rounded-full bg-surface-container-highest text-xs font-medium border border-outline-variant/10 hover:bg-neutral-800 transition-colors">Daily</button>
              <button className="px-4 py-1.5 rounded-full bg-primary text-on-primary-container text-xs font-bold">Weekly</button>
            </div>
          </div>

          <div className="h-[300px] w-full relative">
            {loading ? (
              <Skeleton className="w-full h-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#adaaab', fontSize: 10, fontWeight: 'bold' }}
                    dy={10}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(129, 233, 255, 0.05)' }}
                    contentStyle={{ backgroundColor: '#1a191b', border: 'none', borderRadius: '8px', fontSize: '12px' }}
                  />
                  <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.active ? '#81e9ff' : '#262627'}
                        fillOpacity={entry.active ? 0.4 : 1}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[80%] h-32 bg-primary/5 blur-[120px] pointer-events-none"></div>
        </div>

        {/* Recent Activity */}
        <div className="lg:col-span-4 bg-surface-container rounded-3xl p-8 border border-outline-variant/5">
          <h2 className="text-xl font-bold font-headline mb-6">Recent Activity</h2>
          <div className="space-y-6">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex gap-4">
                  <Skeleton className="w-10 h-10 rounded-full shrink-0" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="w-32 h-3" />
                    <Skeleton className="w-full h-2" />
                  </div>
                </div>
              ))
            ) : (
              activities.map((activity) => {
                const Icon = iconMap[activity.icon] ?? Sparkles;
                return (
                  <div key={activity.id} className="flex gap-4">
                    <div className={`w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0 ${activity.color}`}>
                      <Icon size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{activity.title}</p>
                      <p className="text-xs text-on-surface-variant mt-0.5">{activity.description}</p>
                      <span className="text-[10px] text-neutral-600 font-bold uppercase mt-2 block">{activity.time}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
          <button className="w-full mt-8 py-3 bg-surface-container-highest rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-neutral-800 transition-colors">
            View All Logs
          </button>
        </div>
      </section>

      {/* Bottom Section */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-surface-container-high rounded-3xl p-8 border border-outline-variant/5 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="relative">
              <div className="w-16 h-16 rounded-full border-4 border-secondary/20 flex items-center justify-center">
                <BrainCircuit className="text-secondary animate-pulse" size={32} />
              </div>
              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 rounded-full border-4 border-surface-container-high flex items-center justify-center">
                <Check className="text-white" size={12} strokeWidth={3} />
              </div>
            </div>
            <div>
              <h3 className="font-headline font-bold text-lg">AI Engine: Genesis-4</h3>
              <p className="text-on-surface-variant text-sm">Latency: 240ms | Queue: 12 jobs</p>
            </div>
          </div>
          <div className="hidden sm:block px-6 py-3 bg-secondary/10 rounded-2xl border border-secondary/20">
            <span className="text-secondary font-bold text-sm">Optimal Performance</span>
          </div>
        </div>

        <div className="bg-surface-container-high rounded-3xl p-8 border border-outline-variant/5 overflow-hidden relative">
          <div className="relative z-10">
            <h3 className="font-headline font-bold text-lg mb-2">Global Infrastructure</h3>
            <div className="flex gap-4 items-center">
              <div className="flex -space-x-2">
                {['US', 'EU', 'AS'].map((region) => (
                  <div key={region} className="w-8 h-8 rounded-full bg-neutral-800 border-2 border-surface-container-high flex items-center justify-center text-[10px] font-bold">
                    {region}
                  </div>
                ))}
              </div>
              <p className="text-on-surface-variant text-sm">All regions operational.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
