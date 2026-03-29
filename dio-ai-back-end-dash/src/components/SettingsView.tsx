import React, { useState, useEffect } from 'react';
import {
  Key,
  Palette,
  Globe,
  Cpu,
  Save,
  Plus,
  Eye,
  Loader2,
  X
} from 'lucide-react';
import { useApi } from '../hooks/useApi';
import api from '../lib/api';
import { SettingsData, ApiKey } from '../types';
import { formatRelativeTime } from '../lib/format';

function Skeleton({ className }: { className?: string }) {
  return <div className={`bg-surface-container-highest/50 animate-pulse rounded-lg ${className ?? ''}`} />;
}

export default function SettingsView() {
  const { data: settings, loading: settingsLoading, refetch: refetchSettings } = useApi<SettingsData>('/admin/settings');
  const { data: apiKeys, loading: keysLoading, refetch: refetchKeys } = useApi<ApiKey[]>('/admin/api-keys');

  const [saving, setSaving] = useState(false);
  const [showAddKey, setShowAddKey] = useState(false);
  const [newKey, setNewKey] = useState({ provider: '', label: '', apiKey: '' });
  const [addingKey, setAddingKey] = useState(false);

  // Local settings state
  const [localSettings, setLocalSettings] = useState<Record<string, unknown>>({});

  useEffect(() => {
    if (settings?.data) {
      setLocalSettings(settings.data);
    }
  }, [settings]);

  const generation = (localSettings.generation ?? {}) as Record<string, unknown>;
  const deployment = (localSettings.deployment ?? {}) as Record<string, unknown>;
  const branding = (localSettings.branding ?? {}) as Record<string, unknown>;

  const toggleSetting = (section: string, key: string) => {
    setLocalSettings(prev => {
      const sectionData = (prev[section] ?? {}) as Record<string, unknown>;
      return { ...prev, [section]: { ...sectionData, [key]: !sectionData[key] } };
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/admin/settings', { data: localSettings });
      await refetchSettings();
    } catch {
      // Settings save failed
    } finally {
      setSaving(false);
    }
  };

  const handleAddKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddingKey(true);
    try {
      await api.post('/admin/api-keys', newKey);
      setNewKey({ provider: '', label: '', apiKey: '' });
      setShowAddKey(false);
      refetchKeys();
    } catch {
      // Key add failed
    } finally {
      setAddingKey(false);
    }
  };

  const handleRevokeKey = async (id: string) => {
    if (!confirm('Revoke this API key?')) return;
    try {
      await api.delete(`/admin/api-keys/${id}`);
      refetchKeys();
    } catch {
      // Key revoke failed
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12">
      <header>
        <h1 className="text-4xl font-extrabold font-headline tracking-tight mb-2">System Configuration</h1>
        <p className="text-on-surface-variant">Fine-tune the Architect AI engine, manage security protocols, and customize the platform identity.</p>
      </header>

      {/* API Keys */}
      <section className="bg-surface-container rounded-3xl p-8 border border-outline-variant/10">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
            <Key size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold font-headline">Neural API Keys</h2>
            <p className="text-xs text-on-surface-variant">Manage credentials for external integration and engine access.</p>
          </div>
        </div>

        <div className="space-y-4">
          {keysLoading ? (
            Array.from({ length: 2 }).map((_, i) => (
              <Skeleton key={i} className="w-full h-16 rounded-2xl" />
            ))
          ) : (
            (apiKeys ?? []).map((key) => (
              <div key={key.id} className={`bg-surface-container-low p-4 rounded-2xl border border-outline-variant/10 flex items-center justify-between ${key.status === 'REVOKED' ? 'opacity-60' : ''}`}>
                <div className="flex-1">
                  <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mb-1">{key.provider} — {key.label}</p>
                  <div className="flex items-center gap-2">
                    <code className="text-sm font-mono text-primary">{key.lastFour}</code>
                    <span className="text-[10px] text-on-surface-variant">Health: {key.healthScore}%</span>
                    {key.lastUsed && <span className="text-[10px] text-on-surface-variant">Last used: {formatRelativeTime(key.lastUsed)}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${key.status === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-outline-variant/20 text-on-surface-variant'}`}>
                    {key.status}
                  </span>
                  {key.status === 'ACTIVE' && (
                    <button onClick={() => handleRevokeKey(key.id)} className="text-xs font-bold text-error hover:underline ml-4">Revoke</button>
                  )}
                </div>
              </div>
            ))
          )}

          {showAddKey ? (
            <form onSubmit={handleAddKey} className="bg-surface-container-low p-6 rounded-2xl border border-primary/20 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold">Add New API Key</h4>
                <button type="button" onClick={() => setShowAddKey(false)} className="p-1 hover:bg-surface-container-highest rounded-lg">
                  <X size={16} />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant block mb-1">Provider</label>
                  <select
                    required
                    value={newKey.provider}
                    onChange={(e) => setNewKey(prev => ({ ...prev, provider: e.target.value }))}
                    className="w-full bg-surface-container-highest/50 border border-outline-variant/10 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  >
                    <option value="">Select...</option>
                    <option value="openai">OpenAI</option>
                    <option value="anthropic">Anthropic</option>
                    <option value="google">Google</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant block mb-1">Label</label>
                  <input
                    required
                    type="text"
                    value={newKey.label}
                    onChange={(e) => setNewKey(prev => ({ ...prev, label: e.target.value }))}
                    placeholder="e.g. Production Key 1"
                    className="w-full bg-surface-container-highest/50 border border-outline-variant/10 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant block mb-1">API Key</label>
                <input
                  required
                  type="password"
                  value={newKey.apiKey}
                  onChange={(e) => setNewKey(prev => ({ ...prev, apiKey: e.target.value }))}
                  placeholder="sk-..."
                  className="w-full bg-surface-container-highest/50 border border-outline-variant/10 rounded-xl py-2.5 px-4 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
              <button
                type="submit"
                disabled={addingKey}
                className="w-full primary-gradient py-3 rounded-xl font-bold text-sm text-on-primary-fixed disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {addingKey ? <><Loader2 size={16} className="animate-spin" /> Encrypting...</> : 'Add Key'}
              </button>
            </form>
          ) : (
            <button
              onClick={() => setShowAddKey(true)}
              className="w-full py-4 border-2 border-dashed border-outline-variant/20 rounded-2xl flex items-center justify-center gap-2 text-sm font-bold text-on-surface-variant hover:border-primary/40 hover:text-primary transition-all"
            >
              <Plus size={18} />
              Generate New API Credential
            </button>
          )}
        </div>
      </section>

      {/* Capabilities */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-surface-container rounded-3xl p-8 border border-outline-variant/10">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-secondary/10 flex items-center justify-center text-secondary">
              <Cpu size={24} />
            </div>
            <h2 className="text-xl font-bold font-headline">Engine Capabilities</h2>
          </div>
          <div className="space-y-6">
            {settingsLoading ? (
              Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="w-full h-12" />)
            ) : (
              [
                { label: 'Multi-modal Generation', desc: 'Allow AI to process images and text simultaneously.', section: 'generation', key: 'multiModal', active: !!(generation as Record<string, unknown>).multiModal },
                { label: 'Neural Code Export', desc: 'Enable direct React/Tailwind code generation.', section: 'generation', key: 'codeExport', active: (generation as Record<string, unknown>).codeExport !== false },
                { label: 'Auto-Deployment', desc: 'Automatically push finalized sites to edge network.', section: 'deployment', key: 'autoDeploy', active: !!(deployment as Record<string, unknown>).autoDeploy },
              ].map((cap) => (
                <div key={cap.label} className="flex items-center justify-between">
                  <div className="max-w-[200px]">
                    <p className="text-sm font-bold">{cap.label}</p>
                    <p className="text-[10px] text-on-surface-variant">{cap.desc}</p>
                  </div>
                  <button
                    onClick={() => toggleSetting(cap.section, cap.key)}
                    className={`w-10 h-5 rounded-full relative transition-colors ${cap.active ? 'bg-primary' : 'bg-surface-container-highest'}`}
                  >
                    <div className={`absolute top-1 w-3 h-3 rounded-full bg-white transition-all ${cap.active ? 'left-6' : 'left-1'}`}></div>
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-surface-container rounded-3xl p-8 border border-outline-variant/10">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-tertiary/10 flex items-center justify-center text-tertiary">
              <Palette size={24} />
            </div>
            <h2 className="text-xl font-bold font-headline">Brand Identity</h2>
          </div>
          <div className="space-y-6">
            <div>
              <p className="text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-3">Platform Logo</p>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-surface-container-low border border-outline-variant/10 flex items-center justify-center">
                  <Globe size={32} className="text-primary" />
                </div>
                <button className="px-4 py-2 bg-surface-container-highest rounded-lg text-xs font-bold">Change Logo</button>
              </div>
            </div>
            <div>
              <p className="text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-3">Enforce Badge</p>
              <div className="flex items-center justify-between">
                <p className="text-sm">Show "Made by Dio" badge on generated sites</p>
                <button
                  onClick={() => toggleSetting('branding', 'enforceBadge')}
                  className={`w-10 h-5 rounded-full relative transition-colors ${(branding as Record<string, unknown>).enforceBadge !== false ? 'bg-primary' : 'bg-surface-container-highest'}`}
                >
                  <div className={`absolute top-1 w-3 h-3 rounded-full bg-white transition-all ${(branding as Record<string, unknown>).enforceBadge !== false ? 'left-6' : 'left-1'}`}></div>
                </button>
              </div>
            </div>
            <div>
              <p className="text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-3">Theme Accents</p>
              <div className="flex gap-3">
                {['#81e9ff', '#ac89ff', '#fea4ff', '#ff716c'].map((color) => (
                  <div
                    key={color}
                    className="w-8 h-8 rounded-full border-2 border-surface-container-highest cursor-pointer hover:scale-110 transition-transform"
                    style={{ backgroundColor: color }}
                  ></div>
                ))}
                <div className="w-8 h-8 rounded-full border-2 border-dashed border-outline-variant/40 flex items-center justify-center cursor-pointer">
                  <Plus size={14} className="text-on-surface-variant" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer Actions */}
      <div className="flex items-center justify-between pt-8 border-t border-outline-variant/10">
        <button onClick={() => setLocalSettings(settings?.data ?? {})} className="text-sm font-bold text-on-surface-variant hover:text-on-surface transition-colors">
          Reset to Default
        </button>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-primary to-secondary text-on-primary-container rounded-2xl font-bold shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all active:scale-95 disabled:opacity-50"
        >
          {saving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />}
          {saving ? 'Saving...' : 'Save Configuration'}
        </button>
      </div>
    </div>
  );
}
