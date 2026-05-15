import { api } from './api';

export interface Groomer {
    _id: string;
    kode_groomer: string;
    nama_groomer: string;
    status_delete: boolean;
    createdAt: string;
    updatedAt: string;
}

export type GroomerPayload = {
    kode_groomer: string;
    nama_groomer: string;
};

export async function getGroomers(params?: { search?: string }) {
    const response = await api.get('/groomers', { params });
    return response.data.data as Groomer[];
}

export async function createGroomer(payload: GroomerPayload) {
    const response = await api.post('/groomers', payload);
    return response.data.data as Groomer;
}

export async function updateGroomer(id: string, payload: Partial<GroomerPayload>) {
    const response = await api.patch(`/groomers/${id}`, payload);
    return response.data.data as Groomer;
}

export async function deleteGroomer(id: string) {
    const response = await api.delete(`/groomers/${id}`);
    return response.data.data as Groomer;
}

export async function reactivateGroomer(id: string, nama_groomer: string) {
    const response = await api.patch(`/groomers/${id}/reactivate`, { nama_groomer });
    return response.data.data as Groomer;
}
