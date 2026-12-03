import { useQuery, useMutation } from '@tanstack/react-query';
import { Button, Card } from '@/components/ui';
import api from '@/lib/api';

export default function BillingPanel() {
  const returned = new URLSearchParams(window.location.search).get('billing') === 'return';
  const status = useQuery({
    queryKey: ['supporter-billing', returned],
    queryFn: async () => (await api.get('/billing' + (returned ? '?refresh=1' : ''))).data as { enabled:boolean; paid:boolean; mode:string; amount:number },
    staleTime: 0,
  });
  const checkout = useMutation({
    mutationFn: async () => (await api.post('/billing/checkout')).data,
    onSuccess: data => { if (data.paid) void status.refetch(); else window.location.assign(data.url); },
  });
  const data = status.data;
  const price = data && new Intl.NumberFormat('en-IN', {style:'currency', currency:'INR', minimumFractionDigits:0, maximumFractionDigits:2}).format(data.amount / 100);
  return <section className="space-y-3"><h2 className="text-xl font-semibold">Billing</h2>
    <Card className="p-6 space-y-3"><h3>Supporter pass</h3>
      {status.isLoading ? <p>Loading billing details…</p> : status.isError ? <button onClick={()=>status.refetch()}>Retry billing details</button> :
        data?.paid ? <p>Your one-time supporter pass is active.</p> :
        data?.enabled ? <><p className="text-muted-foreground">An optional one-time contribution to YuviStack. All study tools are available on the free plan.</p>
          <Button disabled={checkout.isPending} onClick={()=>checkout.mutate()}>{data.mode === 'test' ? 'Test checkout' : 'Pay once'} · {price}</Button>
          {returned && <button className="ml-3 underline" onClick={()=>status.refetch()}>Refresh payment status</button>}</> :
        <p className="text-muted-foreground">{price} one-time supporter pass. Checkout is currently closed.</p>}
      {checkout.error && <p role="alert">{checkout.error.message}</p>}
    </Card></section>;
}
