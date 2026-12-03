// @vitest-environment jsdom
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within, waitFor } from '@testing-library/react';
import App from '@/App';

// Helpers for selecting room buttons and reading the availability result.
const roomButton = (id: string) => screen.getByRole('button', { name: new RegExp(`^${id}\\b`) });
const queryRoomButton = (id: string) => screen.queryByRole('button', { name: new RegExp(`^${id}\\b`) });
const statusText = () => screen.getByRole('status').textContent ?? '';

// Fills in the requested booking time window.
function setTimes(start: string, end: string) {
  fireEvent.change(screen.getByLabelText('Start time'), { target: { value: start } });
  fireEvent.change(screen.getByLabelText('End time'), { target: { value: end } });
}

beforeEach(() => {
  // Freeze the system clock so time-dependent availability tests are reproducible.
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-10-19T10:00:00'));
});

afterEach(() => {
  // Remove rendered components and restore real timers after each test.
  cleanup();
  vi.useRealTimers();
});

describe('result explanation', () => {
  // Select A101, enter a valid future time window, and check its availability.
  const check = () => {
    fireEvent.click(roomButton('A101'));
    setTimes('2026-10-19T12:00', '2026-10-19T13:00');
    fireEvent.click(screen.getByRole('button', { name: /Check Availability/ }));
  };

  it('does not show an explanation by default and the checker still works', () => {
    render(<App />);
    check();

    // Availability must work even when the optional explanation feature is disabled.
    expect(statusText()).toContain('A101 is available');
    expect(screen.queryByRole('note', { name: 'Result explanation' })).toBeNull();
  });

  it('shows an explanation when the toggle is enabled after a check', async () => {
    render(<App />);
    check();

    // Configure a short explanation delay through the test hook exposed on window.
    const hook = window as unknown as { __explanationOptions?: { delayMs: number } };
    hook.__explanationOptions = { delayMs: 10 };

    fireEvent.click(screen.getByRole('checkbox', { name: 'Explain this result' }));

    // Enabling explanations should display a note describing the existing verdict.
    const note = await screen.findByRole('note', { name: 'Result explanation' });
    await waitFor(() => expect(note.textContent).toContain('can host this request'));

    // Disabling explanations must remove the note without changing the verdict.
    fireEvent.click(screen.getByRole('checkbox', { name: 'Explain this result' }));
    expect(screen.queryByRole('note', { name: 'Result explanation' })).toBeNull();

    delete hook.__explanationOptions;
  });

  it('keeps the availability result when the explanation falls back', async () => {
    render(<App />);
    check();

    // Force the explanation adapter into timeout mode to test its failure handling.
    const hook = window as unknown as { __explanationOptions?: { failureMode: 'timeout'; timeoutMs: number } };
    hook.__explanationOptions = { failureMode: 'timeout', timeoutMs: 50 };

    fireEvent.click(screen.getByRole('checkbox', { name: 'Explain this result' }));

    // A timeout must produce a fallback explanation rather than blocking the result.
    const note = await screen.findByRole('note', { name: 'Result explanation' });
    await waitFor(() => expect(note.textContent).toContain('took too long'));

    // The original deterministic availability verdict must remain unchanged.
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

    // Verify the initial room is available for the selected time window.
    expect(statusText()).toContain('A101 is available');

    // Selecting another room must evaluate the same time window against its schedule.
    fireEvent.click(roomButton('B202'));

    // B202 has a conflicting booking, so its result must reflect that conflict.
    expect(statusText()).toContain('Overlaps with an existing booking: "Quantum Chemistry Lab"');
    expect(roomButton('B202').getAttribute('aria-pressed')).toBe('true');
  });
});

describe('filters', () => {
  it('filters rooms by minimum seats', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText('Minimum seats'), { target: { value: '30' } });

    // Only rooms meeting the minimum seating requirement should remain visible.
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

    // Filtering uses AND logic: a room must contain both selected equipment items.
    expect(queryRoomButton('A101')).toBeNull();
    expect(queryRoomButton('C303')).toBeNull();
    expect(roomButton('B202')).toBeTruthy();
    expect(roomButton('D404')).toBeTruthy();
  });

  it('shows an empty state when no room matches and clears it on request', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText('Minimum seats'), { target: { value: '50' } });

    // Display a helpful empty state when no room satisfies the filter.
    expect(screen.getByText('No rooms match these filters')).toBeTruthy();

    // Clearing filters must restore the complete room list.
    fireEvent.click(screen.getAllByRole('button', { name: 'Clear filters' })[0]);
    expect(roomButton('A101')).toBeTruthy();
    expect(screen.queryByText('No rooms match these filters')).toBeNull();
  });

  it('clears the selected room when filters hide it', () => {
    render(<App />);
    fireEvent.click(roomButton('A101'));

    // Confirm that A101 is initially selected.
    expect(screen.getByText(/A101 · Athena Seminar Room/)).toBeTruthy();

    // Apply a filter that removes A101 from the visible room list.
    fireEvent.change(screen.getByLabelText('Minimum seats'), { target: { value: '20' } });

    // The hidden room must no longer be selected.
    expect(queryRoomButton('A101')).toBeNull();
    expect(screen.getByText('Select a room from the list to begin.')).toBeTruthy();
  });

  it('disables the blocked room card', () => {
    render(<App />);
    const card = roomButton('D404') as HTMLButtonElement;

    // Blocked rooms cannot be selected, and their status must be visible.
    expect(card.disabled).toBe(true);
    expect(within(card.closest('article')!).getByText('Blocked')).toBeTruthy();
  });
});
