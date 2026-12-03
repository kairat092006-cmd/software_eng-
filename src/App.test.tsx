// @vitest-environment jsdom
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within, waitFor } from '@testing-library/react';
import App from '@/App';

const roomButton = (id: string) => screen.getByRole('button', { name: new RegExp(`^${id}\\b`) });
const queryRoomButton = (id: string) => screen.queryByRole('button', { name: new RegExp(`^${id}\\b`) });
const statusText = () => screen.getByRole('status').textContent ?? '';

function setTimes(start: string, end: string) {
  fireEvent.change(screen.getByLabelText('Start time'), { target: { value: start } });
  fireEvent.change(screen.getByLabelText('End time'), { target: { value: end } });
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-10-19T10:00:00'));
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('result explanation', () => {
  const check = () => {
    fireEvent.click(roomButton('A101'));
    setTimes('2026-10-19T12:00', '2026-10-19T13:00');
    fireEvent.click(screen.getByRole('button', { name: /Check Availability/ }));
  };

  it('does not show an explanation by default and the checker still works', () => {
    render(<App />);
    check();

    expect(statusText()).toContain('A101 is available');
    expect(screen.queryByRole('note', { name: 'Result explanation' })).toBeNull();
  });

  it('shows an explanation when the toggle is enabled after a check', async () => {
    render(<App />);
    check();

    const hook = window as unknown as { __explanationOptions?: { delayMs: number } };
    hook.__explanationOptions = { delayMs: 10 };

    fireEvent.click(screen.getByRole('checkbox', { name: 'Explain this result' }));
    const note = await screen.findByRole('note', { name: 'Result explanation' });
    await waitFor(() => expect(note.textContent).toContain('can host this request'));

    fireEvent.click(screen.getByRole('checkbox', { name: 'Explain this result' }));
    expect(screen.queryByRole('note', { name: 'Result explanation' })).toBeNull();

    delete hook.__explanationOptions;
  });

  it('keeps the availability result when the explanation falls back', async () => {
    render(<App />);
    check();

    // Force the adapter into its timeout failure mode through the exposed hook.
    const hook = window as unknown as { __explanationOptions?: { failureMode: 'timeout'; timeoutMs: number } };
    hook.__explanationOptions = { failureMode: 'timeout', timeoutMs: 50 };

    fireEvent.click(screen.getByRole('checkbox', { name: 'Explain this result' }));
    const note = await screen.findByRole('note', { name: 'Result explanation' });
    await waitFor(() => expect(note.textContent).toContain('took too long'));
    expect(statusText()).toContain('A101 is available');

    delete hook.__explanationOptions;
  });
});

describe('room switching', () => {
  it('re-checks the time window against the newly selected room', () => {
    render(<App />);
    fireEvent.click(roomButton('A101'));
    setTimes('2026-10-19T12:00', '2026-10-19T13:00');
    fireEvent.click(screen.getByRole('button', { name: /Check Availability/ }));
    expect(statusText()).toContain('A101 is available');

    fireEvent.click(roomButton('B202'));

    expect(statusText()).toContain('Overlaps with an existing booking: "Quantum Chemistry Lab"');
    expect(roomButton('B202').getAttribute('aria-pressed')).toBe('true');
  });
});

describe('filters', () => {
  it('filters rooms by minimum seats', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText('Minimum seats'), { target: { value: '30' } });

    expect(screen.getByText(/Showing/).textContent).toContain('2');
    expect(queryRoomButton('A101')).toBeNull();
    expect(queryRoomButton('B202')).toBeNull();
    expect(roomButton('C303')).toBeTruthy();
    expect(roomButton('D404')).toBeTruthy();
  });

  it('shows only rooms that have every selected equipment item', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Projector' }));
    fireEvent.click(screen.getByRole('button', { name: 'Computer' }));

    expect(queryRoomButton('A101')).toBeNull();
    expect(queryRoomButton('C303')).toBeNull();
    expect(roomButton('B202')).toBeTruthy();
    expect(roomButton('D404')).toBeTruthy();
  });

  it('shows an empty state when no room matches and clears it on request', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText('Minimum seats'), { target: { value: '50' } });

    expect(screen.getByText('No rooms match these filters')).toBeTruthy();

    fireEvent.click(screen.getAllByRole('button', { name: 'Clear filters' })[0]);
    expect(roomButton('A101')).toBeTruthy();
    expect(screen.queryByText('No rooms match these filters')).toBeNull();
  });

  it('clears the selected room when filters hide it', () => {
    render(<App />);
    fireEvent.click(roomButton('A101'));
    expect(screen.getByText(/A101 · Athena Seminar Room/)).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Minimum seats'), { target: { value: '20' } });

    expect(queryRoomButton('A101')).toBeNull();
    expect(screen.getByText('Select a room from the list to begin.')).toBeTruthy();
  });

  it('disables the blocked room card', () => {
    render(<App />);
    const card = roomButton('D404') as HTMLButtonElement;
    expect(card.disabled).toBe(true);
    expect(within(card.closest('article')!).getByText('Blocked')).toBeTruthy();
  });
});
