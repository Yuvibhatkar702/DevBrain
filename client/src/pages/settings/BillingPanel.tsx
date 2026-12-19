import { Check, Crown, RefreshCw, Sparkles } from 'lucide-react';
import { Button, Card, Badge } from '@/components/ui';
import { formatInr, useBilling } from '@/hooks/useBilling';

const PRO_FEATURES = [
  'Unlimited subjects, notebooks & syllabus imports',
  'DEVI AI Study Tutor & Smart Notes generator',
  'Code Lab, DSA tracker & Interview prep',
  'Study calendar, progress analytics & cloud sync',
];

export default function BillingPanel() {
  const returned = new URLSearchParams(window.location.search).get('billing') === 'return';
  const { status, checkout } = useBilling(returned);
  const data = status.data;
  const price = formatInr(data?.amount ?? 9900);
  const trial = data?.trial;

  return (
    <section className="space-y-3">
      <h2 className="text-xl font-semibold">Subscription &amp; Billing</h2>
      <Card className="p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-amber-500" />
              <h3 className="text-base font-semibold">YuviStack Pro</h3>
              {data?.paid ? (
                <Badge className="bg-emerald-500/15 text-emerald-600 border-emerald-500/20">Active</Badge>
              ) : trial?.active ? (
                <Badge className="bg-primary/15 text-primary border-primary/20">
                  6-Day Free Trial · {trial.daysLeft} {trial.daysLeft === 1 ? 'day' : 'days'} left
                </Badge>
              ) : data ? (
                <Badge className="bg-amber-500/15 text-amber-600 border-amber-500/20">Trial Ended</Badge>
              ) : null}
            </div>
            <p className="text-xs text-muted-foreground">
              6-day free trial for every new workspace, then {price}/year for full access.
            </p>
          </div>

          <div className="text-right">
            <div className="text-2xl font-bold tracking-tight">
              {price}
              <span className="text-xs font-normal text-muted-foreground"> / year</span>
            </div>
          </div>
        </div>

        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-muted-foreground">
          {PRO_FEATURES.map((feat) => (
            <li key={feat} className="flex items-center gap-2">
              <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
              <span>{feat}</span>
            </li>
          ))}
        </ul>

        {status.isLoading ? (
          <p className="text-sm text-muted-foreground">Loading billing details…</p>
        ) : status.isError ? (
          <Button variant="outline" size="sm" onClick={() => void status.refetch()}>
            Retry billing details
          </Button>
        ) : data?.paid ? (
          <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 px-4 py-3 text-xs text-emerald-700 dark:text-emerald-300">
            Your annual YuviStack Pro subscription is active
            {data.expiresAt ? ` until ${new Date(data.expiresAt).toLocaleDateString()}` : ''}.
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {data?.enabled ? (
              <Button disabled={checkout.isPending} onClick={() => checkout.mutate()}>
                <Sparkles className="h-4 w-4 mr-1.5" />
                {data.mode === 'test' ? `Test Upgrade · ${price}/yr` : `Upgrade to Pro · ${price}/yr`}
              </Button>
            ) : (
              <p className="text-xs text-muted-foreground">
                {trial?.active
                  ? `Your 6-day free trial ends on ${new Date(trial.endsAt).toLocaleDateString()}. Online checkout is currently disabled in server env.`
                  : `Your 6-day free trial has ended. Enable Razorpay keys in server/.env to accept ${price}/year payments.`}
              </p>
            )}

            {returned && (
              <Button variant="outline" size="sm" onClick={() => void status.refetch()}>
                <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
                Refresh payment status
              </Button>
            )}
          </div>
        )}

        {checkout.error && (
          <p role="alert" className="text-xs text-destructive">
            {(checkout.error as Error).message}
          </p>
        )}
      </Card>
    </section>
  );
}
