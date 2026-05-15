import { useMutation, useQuery } from "@tanstack/react-query";
import { queryClient } from "../app/query-client";
import {
  adjustProductStock,
  createProduct,
  deleteProduct,
  getProductSummary,
  getProducts,
  updateProduct,
  type AdjustStockPayload,
  type ProductCategory,
  type ProductPayload,
  type ProductStatus,
} from "../services/product-service";

export function useProducts(params?: {
  search?: string;
  kategori?: ProductCategory;
  status?: ProductStatus;
}) {
  return useQuery({
    queryKey: ["products", params],
    queryFn: () => getProducts(params),
  });
}

export function useProductSummary() {
  return useQuery({
    queryKey: ["products", "summary"],
    queryFn: getProductSummary,
  });
}

export function useCreateProduct() {
  return useMutation({
    mutationFn: (payload: ProductPayload) => createProduct(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });
}

export function useUpdateProduct() {
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<ProductPayload>;
    }) => updateProduct(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });
}

export function useDeleteProduct() {
  return useMutation({
    mutationFn: (id: string) => deleteProduct(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });
}

export function useAdjustStock() {
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: AdjustStockPayload;
    }) => adjustProductStock(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });
}
