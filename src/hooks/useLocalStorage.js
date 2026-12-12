import { useCallback, useEffect, useState } from "react";

// Read one key from localStorage. A missing key, unreadable storage or bad
// JSON falls back to initialValue, so one bad value never crashes the app.
function readValue(key, initialValue) {
  let saved;
  try {
    saved = localStorage.getItem(key);
  } catch (error) {
    console.warn(`Could not read localStorage value for "${key}".`, error);
    return initialValue;
  }
  if (saved === null) return initialValue;

  try {
    return JSON.parse(saved);
  } catch (error) {
    console.warn(`Could not parse localStorage value for "${key}".`, error);
    return initialValue;
  }
}

// Step 1: a custom hook. Same shape as useState, but the value survives a page refresh.
// options.persist = false keeps the value in memory only (used for guests).
export function useLocalStorage(key, initialValue, options = {}) {
  const persist = options.persist !== false;

  // Remember which key the stored value belongs to. The key changes when a
  // different user signs in (ce-favs-<uidA> -> ce-favs-<uidB>); the old
  // user's value must never be shown or written for the new key.
  const [state, setState] = useState(() => ({
    key,
    value: readValue(key, initialValue),
  }));

  // While the stored state still belongs to an older key, read the current
  // key's own value instead of showing the previous user's data.
  const value = state.key === key ? state.value : readValue(key, initialValue);

  useEffect(() => {
    // Never write a value that came from another key, and never write for
    // guests (persist === false).
    if (!persist || state.key !== key) return;
    try {
      localStorage.setItem(key, JSON.stringify(state.value));
    } catch (error) {
      console.error(`Could not save localStorage value for "${key}".`, error);
    }
  }, [state, key, persist]);

  const setValue = useCallback(
    (next) => {
      setState((previous) => {
        // If the key changed since the last render, start from the new key's
        // saved value rather than carrying the old user's value over.
        const base =
          previous.key === key ? previous.value : readValue(key, initialValue);
        const updated = typeof next === "function" ? next(base) : next;
        return { key, value: updated };
      });
    },
    [key, initialValue],
  );

  return [value, setValue];
}
