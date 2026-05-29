import { useQuery } from "@tanstack/react-query";
import { getNotifications } from "../services/notification-service";

export function useNotifications(params?: { unreadOnly?: boolean }) {
  return useQuery({
    queryKey: ["notifications", params],
    queryFn: () => getNotifications(params),
    staleTime: 15_000,
  });
}
