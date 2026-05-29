import { useMutation, useQuery } from "@tanstack/react-query";
import { queryClient } from "../app/query-client";
import {
  completeReminder,
  createReminder,
  deleteReminder,
  getReminders,
  sendReminderNow,
  updateReminder,
  type ReminderPayload,
  type ReminderStatus,
  type ReminderTab,
  type ReminderType,
} from "../services/reminder-service";

export function useReminders(params?: {
  search?: string;
  type?: ReminderType | "all";
  status?: ReminderStatus | "all";
  tab?: ReminderTab;
  page?: number;
  limit?: number;
}) {
  return useQuery({
    queryKey: ["reminders", params],
    queryFn: () => getReminders(params),
  });
}

export function useCreateReminder() {
  return useMutation({
    mutationFn: (payload: ReminderPayload) => createReminder(payload),
    onSuccess: () =>
      void queryClient.invalidateQueries({ queryKey: ["reminders"] }),
  });
}

export function useUpdateReminder() {
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<ReminderPayload>;
    }) => updateReminder(id, payload),
    onSuccess: () =>
      void queryClient.invalidateQueries({ queryKey: ["reminders"] }),
  });
}

export function useDeleteReminder() {
  return useMutation({
    mutationFn: (id: string) => deleteReminder(id),
    onSuccess: () =>
      void queryClient.invalidateQueries({ queryKey: ["reminders"] }),
  });
}

export function useSendReminderNow() {
  return useMutation({
    mutationFn: (id: string) => sendReminderNow(id),
    onSuccess: () =>
      void queryClient.invalidateQueries({ queryKey: ["reminders"] }),
  });
}

export function useCompleteReminder() {
  return useMutation({
    mutationFn: (id: string) => completeReminder(id),
    onSuccess: () =>
      void queryClient.invalidateQueries({ queryKey: ["reminders"] }),
  });
}
