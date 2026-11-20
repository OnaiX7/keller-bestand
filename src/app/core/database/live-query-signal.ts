import { DestroyRef, inject, Signal, signal } from '@angular/core';
import { liveQuery } from 'dexie';

export type DataState<T> =
  { status: 'loading' } | { status: 'ready'; data: T } | { status: 'error'; message: string };

/**
 * Exposes a Dexie live query as a signal. The signal re-emits whenever the underlying tables
 * change, so components never have to refresh data manually. Must be called in an injection context.
 */
export function liveQuerySignal<T>(querier: () => Promise<T>): Signal<DataState<T>> {
  const state = signal<DataState<T>>({ status: 'loading' });

  const subscription = liveQuery(querier).subscribe({
    next: (data) => state.set({ status: 'ready', data }),
    error: (error: unknown) =>
      state.set({
        status: 'error',
        message: error instanceof Error ? error.message : 'Unknown database error',
      }),
  });
  inject(DestroyRef).onDestroy(() => subscription.unsubscribe());

  return state.asReadonly();
}
