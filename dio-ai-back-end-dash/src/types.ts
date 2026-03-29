export type View = 'dashboard' | 'users' | 'ai-generations' | 'projects' | 'templates' | 'payments' | 'analytics' | 'deployments' | 'settings' | 'admin-roles';

export interface KPI {
  label: string;
  value: string;
  change?: string;
  trend?: 'up' | 'down' | 'neutral';
  status?: string;
  icon: string;
  color: string;
}

export interface Activity {
  id: string;
  type: string;
  title: string;
  description: string;
  time: string;
  icon: string;
  color: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  plan: 'Enterprise' | 'Pro Tier' | 'Free Tier';
  projects: number;
  status: 'Active' | 'Inactive';
  lastActivity: string;
  avatar: string;
}

export interface Project {
  id: string;
  name: string;
  updatedAt: string;
  status: 'Live' | 'Draft' | 'Generating';
  previewUrl: string;
  progress?: number;
}

export interface Transaction {
  id: string;
  user: string;
  email: string;
  plan: string;
  date: string;
  amount: string;
  status: 'Successful' | 'Declined';
  avatar: string;
}

// --- API Response Types ---

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface DashboardData {
  stats: {
    totalUsers: number;
    totalProjects: number;
    totalGenerations: number;
    monthlyRevenue: number;
  };
  recentGenerations: Array<{
    id: string;
    prompt: string;
    status: string;
    createdAt: string;
    user: { name: string; email: string };
  }>;
  recentDeployments: Array<{
    id: string;
    status: string;
    deployUrl: string | null;
    createdAt: string;
    project: { name: string };
  }>;
  chartData: Array<{
    date: string;
    users: number;
    generations: number;
    revenue: number;
  }>;
}

export interface ApiUser {
  id: string;
  email: string;
  name: string;
  plan: string;
  status: string;
  isAdmin: boolean;
  lastActivity: string | null;
  createdAt: string;
  _count?: { projects: number; generations: number };
}

export interface ApiProject {
  id: string;
  name: string;
  status: string;
  liveUrl: string | null;
  updatedAt: string;
  createdAt: string;
  user?: { name: string; email: string };
  _count?: { pages: number };
}

export interface ApiGeneration {
  id: string;
  prompt: string;
  status: string;
  model: string | null;
  totalTokens: number;
  costEstimate: string;
  duration: number | null;
  createdAt: string;
  user?: { name: string; email: string };
  steps?: Array<{
    id: string;
    agent: string;
    status: string;
    tokensUsed: number;
    duration: number | null;
  }>;
}

export interface ApiTransaction {
  id: string;
  amount: string;
  currency: string;
  status: string;
  plan: string;
  createdAt: string;
  user?: { name: string; email: string };
}

export interface PaymentStats {
  mrr: number;
  activeSubscriptions: number;
  churnRate: number;
  revenueChange: number;
}

export interface GenerationHealth {
  queued: number;
  running: number;
  completed: number;
  failed: number;
  avgDuration: number;
  successRate: number;
  providerHealth: Array<{
    provider: string;
    healthScore: number;
    requestsToday: number;
    errorsToday: number;
  }>;
}

export interface FunnelData {
  totalUsers: number;
  activeUsers: number;
  usersWithGenerations: number;
  usersWithDeployments: number;
  paidUsers: number;
}

export interface SettingsData {
  id: string;
  data: Record<string, unknown>;
  updatedBy: string | null;
  updatedAt: string;
}

export interface ApiKey {
  id: string;
  provider: string;
  label: string;
  lastFour: string;
  status: string;
  requestsToday: number;
  errorsToday: number;
  healthScore: number;
  lastUsed: string | null;
  createdAt: string;
}
