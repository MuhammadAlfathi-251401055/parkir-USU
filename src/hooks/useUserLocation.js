import { useCallback, useEffect, useState } from "react";
import { distanceMeters } from "../utils/geo";

const supported = () => window.isSecureContext && "geolocation" in navigator;
const WATCH_OPTIONS = { enableHighAccuracy: true, timeout: 15000, maximumAge: 5000 };
const ASK_OPTIONS = { timeout: 15000, maximumAge: 60000 };

// Status izin lokasi
function usePermission() {
  const [permission, setPermission] = useState("prompt");

  const recheck = useCallback((fallback) => {
    if (!navigator.permissions?.query) {
      if (fallback) setPermission(fallback);
      return;
    }
    navigator.permissions
      .query({ name: "geolocation" })
      .then((result) => setPermission(result.state))
      .catch(() => fallback && setPermission(fallback));
  }, []);

  useEffect(() => {
    if (!navigator.permissions?.query) return;
    let status;
    let active = true;
    const sync = () => setPermission(status.state);

    navigator.permissions
      .query({ name: "geolocation" })
      .then((result) => {
        if (!active) return;
        status = result;
        sync();
        status.addEventListener("change", sync);
      })
      .catch(() => {});

    return () => {
      active = false;
      status?.removeEventListener("change", sync);
    };
  }, []);

  return [permission, setPermission, recheck];
}

// Lokasi pengguna
function useUserLocation(enabled) {
  const [permission, setPermission, recheck] = usePermission();
  const [fix, setFix] = useState(null);
  const [failed, setFailed] = useState(false);
  const [requesting, setRequesting] = useState(false);

  const canUse = supported();
  const watching = canUse && enabled && permission === "granted";

  // Pantau posisi
  useEffect(() => {
    if (!watching) return;

    const watchId = navigator.geolocation.watchPosition(
      ({ coords }) => {
        const position = { lat: coords.latitude, lng: coords.longitude };
        setFailed(false);
        setFix((current) =>
          current &&
          distanceMeters(current.position, position) < 10 &&
          Math.abs(current.accuracy - coords.accuracy) < 10
            ? current
            : { position, accuracy: coords.accuracy },
        );
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) recheck("denied");
        else setFailed(true);
      },
      WATCH_OPTIONS,
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
      setFix(null);
      setFailed(false);
    };
  }, [watching, recheck]);

  // Minta izin lokasi
  const request = useCallback(() => {
    if (!supported()) return;
    setRequesting(true);
    navigator.geolocation.getCurrentPosition(
      () => {
        setRequesting(false);
        setPermission("granted");
      },
      (error) => {
        setRequesting(false);
        recheck(error.code === error.PERMISSION_DENIED ? "denied" : undefined);
      },
      ASK_OPTIONS,
    );
  }, [setPermission, recheck]);

  let status = "off";
  if (!canUse) status = "unsupported";
  else if (permission === "denied") status = "denied";
  else if (fix) status = "on";
  else if (failed) status = "unavailable";
  else if (watching || requesting) status = "locating";

  return {
    status,
    permission,
    requesting,
    request,
    position: fix?.position,
    accuracy: fix?.accuracy,
  };
}

export default useUserLocation;
