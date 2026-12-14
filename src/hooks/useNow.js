import { useSyncExternalStore } from "react";

const STEP = 10000;
const subscribe = (listener) => {
  const timer = setInterval(listener, STEP);
  return () => clearInterval(timer);
};

// Waktu sekarang, diperbarui berkala
const useNow = () =>
  useSyncExternalStore(subscribe, () => Math.floor(Date.now() / STEP) * STEP);

export default useNow;
