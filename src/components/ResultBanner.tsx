import { CheckCircle2, Info, XCircle } from 'lucide-react';
import type { CheckResult } from '@/lib/availability';

type ResultBannerProps = {
  result: CheckResult;
};

const STYLES = {
  available: {
    wrap: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    icon: <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />,
    title: 'Available',
  },
  unavailable: {
    wrap: 'border-rose-200 bg-rose-50 text-rose-900',
    icon: <XCircle className="h-5 w-5 text-rose-600" aria-hidden="true" />,
    title: 'Unavailable',
  },
  invalid: {
    wrap: 'border-amber-200 bg-amber-50 text-amber-900',
    icon: <Info className="h-5 w-5 text-amber-600" aria-hidden="true" />,
    title: 'Please review your input',
  },
} as const;

export default function ResultBanner({ result }: ResultBannerProps) {
  const style = STYLES[result.status];

  return (
    <div role="status" className={`mt-6 flex items-start gap-3 rounded-xl border p-4 ${style.wrap}`}>
      <div className="mt-0.5 flex-shrink-0">{style.icon}</div>
      <div>
        <p className="text-sm font-semibold">{style.title}</p>
        <p className="mt-0.5 text-sm">{result.message}</p>
      </div>
    </div>
  );
}
