import { useMutation, useQuery } from "@tanstack/react-query";
import { queryClient } from "../app/query-client";
import {
  getPesanan,
  updatePesananStatus,
  type PesananStatus,
} from "../services/pesanan-service";

export function usePesanan(params?: {
  search?: string;
  status?: PesananStatus | "all";
  date?: string;
}) {
  return useQuery({
    queryKey: ["pesanan", params],
    queryFn: () => getPesanan(params),
    refetchInterval: 30000,
  });
}

export function useUpdatePesananStatus() {
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: PesananStatus }) =>
      updatePesananStatus(id, status),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["pesanan"] });
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}
