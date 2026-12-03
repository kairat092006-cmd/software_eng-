import { Building2, CalendarClock } from 'lucide-react';
import { formatDate, formatTime } from '@/lib/time';

type HeaderProps = {
  now: Date;
};

export default function Header({ now }: HeaderProps) {
  return (
    <header className="border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
            <Building2 className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-base font-semibold leading-tight text-slate-900 sm:text-lg">
              Smart Campus Room Availability
            </h1>
            <p className="text-xs text-slate-500 sm:text-sm">
              Find a room that fits your group, then check your proposed time.
            </p>
          </div>
        </div>
        <div className="hidden items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-600 md:flex">
          <CalendarClock className="h-4 w-4 text-emerald-600" aria-hidden="true" />
          <span>
            Current time:{' '}
            <span className="font-medium text-slate-800">
              {formatDate(now)}, {formatTime(now)}
            </span>
          </span>
        </div>
      </div>
    </header>
  );
}
