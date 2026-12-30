/**
 * The visitor's own Sarvam key. It lives in this browser's localStorage, apart from
 * the cases, and leaves only as a header on this app's own API calls.
 */
import { useSyncExternalStore } from "react";

const STORE = "order-order:key";

/** Set while the key dialog is open. `then` runs once a working key is saved. */
interface Ask {
  then: (() => void) | null;
}

let key: string | null = null;
let loaded = false;
let ask: Ask | null = null;
const listeners = new Set<() => void>();
const announce = () => listeners.forEach((l) => l());

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== STORE) return;
    key = e.newValue;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function getKey(): string | null {
  if (!loaded) {
    loaded = true;
    try {
      key = window.localStorage.getItem(STORE);
    } catch {
      // Storage is blocked: the key lasts until the page is closed.
    }
  }
  return key;
}

export function setKey(next: string | null): void {
  loaded = true;
  key = next;
  try {
    if (next) window.localStorage.setItem(STORE, next);
    else window.localStorage.removeItem(STORE);
  } catch {
    // As above.
  }
  announce();
}

export const useKey = (): string | null => useSyncExternalStore(subscribe, getKey, () => null);

/** Opens the key dialog. */
export function askForKey(then: (() => void) | null = null): void {
  ask = { then };
  announce();
}

export function closeAsk(): void {
  ask = null;
  announce();
}

export const useAsk = (): Ask | null => useSyncExternalStore(subscribe, () => ask, () => null);

/** Runs something that needs Sarvam, asking for a key first if there is none. */
export function withKey(run: () => void): void {
  if (getKey()) run();
  else askForKey(run);
}

/** Enough to recognise a key by, and no more. */
export const maskKey = (k: string): string => `••••••••${k.slice(-4)}`;
