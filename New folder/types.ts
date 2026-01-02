
export enum CategoryType {
  MATH = 'MATH',
  SCIENCE = 'SCIENCE',
  MATRIX = 'MATRIX',
  LIFE = 'LIFE',
  TECH = 'TECH',
  DAILY = 'DAILY'
}

export interface CategoryInfo {
  id: CategoryType;
  title: string;
  icon: string;
  description: string;
  gradient: string;
  elements: string[];
}

export type UserRole = 'admin' | 'user';

export interface User {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  isVip: boolean;
  isBlocked: boolean;
  usageCount: number;
}

export interface ApiKey {
  id: string;
  key: string;
  isActive: boolean;
  usageCount: number;
}

export interface SupportMessage {
  id: string;
  userId: string;
  username: string;
  text: string;
  reply?: string;
  timestamp: number;
}

export interface SystemStats {
  totalUsers: number;
  vipUsers: number;
  normalUsers: number;
}

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}
