import { useMutation, useQuery } from '@tanstack/react-query';
import { queryClient } from '../app/query-client';
import { createGroomingService, deactivateGroomingService, getGroomingServices, getGroomingSummary, updateGroomingService, type GroomingCategory, type GroomingPayload, type GroomingPetType, type GroomingStatus } from '../services/grooming-service';

export function useGroomingServices(params?: { category?: GroomingCategory; petType?: GroomingPetType; status?: GroomingStatus; search?: string }) {
  return useQuery({
    queryKey: ['groomings', params],
    queryFn: () => getGroomingServices(params),
  });
}

export function useGroomingSummary() {
  return useQuery({
    queryKey: ['groomings', 'summary'],
    queryFn: getGroomingSummary,
  });
}

export function useCreateGroomingService() {
  return useMutation({
    mutationFn: (payload: GroomingPayload) => createGroomingService(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['groomings'] });
    },
  });
}

export function useUpdateGroomingService() {
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<GroomingPayload> }) => updateGroomingService(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['groomings'] });
    },
  });
}

export function useDeactivateGroomingService() {
  return useMutation({
    mutationFn: (id: string) => deactivateGroomingService(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['groomings'] });
    },
  });
}
