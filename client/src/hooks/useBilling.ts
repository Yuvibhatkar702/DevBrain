import { useQuery, useMutation } from '@tanstack/react-query';
import api from '@/lib/api';

export interface BillingStatus {
  enabled: boolean;
  mode: string;
  amount: number;
  currency?: string;
  interval?: string;
  paid: boolean;
  paidAt?: string | null;
  expiresAt?: string | null;
  trial?: {
    days: number;
    active: boolean;
    expired: boolean;
    endsAt: string;
    daysLeft: number;
  };
  hasAccess?: boolean;
}

export function formatInr(paise: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format((paise || 9900) / 100);
}

export function useBilling(returned = false) {
  const status = useQuery<BillingStatus>({
    queryKey: ['billing-status', returned],
    queryFn: async () => (await api.get('/billing' + (returned ? '?refresh=1' : ''))).data,
    staleTime: 60_000,
  });

  const checkout = useMutation({
    mutationFn: async () => (await api.post('/billing/checkout')).data as { paid?: boolean; url?: string },
    onSuccess: (data) => {
      if (data.paid) {
        void status.refetch();
      } else if (data.url) {
        window.location.assign(data.url);
      }
    },
  });

  return { status, checkout };
}
