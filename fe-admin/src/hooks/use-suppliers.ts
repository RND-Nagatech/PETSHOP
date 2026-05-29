import { useMutation, useQuery } from "@tanstack/react-query";
import { queryClient } from "../app/query-client";
import {
  createSupplier,
  deleteSupplier,
  getSupplierSummary,
  getSuppliers,
  updateSupplier,
  type SupplierPayload,
  type SupplierStatus,
} from "../services/supplier-service";

export function useSuppliers(params?: {
  search?: string;
  status?: SupplierStatus;
}) {
  return useQuery({
    queryKey: ["suppliers", params],
    queryFn: () => getSuppliers(params),
  });
}

export function useSupplierSummary() {
  return useQuery({
    queryKey: ["suppliers", "summary"],
    queryFn: getSupplierSummary,
  });
}

export function useCreateSupplier() {
  return useMutation({
    mutationFn: (payload: SupplierPayload) => createSupplier(payload),
    onSuccess: () =>
      void queryClient.invalidateQueries({ queryKey: ["suppliers"] }),
  });
}

export function useUpdateSupplier() {
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<SupplierPayload>;
    }) => updateSupplier(id, payload),
    onSuccess: () =>
      void queryClient.invalidateQueries({ queryKey: ["suppliers"] }),
  });
}

export function useDeleteSupplier() {
  return useMutation({
    mutationFn: (id: string) => deleteSupplier(id),
    onSuccess: () =>
      void queryClient.invalidateQueries({ queryKey: ["suppliers"] }),
  });
}
