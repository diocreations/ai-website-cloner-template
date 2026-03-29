import React from 'react';
import { motion } from 'motion/react';
import {
  Filter,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Laptop,
  Smartphone,
  ExternalLink,
  Code2,
  Sparkles,
  Image as ImageIcon,
  Database
} from 'lucide-react';
import { useApi } from '../hooks/useApi';
import api from '../lib/api';
import { formatRelativeTime, formatNumber, formatDuration } from '../lib/format';
import { GenerationHealth, ApiGeneration, PaginatedResponse } from '../types';

function Skeleton({ className }: { className?: string }) {
  return <div className={`bg-surface-container-highest/50 animate-pulse rounded-lg ${className ?? ''}`} />;
}

export default function AIGenerationsView() {
  const { data: health, loading: healthLoading } = useApi<GenerationHealth>('/admin/generations/health');
  const { data: generations, loading: genLoading, refetch } = useApi<PaginatedResponse<ApiGeneration>>('/admin/generations?limit=10');

  const handleCancel = async (id: string) => {
    try {
      await api.post(`/admin/generations/${id}/cancel`);
      refetch();
    } catch {
      // Cancel failed
    }
  };

  const tokenPercent = health ? Math.round((health.running + health.queued) / Math.max(1, health.running + health.queued + health.completed + health.failed) * 100) : 0;
  const strokeDashoffset = 502.6 - (502.6 * (tokenPercent / 100));

  return (
    <div className="space-y-12">
      {/* Hero Stats */}
      <div className="grid grid-cols-12 gap-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="col-span-12 lg:col-span-8 bg-surface-container rounded-xl p-8 border border-outline-variant/10 shadow-sm relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
            <Sparkles size={120} className="text-primary" />
          </div>
          <div className="relative z-10">
            <p className="font-manrope text-xs uppercase tracking-[0.2em] text-secondary font-bold mb-2">System Health</p>
            <h2 className="font-headline text-4xl font-extrabold mb-6">AI Generation Pulse</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="space-y-2">
                <p className="text-on-surface-variant text-sm">Active Generations</p>
                <div className="flex items-baseline gap-2">
                  {healthLoading ? <Skeleton className="w-16 h-8" /> : (
                    <>
                      <span className="text-3xl font-bold">{health?.running ?? 0}</span>
                      <span className="text-primary text-[10px] font-bold px-2 py-0.5 bg-primary/10 rounded-full">LIVE</span>
                    </>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-on-surface-variant text-sm">Success Rate</p>
                <div className="flex items-baseline gap-2">
                  {healthLoading ? <Skeleton className="w-20 h-8" /> : (
                    <>
                      <span className="text-3xl font-bold">{(health?.successRate ?? 0).toFixed(1)}%</span>
                      <span className="text-on-surface-variant text-xs">Last 24h</span>
                    </>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-on-surface-variant text-sm">Avg. Speed</p>
                <div className="flex items-baseline gap-2">
                  {healthLoading ? <Skeleton className="w-16 h-8" /> : (
                    <>
                      <span className="text-3xl font-bold">{formatDuration(health?.avgDuration ?? 0)}</span>
                      <span className="text-on-surface-variant text-xs">per request</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="col-span-12 lg:col-span-4 bg-surface-container-high rounded-xl p-8 border border-outline-variant/10 flex flex-col justify-between"
        >
          <div>
            <p className="font-manrope text-xs uppercase tracking-[0.2em] text-primary font-bold mb-6">Queue Status</p>
            <div className="relative h-48 w-48 mx-auto mb-6">
              <svg className="w-full h-full transform -rotate-90">
                <circle className="text-surface-container-highest" cx="96" cy="96" fill="transparent" r="80" stroke="currentColor" strokeWidth={12} />
                <circle
                  className="text-primary"
                  cx="96" cy="96"
                  fill="transparent"
                  r="80"
                  stroke="currentColor"
                  strokeWidth={12}
                  strokeDasharray={502.6}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-black">{health?.queued ?? 0}</span>
                <span className="text-[10px] uppercase tracking-tighter text-on-surface-variant">in queue</span>
              </div>
            </div>
          </div>
          <button className="w-full py-3 bg-gradient-to-r from-primary to-secondary text-on-primary font-bold rounded-full text-sm hover:scale-[1.02] transition-transform active:scale-95">
            Upgrade Capacity
          </button>
        </motion.div>
      </div>

      {/* Logs & Preview */}
      <div className="grid grid-cols-12 gap-8 items-start">
        {/* Prompt Logs */}
        <div className="col-span-12 xl:col-span-7 bg-surface-container rounded-xl overflow-hidden border border-outline-variant/10">
          <div className="px-8 py-6 flex items-center justify-between bg-surface-container-high/50">
            <h3 className="font-headline text-xl font-bold">Recent Generations</h3>
            <div className="flex gap-2">
              <button className="p-2 text-on-surface-variant hover:text-on-surface transition-colors"><Filter size={18} /></button>
              <button onClick={() => refetch()} className="p-2 text-on-surface-variant hover:text-on-surface transition-colors"><RefreshCw size={18} /></button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-on-surface-variant text-[10px] uppercase tracking-widest bg-surface-container-low/30">
                  <th className="px-8 py-4 font-semibold">User / Prompt</th>
                  <th className="px-4 py-4 font-semibold text-center">Status</th>
                  <th className="px-4 py-4 font-semibold text-right">Tokens</th>
                  <th className="px-8 py-4 font-semibold text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/5">
                {genLoading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <tr key={i}>
                      <td className="px-8 py-5"><Skeleton className="w-48 h-8" /></td>
                      <td className="px-4 py-5 text-center"><Skeleton className="w-24 h-5 mx-auto rounded-full" /></td>
                      <td className="px-4 py-5"><Skeleton className="w-12 h-3 ml-auto" /></td>
                      <td className="px-8 py-5"><Skeleton className="w-16 h-3 ml-auto" /></td>
                    </tr>
                  ))
                ) : (
                  generations?.data.map((gen, i) => (
                    <tr key={gen.id} className={`hover:bg-surface-container-highest/50 transition-colors group cursor-pointer ${i % 2 === 1 ? 'bg-surface-container-highest/20' : ''}`}>
                      <td className="px-8 py-5">
                        <div className="flex flex-col">
                          <span className={`text-sm font-semibold ${gen.status === 'RUNNING' ? 'text-primary' : ''}`}>{gen.user?.name ?? 'Unknown'}</span>
                          <span className="text-xs text-on-surface-variant line-clamp-1">"{gen.prompt.slice(0, 60)}..."</span>
                        </div>
                      </td>
                      <td className="px-4 py-5 text-center">
                        {gen.status === 'RUNNING' ? (
                          <button onClick={() => handleCancel(gen.id)} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-bold hover:bg-primary/20 transition-colors">
                            <Loader2 size={12} className="animate-spin" />
                            IN PROGRESS
                          </button>
                        ) : gen.status === 'COMPLETED' ? (
                          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-bold">
                            <CheckCircle2 size={12} />
                            SUCCESS
                          </div>
                        ) : gen.status === 'FAILED' ? (
                          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-error/10 text-error text-[10px] font-bold">
                            <AlertCircle size={12} />
                            FAILED
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-outline-variant/20 text-on-surface-variant text-[10px] font-bold">
                            {gen.status}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-5 text-right font-mono text-xs text-on-surface-variant">{formatNumber(gen.totalTokens)}</td>
                      <td className="px-8 py-5 text-right text-xs text-on-surface-variant">{formatRelativeTime(gen.createdAt)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Preview Panel */}
        <div className="col-span-12 xl:col-span-5 flex flex-col gap-8">
          <div className="bg-surface-container rounded-xl overflow-hidden border border-outline-variant/10">
            <div className="px-8 py-6 border-b border-outline-variant/5 flex items-center justify-between">
              <h3 className="font-headline text-xl font-bold">Live Preview</h3>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1 px-2 py-1 bg-surface-container-highest rounded-lg">
                  <Laptop size={14} className="text-primary" />
                  <Smartphone size={14} className="text-on-surface-variant" />
                </div>
                <button className="text-on-surface-variant hover:text-on-surface transition-colors"><ExternalLink size={16} /></button>
              </div>
            </div>
            <div className="aspect-video bg-surface-container-lowest relative group">
              <div className="absolute inset-4 rounded-lg overflow-hidden border border-outline-variant/20 bg-background flex flex-col shadow-2xl">
                <nav className="h-8 border-b border-outline-variant/10 px-4 flex items-center justify-between">
                  <div className="w-16 h-2 bg-surface-container-highest rounded"></div>
                  <div className="flex gap-2">
                    <div className="w-8 h-2 bg-surface-container-highest rounded"></div>
                    <div className="w-8 h-2 bg-surface-container-highest rounded"></div>
                  </div>
                </nav>
                <div className="flex-1 p-4 flex flex-col items-center justify-center text-center space-y-3">
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-secondary animate-pulse"></div>
                  <div className="w-32 h-4 bg-surface-container-highest rounded"></div>
                  <div className="w-48 h-2 bg-surface-container-low rounded"></div>
                  <div className="w-20 h-6 bg-primary rounded-full mt-2"></div>
                </div>
              </div>
              <div className="absolute bottom-4 left-4 right-4 glass-panel p-4 rounded-xl border border-white/5 opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-2 group-hover:translate-y-0">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] uppercase font-bold text-primary mb-0.5 tracking-wider">Contextual Node</p>
                    <p className="text-xs font-semibold">Hero Section #042 - Variant B</p>
                  </div>
                  <button className="bg-white/10 hover:bg-white/20 p-2 rounded-lg transition-colors">
                    <Code2 size={14} />
                  </button>
                </div>
              </div>
            </div>
            <div className="p-8 space-y-4">
              <div className="flex items-center gap-4">
                <div className="h-10 w-10 rounded-lg bg-secondary/20 flex items-center justify-center">
                  <Sparkles size={20} className="text-secondary" />
                </div>
                <div>
                  <p className="text-sm font-bold">AI Analysis Complete</p>
                  <p className="text-xs text-on-surface-variant">Layout optimized for high-conversion mobile flow.</p>
                </div>
              </div>
              <div className="pt-4 border-t border-outline-variant/5">
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-on-surface-variant">Success Rate</span>
                  <span className="text-primary font-bold">{(health?.successRate ?? 0).toFixed(0)}%</span>
                </div>
                <div className="h-1.5 w-full bg-surface-container-highest rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: `${health?.successRate ?? 0}%` }}></div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-surface-container-high p-5 rounded-xl border border-outline-variant/10">
              <div className="flex items-center justify-between mb-4">
                <ImageIcon size={18} className="text-secondary" />
                <span className="text-[10px] font-bold text-secondary uppercase tracking-wider">Processing</span>
              </div>
              <h4 className="text-sm font-bold mb-1">Asset Uplift</h4>
              <p className="text-[10px] text-on-surface-variant">Generating 4K textures for main background...</p>
            </div>
            <div className="bg-surface-container-high p-5 rounded-xl border border-outline-variant/10">
              <div className="flex items-center justify-between mb-4">
                <Database size={18} className="text-primary" />
                <span className="text-[10px] font-bold text-primary uppercase tracking-wider">Syncing</span>
              </div>
              <h4 className="text-sm font-bold mb-1">Schema Hook</h4>
              <p className="text-[10px] text-on-surface-variant">Linking generated fields to CMS database...</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
