import { useMutation, useQuery } from '@tanstack/react-query';
import { queryClient } from '../app/query-client';
import {
  createRole,
  createUser,
  deleteRole,
  deleteUser,
  getPermissionMenus,
  getRoles,
  getUsers,
  updateRole,
  updateUser,
  type RolePayload,
  type UserPayload,
} from '../services/user-service';

export function useUsers(params?: { search?: string }) {
  return useQuery({ queryKey: ['users', params], queryFn: () => getUsers(params) });
}

export function useRoles() {
  return useQuery({ queryKey: ['users', 'roles'], queryFn: getRoles });
}

export function usePermissionMenus() {
  return useQuery({ queryKey: ['users', 'permission-menus'], queryFn: getPermissionMenus });
}

export function useCreateUser() {
  return useMutation({
    mutationFn: (payload: UserPayload) => createUser(payload),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['users'] }),
  });
}

export function useUpdateUser() {
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<UserPayload> }) => updateUser(id, payload),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['users'] }),
  });
}

export function useDeleteUser() {
  return useMutation({
    mutationFn: (id: string) => deleteUser(id),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['users'] }),
  });
}

export function useCreateRole() {
  return useMutation({
    mutationFn: (payload: RolePayload) => createRole(payload),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['users', 'roles'] }),
  });
}

export function useUpdateRole() {
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<RolePayload> }) => updateRole(id, payload),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['users', 'roles'] }),
  });
}

export function useDeleteRole() {
  return useMutation({
    mutationFn: (id: string) => deleteRole(id),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['users', 'roles'] }),
  });
}
