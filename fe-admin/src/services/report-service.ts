import { api } from './api';

export type FinancialReportType = 'summary' | 'detail';

export interface FinancialReportRow {
  no: number;
  kategori: string;
  deskripsi?: string;
  uangMasuk: number;
  uangKeluar: number;
  tanggal?: string;
}

export interface FinancialReportResponse {
  type: FinancialReportType;
  period: { startDate: string; endDate: string };
  totals: { uangMasuk: number; uangKeluar: number };
  rows: FinancialReportRow[];
}

export interface FinancialReportParams {
  startDate: string;
  endDate: string;
  type: FinancialReportType;
}

export async function getFinancialReport(params: FinancialReportParams) {
  const response = await api.get('/reports/financial', { params });
  return response.data.data as FinancialReportResponse;
}
