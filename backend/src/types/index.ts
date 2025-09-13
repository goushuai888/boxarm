export interface User {
  id: number;
  username: string;
  email: string;
  password: string;
  role: 'ADMIN' | 'USER';
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserInput {
  username: string;
  email: string;
  password: string;
  role?: 'ADMIN' | 'USER';
}

export interface UpdateUserInput {
  username?: string;
  email?: string;
  role?: 'ADMIN' | 'USER';
}

export interface Device {
  id: number;
  deviceId: string;
  deviceName: string;
  status: 'ONLINE' | 'OFFLINE';
  systemInfo: SystemInfo;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateDeviceInput {
  deviceId: string;
  deviceName: string;
  systemInfo?: SystemInfo;
}

export interface UpdateDeviceInput {
  deviceName?: string;
  status?: 'ONLINE' | 'OFFLINE';
  systemInfo?: SystemInfo;
}

export interface SystemInfo {
  cpu: {
    usage: number;
    cores: number;
    model?: string;
  };
  memory: {
    usage: number;
    total: number;
    available: number;
  };
  disk: {
    usage: number;
    total: number;
    available: number;
  };
  temperature?: number;
  network?: {
    upload: number;
    download: number;
  };
  uptime?: number;
  lastSeen?: Date;
}

export interface DeviceLog {
  id: number;
  deviceId: string;
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  data?: any;
  createdAt: Date;
}

export interface CreateLogInput {
  deviceId: string;
  level?: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  data?: any;
}

export interface AlertRule {
  id: number;
  name: string;
  condition: string;
  threshold: number;
  deviceId?: string;
  isActive: boolean;
  notificationChannels: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Alert {
  id: number;
  ruleId: number;
  deviceId: string;
  level: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  data?: any;
  isResolved: boolean;
  createdAt: Date;
  resolvedAt?: Date;
}

export interface AuthPayload {
  id: number;
  username: string;
  email: string;
  role: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  role?: 'ADMIN' | 'USER';
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  search?: string;
}

export interface PaginationResponse<T> {
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface DeviceQuery extends PaginationQuery {
  status?: 'ONLINE' | 'OFFLINE';
  deviceId?: string;
}

export interface LogQuery extends PaginationQuery {
  deviceId?: string;
  level?: string;
  startDate?: Date;
  endDate?: Date;
}

export interface AlertQuery extends PaginationQuery {
  level?: string;
  deviceId?: string;
  isResolved?: boolean;
}