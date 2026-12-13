import { useEffect, useState } from "react";
import {
  subscribeToAllMenus,
  subscribeToMenu,
  subscribeToVendors,
  subscribeToVendor,
} from "../services/vendors.js";

export function useVendors() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0); // bump it to subscribe again
  
  // Runs after the first render, and again whenever reloadKey changes.
  useEffect(() => {
    const unsubscribe = subscribeToVendors(
      (data) => {
        setVendors(data);
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      },
    );
    return unsubscribe; // cleanup: stop listening
  }, [reloadKey]);
  
  const reload = () => {
    setError(null);
    setLoading(true);
    setReloadKey((k) => k + 1);
  };
  return { vendors, loading, error, reload };
}

// One vendor plus its menu, both live. Two listeners, so two cleanups.
export function useVendor(vendorId) {
  const [vendor, setVendor] = useState(undefined); // undefined = loading, null = not found
  const [menu, setMenu] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    const stopVendor = subscribeToVendor(vendorId, setVendor, (err) =>
      setError(err.message),
    );
    const stopMenu = subscribeToMenu(vendorId, setMenu, (err) =>
      setError(err.message),
    );
    // Return ONE cleanup function: React calls it before the next run and on unmount.
    return () => {
      stopVendor();
      stopMenu();
    };
  }, [vendorId]);

  return { vendor, menu, loading: vendor === undefined && !error, error };
}

// Live menus for many vendors at once (used by FavouritesPage).
// vendorIds is joined into a string so a new array with the same ids does not
// resubscribe on every render.
export function useAllMenus(vendorIds) {
  const idsKey = vendorIds.join("|");
  const [state, setState] = useState({
    idsKey: "",
    items: [],
    loading: true,
    error: null,
  });

  useEffect(() => {
    const ids = idsKey ? idsKey.split("|") : [];
    if (ids.length === 0) return; // nothing to subscribe to yet
    const unsubscribe = subscribeToAllMenus(
      ids,
      (items) => setState({ idsKey, items, loading: false, error: null }),
      (err) =>
        setState({ idsKey, items: [], loading: false, error: err.message }),
    );
    return unsubscribe;
  }, [idsKey]);

  if (!idsKey) return { items: [], loading: false, error: null };
  if (state.idsKey !== idsKey) return { items: [], loading: true, error: null };
  return { items: state.items, loading: state.loading, error: state.error };
}
