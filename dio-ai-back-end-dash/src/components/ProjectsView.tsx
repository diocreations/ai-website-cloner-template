import React from 'react';
import { motion } from 'motion/react';
import {
  MoreVertical,
  Rocket,
  Trash2,
  Plus,
  Sparkles
} from 'lucide-react';
import { useApi } from '../hooks/useApi';
import api from '../lib/api';
import { formatRelativeTime } from '../lib/format';
import { ApiProject, PaginatedResponse } from '../types';

function Skeleton({ className }: { className?: string }) {
  return <div className={`bg-surface-container-highest/50 animate-pulse rounded-lg ${className ?? ''}`} />;
}

export default function ProjectsView() {
  const { data, loading, error, refetch } = useApi<PaginatedResponse<ApiProject>>('/admin/projects?limit=20');

  const handleDeploy = async (id: string) => {
    try {
      await api.post(`/admin/projects/${id}/deploy`);
      refetch();
    } catch {
      // Deploy failed
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this project? This cannot be undone.')) return;
    try {
      await api.delete(`/admin/projects/${id}`);
      refetch();
    } catch {
      // Delete failed
    }
  };

  const projects = data?.data ?? [];

  return (
    <div className="space-y-12">
      {/* Header */}
      <section className="flex items-end justify-between">
        <div>
          <h2 className="text-4xl font-headline font-extrabold tracking-tight mb-2">Project Repository</h2>
          <p className="text-on-surface-variant max-w-lg">Manage your AI-crafted digital experiences. Each project is powered by Architect's neural layout engine.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-surface-container-low rounded-xl border border-outline-variant/10">
          <span className="w-2 h-2 rounded-full bg-primary shadow-[0_0_8px_#81e9ff]"></span>
          <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-widest">{data?.total ?? 0} Total</span>
        </div>
      </section>

      {error && (
        <div className="bg-error/10 border border-error/20 rounded-xl p-4 text-sm text-error">
          Failed to load projects. Check backend connection.
        </div>
      )}

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-surface-container rounded-[2rem] overflow-hidden">
              <Skeleton className="aspect-[16/10] rounded-none" />
              <div className="p-8 space-y-4">
                <Skeleton className="w-40 h-5" />
                <Skeleton className="w-24 h-3" />
                <Skeleton className="w-full h-10 rounded-full" />
              </div>
            </div>
          ))
        ) : (
          projects.map((project, i) => {
            const statusMap: Record<string, string> = { LIVE: 'Live', DRAFT: 'Draft', GENERATING: 'Generating' };
            const displayStatus = statusMap[project.status] ?? project.status;
            const isGenerating = project.status === 'GENERATING';

            return (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
                className="group relative bg-surface-container rounded-[2rem] overflow-hidden transition-all duration-500 hover:translate-y-[-4px] hover:shadow-[0_20px_50px_rgba(0,0,0,0.3)]"
              >
                <div className="aspect-[16/10] overflow-hidden bg-neutral-900 relative">
                  {isGenerating ? (
                    <div className="w-full h-full bg-surface-container-low flex items-center justify-center relative">
                      <div className="absolute inset-0 opacity-20">
                        <div className="w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary/30 via-transparent to-transparent"></div>
                      </div>
                      <div className="relative">
                        <div className="w-16 h-16 rounded-full border-2 border-secondary/30 animate-ping absolute"></div>
                        <div className="w-16 h-16 rounded-full bg-secondary/10 flex items-center justify-center backdrop-blur-md border border-secondary/50">
                          <Sparkles size={32} className="text-secondary" />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="w-full h-full bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center">
                        <span className="text-4xl font-headline font-bold text-primary/20">{project.name.charAt(0)}</span>
                      </div>
                      <div className="absolute inset-0 bg-gradient-to-t from-surface-container via-transparent to-transparent"></div>
                      <div className="absolute top-4 right-4 px-3 py-1 bg-neutral-900/80 backdrop-blur-md rounded-full border border-white/5">
                        <span className={`text-[10px] font-bold uppercase tracking-widest ${project.status === 'LIVE' ? 'text-primary' : 'text-secondary'}`}>
                          {displayStatus}
                        </span>
                      </div>
                    </>
                  )}
                </div>
                <div className="p-8">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-headline font-bold mb-1">{project.name}</h3>
                      <p className={`text-xs font-medium ${isGenerating ? 'text-secondary uppercase tracking-widest animate-pulse' : 'text-on-surface-variant'}`}>
                        {isGenerating ? 'Generating Assets...' : `Updated ${formatRelativeTime(project.updatedAt)}`}
                      </p>
                    </div>
                    {!isGenerating && (
                      <div className="p-2 bg-surface-container-high rounded-xl cursor-pointer hover:bg-primary/10 transition-colors">
                        <MoreVertical size={18} className="text-on-surface-variant group-hover:text-primary transition-colors" />
                      </div>
                    )}
                  </div>

                  {isGenerating ? (
                    <div className="w-full bg-neutral-900 h-1.5 rounded-full mt-4 overflow-hidden">
                      <div className="h-full primary-gradient w-[65%] rounded-full"></div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3 pt-4 border-t border-outline-variant/10">
                      <button className="flex-1 primary-gradient py-2.5 rounded-full text-xs font-bold uppercase tracking-wider text-on-primary-fixed shadow-lg shadow-primary/10 active:scale-95 transition-all">
                        Edit Site
                      </button>
                      <button
                        onClick={() => handleDeploy(project.id)}
                        className="p-2.5 bg-surface-container-highest rounded-full text-on-surface-variant hover:text-on-surface border border-outline-variant/15 transition-all"
                      >
                        <Rocket size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(project.id)}
                        className="p-2.5 bg-surface-container-highest rounded-full text-on-surface-variant hover:text-error border border-outline-variant/15 transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })
        )}

        {/* Add Card */}
        <div className="group relative border-2 border-dashed border-outline-variant/20 rounded-[2rem] flex flex-col items-center justify-center p-8 transition-all hover:border-primary/40 hover:bg-surface-container-low/30 cursor-pointer min-h-[400px]">
          <div className="w-16 h-16 rounded-full bg-surface-container-highest flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500">
            <Plus size={32} className="text-primary" />
          </div>
          <h3 className="text-lg font-headline font-bold mb-2">Initialize New Canvas</h3>
          <p className="text-sm text-on-surface-variant text-center max-w-[180px]">Prompt the AI to generate a brand-new architecture.</p>
        </div>
      </div>
    </div>
  );
}
