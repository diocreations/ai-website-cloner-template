import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  Bell,
  Menu,
  X,
  ChevronRight,
  LogOut,
  Command
} from 'lucide-react';
import { cn } from './lib/utils';
import { NAV_ITEMS } from './constants';
import { View } from './types';
import { AuthProvider, useAuth } from './context/AuthContext';

// Views
import LoginPage from './components/LoginPage';
import DashboardView from './components/DashboardView';
import UsersView from './components/UsersView';
import AIGenerationsView from './components/AIGenerationsView';
import ProjectsView from './components/ProjectsView';
import PaymentsView from './components/PaymentsView';
import AnalyticsView from './components/AnalyticsView';
import SettingsView from './components/SettingsView';

function AdminShell() {
  const { user, logout, isAuthenticated, loading } = useAuth();
  const [activeView, setActiveView] = useState<View>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-12 h-12 rounded-2xl primary-gradient animate-pulse flex items-center justify-center">
          <Command size={28} className="text-on-primary-fixed" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  const renderView = () => {
    switch (activeView) {
      case 'dashboard': return <DashboardView />;
      case 'users': return <UsersView />;
      case 'ai-generations': return <AIGenerationsView />;
      case 'projects': return <ProjectsView />;
      case 'payments': return <PaymentsView />;
      case 'analytics': return <AnalyticsView />;
      case 'settings': return <SettingsView />;
      default: return (
        <div className="flex flex-col items-center justify-center h-[60vh] text-center">
          <div className="w-20 h-20 rounded-3xl bg-surface-container-highest flex items-center justify-center mb-6">
            <Command size={40} className="text-primary/40" />
          </div>
          <h2 className="text-2xl font-bold font-headline mb-2">View Under Construction</h2>
          <p className="text-on-surface-variant max-w-xs">The {activeView} module is currently being optimized by the Architect AI engine.</p>
        </div>
      );
    }
  };

  return (
    <div className="min-h-screen bg-background text-on-surface flex overflow-hidden">
      {/* Sidebar - Desktop */}
      <aside
        className={cn(
          "hidden lg:flex flex-col bg-surface-container-low border-r border-outline-variant/10 transition-all duration-500 ease-in-out z-50",
          isSidebarOpen ? "w-72" : "w-20"
        )}
      >
        <div className="h-20 flex items-center px-6 border-b border-outline-variant/5">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 rounded-xl primary-gradient flex items-center justify-center shrink-0 shadow-lg shadow-primary/20">
              <Command size={24} className="text-on-primary-fixed" />
            </div>
            <span className={cn("font-headline font-black text-xl tracking-tighter transition-opacity duration-300", isSidebarOpen ? "opacity-100" : "opacity-0")}>
              ARCHITECT
            </span>
          </div>
        </div>

        <nav className="flex-1 py-8 px-4 space-y-2 overflow-y-auto no-scrollbar">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id)}
              className={cn(
                "w-full flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all duration-300 group relative text-left",
                activeView === item.id
                  ? "bg-primary/10 text-primary"
                  : "text-on-surface-variant hover:bg-surface-container-highest hover:text-on-surface"
              )}
            >
              <item.icon size={22} className={cn("shrink-0 transition-transform duration-300", activeView === item.id ? "scale-110" : "group-hover:scale-110")} />
              <span className={cn("font-bold text-sm whitespace-nowrap transition-all duration-300", isSidebarOpen ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-4 pointer-events-none")}>
                {item.label}
              </span>
              {activeView === item.id && (
                <motion.div
                  layoutId="active-pill"
                  className="absolute left-0 w-1 h-6 bg-primary rounded-r-full"
                />
              )}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-outline-variant/5">
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="w-full flex items-center gap-4 px-4 py-3 rounded-xl text-on-surface-variant hover:bg-surface-container-highest transition-all"
          >
            <div className={cn("transition-transform duration-500", !isSidebarOpen && "rotate-180")}>
              <ChevronRight size={20} />
            </div>
            <span className={cn("text-xs font-bold uppercase tracking-widest transition-opacity", isSidebarOpen ? "opacity-100" : "opacity-0")}>
              Collapse
            </span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        {/* Top Bar */}
        <header className="h-20 glass-panel border-b border-outline-variant/10 px-8 flex items-center justify-between shrink-0 z-40">
          <div className="flex items-center gap-8 flex-1">
            <button
              className="lg:hidden p-2 text-on-surface-variant"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu size={24} />
            </button>

            <div className="hidden md:flex items-center gap-2">
              <span className="text-neutral-600 font-bold text-xs uppercase tracking-[0.3em]">The Curator</span>
              <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></div>
            </div>

            <div className="max-w-md w-full relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant group-focus-within:text-primary transition-colors" size={18} />
              <input
                type="text"
                placeholder="Search neural logs, users, or projects..."
                className="w-full bg-surface-container-highest/50 border border-outline-variant/10 rounded-full py-2.5 pl-12 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-surface-container-highest transition-all"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-1 px-1.5 py-0.5 bg-surface-container rounded border border-outline-variant/20 text-[10px] font-bold text-on-surface-variant">
                <Command size={10} />
                <span>K</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden sm:flex items-center gap-4 px-4 py-2 bg-surface-container-low rounded-xl border border-outline-variant/10">
              <div className="flex flex-col items-end">
                <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">Engine Status</span>
                <span className="text-xs font-bold text-emerald-400">Operational</span>
              </div>
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></div>
              </div>
            </div>

            <button className="relative p-2 text-on-surface-variant hover:text-on-surface transition-colors">
              <Bell size={22} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-error rounded-full border-2 border-background"></span>
            </button>

            <div className="flex items-center gap-3 pl-6 border-l border-outline-variant/10">
              <div className="flex flex-col items-end hidden lg:flex">
                <span className="text-sm font-bold">{user?.name ?? 'Admin'}</span>
                <span className="text-[10px] font-bold text-primary uppercase tracking-widest">Super Admin</span>
              </div>
              <button
                onClick={logout}
                className="w-10 h-10 rounded-xl bg-surface-container-highest flex items-center justify-center hover:bg-error/10 hover:text-error transition-colors"
                title="Sign out"
              >
                <LogOut size={18} />
              </button>
            </div>
          </div>
        </header>

        {/* View Content */}
        <div className="flex-1 overflow-y-auto p-8 lg:p-12 no-scrollbar">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              {renderView()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] lg:hidden"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 left-0 h-screen w-80 bg-surface-container-low z-[70] lg:hidden flex flex-col p-6"
            >
              <div className="flex items-center justify-between mb-10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl primary-gradient flex items-center justify-center shadow-lg shadow-primary/20">
                    <Command size={24} className="text-on-primary-fixed" />
                  </div>
                  <span className="font-headline font-black text-xl tracking-tighter">ARCHITECT</span>
                </div>
                <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 text-on-surface-variant">
                  <X size={24} />
                </button>
              </div>

              <nav className="flex-1 space-y-2 overflow-y-auto no-scrollbar">
                {NAV_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveView(item.id);
                      setIsMobileMenuOpen(false);
                    }}
                    className={cn(
                      "w-full flex items-center gap-4 px-4 py-4 rounded-xl transition-all duration-300 text-left",
                      activeView === item.id
                        ? "bg-primary/10 text-primary"
                        : "text-on-surface-variant hover:bg-surface-container-highest hover:text-on-surface"
                    )}
                  >
                    <item.icon size={22} />
                    <span className="font-bold text-sm">{item.label}</span>
                  </button>
                ))}
              </nav>

              <div className="pt-6 border-t border-outline-variant/10 space-y-4">
                <div className="flex items-center gap-3 p-3 bg-surface-container-highest rounded-2xl">
                  <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center text-primary font-bold">
                    {user?.name?.charAt(0) ?? 'A'}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold">{user?.name ?? 'Admin'}</p>
                    <p className="text-[10px] font-bold text-primary uppercase tracking-widest">Super Admin</p>
                  </div>
                  <button onClick={logout}>
                    <LogOut size={18} className="text-on-surface-variant" />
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

export default function App() {
  return (
    <AuthProvider>
      <AdminShell />
    </AuthProvider>
  );
}
