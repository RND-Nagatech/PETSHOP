import { useQuery } from '@tanstack/react-query';
import { getFinancialReport, type FinancialReportParams } from '../services/report-service';

export function useFinancialReport(params: FinancialReportParams | null) {
  return useQuery({
    queryKey: ['reports', 'financial', params],
    queryFn: () => getFinancialReport(params as FinancialReportParams),
    enabled: Boolean(params),
  });
}
