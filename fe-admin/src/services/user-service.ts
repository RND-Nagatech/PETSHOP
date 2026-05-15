import { api } from './api';

export interface PermissionMenu {
  key: string;
  label: string;
  group: string;
}

export type PermissionMap = Record<string, boolean>;

export interface AdminUser {
  id: string;
  fullName: string;
  username: string;
  email: string;
  role: string;
  roles: string[];
  permissions: PermissionMap;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface UserRole {
  id: string;
  name: string;
  description: string;
  permissions: PermissionMap;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface UserPayload {
  username: string;
  email: string;
  password?: string;
  role: string;
  fullName?: string;
  permissions?: PermissionMap;
  isActive?: boolean;
}

export interface RolePayload {
  name: string;
  description?: string;
  permissions?: PermissionMap;
  isActive?: boolean;
}

export async function getUsers(params?: { search?: string }) {
  const response = await api.get('/users', { params });
  return response.data.data as AdminUser[];
}

export async function createUser(payload: UserPayload) {
  const response = await api.post('/users', payload);
  return response.data.data as AdminUser;
}

export async function updateUser(id: string, payload: Partial<UserPayload>) {
  const response = await api.patch(`/users/${id}`, payload);
  return response.data.data as AdminUser;
}

export async function deleteUser(id: string) {
  const response = await api.delete(`/users/${id}`);
  return response.data.data as AdminUser;
}

export async function getRoles() {
  const response = await api.get('/users/roles');
  return response.data.data as UserRole[];
}

export async function createRole(payload: RolePayload) {
  const response = await api.post('/users/roles', payload);
  return response.data.data as UserRole;
}

export async function updateRole(id: string, payload: Partial<RolePayload>) {
  const response = await api.patch(`/users/roles/${id}`, payload);
  return response.data.data as UserRole;
}

export async function deleteRole(id: string) {
  const response = await api.delete(`/users/roles/${id}`);
  return response.data.data as UserRole;
}

export async function getPermissionMenus() {
  const response = await api.get('/users/permission-menus');
  return response.data.data as PermissionMenu[];
}
