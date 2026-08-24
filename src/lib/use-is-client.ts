import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** True only once hydrated on the client — the SSR-safe way to gate browser-only APIs without a setState-in-effect. */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
