import { useMutation, useQuery } from "@tanstack/react-query";
import { queryClient } from "../app/query-client";
import {
  addCustomerPet,
  createCustomerPet,
  deletePet,
  getCustomerPetSummary,
  getCustomerPets,
  sendPetGroomingReminder,
  updateCustomer,
  updatePet,
  type CreateCustomerPetPayload,
  type CreatePetPayload,
  type CustomerSource,
  type PetSpecies,
  type PetStatus,
  type UpdateCustomerPayload,
  type UpdatePetPayload,
} from "../services/customer-pet-service";

export function useCustomerPets(params?: {
  search?: string;
  jenis?: PetSpecies;
  status?: PetStatus;
  source?: CustomerSource;
  limit?: number;
}) {
  return useQuery({
    queryKey: ["customer-pets", params],
    queryFn: () => getCustomerPets(params),
  });
}

export function useCustomerPetSummary() {
  return useQuery({
    queryKey: ["customer-pets", "summary"],
    queryFn: getCustomerPetSummary,
  });
}

export function useCreateCustomerPet() {
  return useMutation({
    mutationFn: (payload: CreateCustomerPetPayload) =>
      createCustomerPet(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["customer-pets"] });
    },
  });
}

export function useUpdateCustomer() {
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateCustomerPayload;
    }) => updateCustomer(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["customer-pets"] });
    },
  });
}

export function useAddCustomerPet() {
  return useMutation({
    mutationFn: ({
      customerId,
      payload,
    }: {
      customerId: string;
      payload: CreatePetPayload;
    }) => addCustomerPet(customerId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["customer-pets"] });
    },
  });
}

export function useUpdatePet() {
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdatePetPayload }) =>
      updatePet(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["customer-pets"] });
    },
  });
}

export function useDeletePet() {
  return useMutation({
    mutationFn: (id: string) => deletePet(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["customer-pets"] });
    },
  });
}

export function useSendPetGroomingReminder() {
  return useMutation({
    mutationFn: (id: string) => sendPetGroomingReminder(id),
  });
}
