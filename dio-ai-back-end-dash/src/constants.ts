import { 
  LayoutDashboard, 
  Users, 
  BrainCircuit, 
  FolderOpen, 
  Layers, 
  CreditCard, 
  BarChart3, 
  Rocket, 
  Settings, 
  ShieldCheck 
} from 'lucide-react';
import { View, KPI, Activity, User, Project, Transaction } from './types';

export const NAV_ITEMS = [
  { id: 'dashboard' as View, label: 'Dashboard', icon: LayoutDashboard },
  { id: 'users' as View, label: 'Users', icon: Users },
  { id: 'ai-generations' as View, label: 'AI Generations', icon: BrainCircuit },
  { id: 'projects' as View, label: 'Projects', icon: FolderOpen },
  { id: 'templates' as View, label: 'Templates', icon: Layers },
  { id: 'payments' as View, label: 'Payments', icon: CreditCard },
  { id: 'analytics' as View, label: 'Analytics', icon: BarChart3 },
  { id: 'deployments' as View, label: 'Deployments', icon: Rocket },
  { id: 'settings' as View, label: 'Settings', icon: Settings },
  { id: 'admin-roles' as View, label: 'Admin Roles', icon: ShieldCheck },
];

export const DASHBOARD_KPIS: KPI[] = [
  { label: 'Total Users', value: '12,582', change: '+12% vs LW', trend: 'up', icon: 'Users', color: 'text-primary' },
  { label: 'Monthly Revenue', value: '$150,240', change: '+8.4% vs LW', trend: 'up', icon: 'CreditCard', color: 'text-secondary' },
  { label: 'AI Generations', value: '45,890', change: '4.2k today', trend: 'neutral', icon: 'BrainCircuit', color: 'text-tertiary' },
  { label: 'API Usage', value: '72%', status: 'High Load', trend: 'neutral', icon: 'Cpu', color: 'text-primary-dim' },
];

export const RECENT_ACTIVITY: Activity[] = [
  { id: '1', type: 'generation', title: 'New website generated', description: 'User #8291 just finalized "EcoStore v2"', time: '2 mins ago', icon: 'Sparkles', color: 'text-primary' },
  { id: '2', type: 'payment', title: 'Payment received', description: '$299.00 from Pro Annual Plan', time: '14 mins ago', icon: 'CreditCard', color: 'text-secondary' },
  { id: '3', type: 'error', title: 'API limit reached', description: 'Instance node-4 reported 98% saturation', time: '45 mins ago', icon: 'AlertTriangle', color: 'text-error' },
  { id: '4', type: 'deployment', title: 'Site deployment successful', description: '"Lunar-Portfolio" is now live on Edge', time: '2 hours ago', icon: 'Rocket', color: 'text-primary-dim' },
  { id: '5', type: 'admin', title: 'New admin role assigned', description: 'Sarah J. promoted to Editor', time: '5 hours ago', icon: 'UserPlus', color: 'text-neutral-400' },
];

export const USERS: User[] = [
  { id: '1', name: 'Alex Sterling', email: 'alex.s@design.io', plan: 'Enterprise', projects: 24, status: 'Active', lastActivity: '2 mins ago', avatar: 'https://picsum.photos/seed/alex/100/100' },
  { id: '2', name: 'Sarah Chen', email: 'schen.creative@gmail.com', plan: 'Pro Tier', projects: 12, status: 'Active', lastActivity: '1 hour ago', avatar: 'https://picsum.photos/seed/sarah/100/100' },
  { id: '3', name: 'Marcus Thorne', email: 'm.thorne@vanguard.com', plan: 'Free Tier', projects: 2, status: 'Inactive', lastActivity: '3 days ago', avatar: 'https://picsum.photos/seed/marcus/100/100' },
];

export const PROJECTS: Project[] = [
  { id: '1', name: 'Luminary Portfolio', updatedAt: '2 hours ago', status: 'Live', previewUrl: 'https://picsum.photos/seed/p1/800/500' },
  { id: '2', name: 'Nexus SaaS', updatedAt: '1 day ago', status: 'Draft', previewUrl: 'https://picsum.photos/seed/p2/800/500' },
  { id: '3', name: 'Genesis Mobile App', updatedAt: 'Generating...', status: 'Generating', previewUrl: '', progress: 65 },
  { id: '4', name: 'Aura Studios', updatedAt: '3 days ago', status: 'Live', previewUrl: 'https://picsum.photos/seed/p3/800/500' },
];

export const TRANSACTIONS: Transaction[] = [
  { id: '1', user: 'Anna Richardson', email: 'anna.r@studio.io', plan: 'Professional', date: 'Oct 24, 2023', amount: '$49.00', status: 'Successful', avatar: 'https://picsum.photos/seed/anna/100/100' },
  { id: '2', user: 'Marcus Chen', email: 'm.chen@nebula.dev', plan: 'Enterprise', date: 'Oct 23, 2023', amount: '$899.00', status: 'Successful', avatar: 'https://picsum.photos/seed/mchen/100/100' },
  { id: '3', user: 'Sophie Vallet', email: 's.vallet@design.fr', plan: 'Professional', date: 'Oct 22, 2023', amount: '$49.00', status: 'Declined', avatar: 'https://picsum.photos/seed/sophie/100/100' },
  { id: '4', user: 'James Wilson', email: 'james.w@growth.co', plan: 'Professional', date: 'Oct 22, 2023', amount: '$49.00', status: 'Successful', avatar: 'https://picsum.photos/seed/james/100/100' },
];
