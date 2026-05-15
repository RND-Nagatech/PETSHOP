import { useMutation, useQuery } from "@tanstack/react-query";
import { queryClient } from "../app/query-client";
import {
    createOrder,
    getOrders,
    searchCustomers,
    type CreateOrderPayload,
} from "../services/order-service";

export function useOrders(params?: {
    search?: string;
    status?: string;
    date?: string;
}) {
    return useQuery({
        queryKey: ["orders", params],
        queryFn: () => getOrders(params),
    });
}

export function useCreateOrder() {
    return useMutation({
        mutationFn: (payload: CreateOrderPayload) => createOrder(payload),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: ["orders"] });
            void queryClient.invalidateQueries({ queryKey: ["products"] });
        },
    });
}

export function useCustomerSearch(q: string) {
    return useQuery({
        queryKey: ["customers", "search", q],
        queryFn: () => searchCustomers(q),
        enabled: q.length >= 2,
        staleTime: 10_000,
    });
}
