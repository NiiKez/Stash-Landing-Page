import { createStore } from './store';

export type ToastMessage = { id: number; text: string; action?: { label: string; run: () => void } };
export const toastStore = createStore<ToastMessage | null>(null);
let id = 0;

/** One short sentence at the top. A new one replaces the old one. */
export function toast(text: string, action?: ToastMessage['action']) {
  toastStore.set({ id: ++id, text, action });
}
