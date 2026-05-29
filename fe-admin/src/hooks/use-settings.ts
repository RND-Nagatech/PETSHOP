import { useMutation, useQuery } from "@tanstack/react-query";
import { queryClient } from "../app/query-client";
import {
  getBusinessSettings,
  getDeliveryQuote,
  getGeneralSettings,
  updateBusinessSettings,
  updateGeneralSettings,
  type BusinessSettings,
  type GeneralSettings,
} from "../services/settings-service";

export function useGeneralSettings() {
  return useQuery({
    queryKey: ["settings", "general"],
    queryFn: getGeneralSettings,
  });
}

export function useUpdateGeneralSettings() {
  return useMutation({
    mutationFn: (payload: Partial<GeneralSettings>) =>
      updateGeneralSettings(payload),
    onSuccess: () =>
      void queryClient.invalidateQueries({ queryKey: ["settings", "general"] }),
  });
}

export function useBusinessSettings() {
  return useQuery({
    queryKey: ["settings", "business"],
    queryFn: getBusinessSettings,
  });
}

export function useUpdateBusinessSettings() {
  return useMutation({
    mutationFn: (payload: Partial<BusinessSettings>) =>
      updateBusinessSettings(payload),
    onSuccess: () =>
      void queryClient.invalidateQueries({
        queryKey: ["settings", "business"],
      }),
  });
}

export function useDeliveryQuote(distanceKm: number) {
  return useQuery({
    queryKey: ["settings", "delivery-quote", distanceKm],
    queryFn: () => getDeliveryQuote(distanceKm),
    enabled: Number.isFinite(distanceKm),
  });
}
