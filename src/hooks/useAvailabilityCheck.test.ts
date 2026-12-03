// @vitest-environment jsdom
import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { useAvailabilityCheck } from '@/hooks/useAvailabilityCheck';

function withFakeTimersForEachHour(hour: number, minute = 0) {
  const base = new Date();
  base.setHours(hour, minute, 0, 0);
  vi.setSystemTime(base);
}

describe('useAvailabilityCheck atomic decision invariant (R-02)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    withFakeTimersForEachHour(10);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('stores the room snapshot with the verdict when checking', () => {
    const { result } = renderHook(() => useAvailabilityCheck());

    act(() => result.current.onSelectRoom('A101'));
    act(() => {
      result.current.onStartChange(toInput(2));
      result.current.onEndChange(toInput(3));
    });
    act(() => {
      result.current.onCheck(new Event('submit') as unknown as React.FormEvent);
    });

    expect(result.current.decision).not.toBeNull();
    expect(result.current.decision?.roomId).toBe('A101');
    expect(result.current.decision?.result.status).toBe('available');
  });

  it('re-decides on room switch without ever losing the snapshot', () => {
    const { result } = renderHook(() => useAvailabilityCheck());

    act(() => result.current.onSelectRoom('A101'));
    act(() => {
      result.current.onStartChange(toInput(2));
      result.current.onEndChange(toInput(3));
    });
    act(() => {
      result.current.onCheck(new Event('submit') as unknown as React.FormEvent);
    });

    act(() => result.current.onSelectRoom('B202'));

    expect(result.current.decision?.roomId).toBe('B202');
  });

  it('clears verdict and snapshot together when filters deselect the room', () => {
    const { result } = renderHook(() => useAvailabilityCheck());

    act(() => result.current.onSelectRoom('A101'));
    act(() => {
      result.current.onStartChange(toInput(2));
      result.current.onEndChange(toInput(3));
    });
    act(() => {
      result.current.onCheck(new Event('submit') as unknown as React.FormEvent);
    });
    expect(result.current.decision).not.toBeNull();

    act(() => result.current.onFiltersChange({ minCapacity: 50, equipment: [] }));

    expect(result.current.decision).toBeNull();
    expect(result.current.roomId).toBe('');
  });

  it('clears verdict and snapshot together on reset', () => {
    const { result } = renderHook(() => useAvailabilityCheck());

    act(() => result.current.onSelectRoom('A101'));
    act(() => {
      result.current.onStartChange(toInput(2));
      result.current.onEndChange(toInput(3));
    });
    act(() => {
      result.current.onCheck(new Event('submit') as unknown as React.FormEvent);
    });

    act(() => result.current.onReset());

    expect(result.current.decision).toBeNull();
  });

  it('records an unavailable verdict for a blocked room with its snapshot', () => {
    const { result } = renderHook(() => useAvailabilityCheck());

    act(() => result.current.onSelectRoom('D404'));
    act(() => {
      result.current.onStartChange(toInput(2));
      result.current.onEndChange(toInput(3));
    });
    act(() => {
      result.current.onCheck(new Event('submit') as unknown as React.FormEvent);
    });

    expect(result.current.decision?.roomId).toBe('D404');
    expect(result.current.decision?.result.status).toBe('unavailable');
  });
});

function toInput(hoursFromNow: number): string {
  const d = new Date();
  d.setMinutes(d.getMinutes() + hoursFromNow * 60);
  d.setSeconds(0, 0);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
