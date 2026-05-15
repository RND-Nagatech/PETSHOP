import { useMutation, useQuery } from '@tanstack/react-query';
import { queryClient } from '../app/query-client';
import { addBookingPayment, createBooking, getBookings, getBookingSummary, updateBooking, updateBookingStatus, type AddBookingPaymentPayload, type BookingStatus, type CreateBookingPayload, type UpdateBookingPayload } from '../services/booking-service';

export function useBookings(params?: { date?: string; status?: BookingStatus; search?: string }) {
  return useQuery({
    queryKey: ['bookings', params],
    queryFn: () => getBookings(params),
  });
}

export function useBookingSummary(date?: string) {
  return useQuery({
    queryKey: ['bookings', 'summary', date],
    queryFn: () => getBookingSummary(date),
  });
}

export function useCreateBooking() {
  return useMutation({
    mutationFn: (payload: CreateBookingPayload) => createBooking(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['bookings'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useUpdateBooking() {
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateBookingPayload }) => updateBooking(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
  });
}

export function useUpdateBookingStatus() {
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: BookingStatus }) => updateBookingStatus(id, status),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['bookings'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useAddBookingPayment() {
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: AddBookingPaymentPayload }) => addBookingPayment(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['bookings'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}
