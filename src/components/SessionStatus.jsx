import { useParking } from "../context/ParkingContext";

const STATES = {
  active: {
    text: "Wisuda berlangsung",
    box: "border-green-ink bg-green-100 text-green-ink",
    dot: "bg-green-ink dot-aktif",
  },
  ended: {
    text: "Wisuda usai",
    box: "border-red-ink bg-red-100 text-red-ink",
    dot: "bg-red-ink dot-usai",
  },
  unknown: {
    text: "Status wisuda belum tersedia",
    box: "border-gray-ink bg-gray-200 text-gray-ink",
    dot: "bg-gray-ink",
  },
};

// Penanda status sesi wisuda
function SessionStatus() {
  const { loaded, sessionKnown, sessionStatus } = useParking();
  if (!loaded) return null;

  const state = STATES[sessionKnown ? sessionStatus : "unknown"];

  return (
    <p
      role="status"
      className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-1 text-sm font-semibold ${state.box}`}
    >
      <span
        aria-hidden="true"
        className={`h-2.5 w-2.5 rounded-full ${state.dot}`}
      />
      {state.text}
    </p>
  );
}

export default SessionStatus;
