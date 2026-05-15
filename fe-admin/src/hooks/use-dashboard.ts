import { useQuery } from '@tanstack/react-query';
import { getDashboard } from '../services/dashboard-service';

export function useDashboard(date?: string) {
  return useQuery({
    queryKey: ['dashboard', date],
    queryFn: () => getDashboard(date),
  });
}
