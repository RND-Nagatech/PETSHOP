import { useMutation, useQuery } from "@tanstack/react-query";
import { queryClient } from "../app/query-client";
import {
  createPurchase,
  getNextPurchaseNumber,
  getPurchases,
  type PurchasePayload,
  type PurchaseStatus,
} from "../services/purchase-service";

export function usePurchases(params?: {
  search?: string;
  status?: PurchaseStatus;
  startDate?: string;
  endDate?: string;
}) {
  return useQuery({
    queryKey: ["purchases", params],
    queryFn: () => getPurchases(params),
  });
}

export function useNextPurchaseNumber(date?: string) {
  return useQuery({
    queryKey: ["purchases", "next-number", date],
    queryFn: () => getNextPurchaseNumber(date),
  });
}

export function useCreatePurchase() {
  return useMutation({
    mutationFn: (payload: PurchasePayload) => createPurchase(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["purchases"] });
      void queryClient.invalidateQueries({ queryKey: ["products"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}
