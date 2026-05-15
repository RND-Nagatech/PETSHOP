import { useMutation, useQuery } from '@tanstack/react-query';
import { queryClient } from '../app/query-client';
import {
  createBanner,
  deleteBanner,
  getBanners,
  updateBanner,
  type BannerPayload,
} from '../services/banner-service';

export function useBanners() {
  return useQuery({ queryKey: ['banners'], queryFn: getBanners });
}

export function useCreateBanner() {
  return useMutation({
    mutationFn: (payload: BannerPayload) => createBanner(payload),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['banners'] }),
  });
}

export function useUpdateBanner() {
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<BannerPayload> }) =>
      updateBanner(id, payload),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['banners'] }),
  });
}

export function useDeleteBanner() {
  return useMutation({
    mutationFn: (id: string) => deleteBanner(id),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['banners'] }),
  });
}
