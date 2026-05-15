import { useMutation, useQuery } from '@tanstack/react-query';
import { queryClient } from '../app/query-client';
import {
    createGroomer,
    deleteGroomer,
    getGroomers,
    reactivateGroomer,
    updateGroomer,
    type GroomerPayload,
} from '../services/groomer-service';

export function useGroomers(params?: { search?: string }) {
    return useQuery({
        queryKey: ['groomers', params],
        queryFn: () => getGroomers(params),
    });
}

export function useCreateGroomer() {
    return useMutation({
        mutationFn: (payload: GroomerPayload) => createGroomer(payload),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: ['groomers'] });
        },
    });
}

export function useUpdateGroomer() {
    return useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: Partial<GroomerPayload> }) =>
            updateGroomer(id, payload),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: ['groomers'] });
        },
    });
}

export function useDeleteGroomer() {
    return useMutation({
        mutationFn: (id: string) => deleteGroomer(id),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: ['groomers'] });
        },
    });
}

export function useReactivateGroomer() {
    return useMutation({
        mutationFn: ({ id, nama_groomer }: { id: string; nama_groomer: string }) =>
            reactivateGroomer(id, nama_groomer),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: ['groomers'] });
        },
    });
}
