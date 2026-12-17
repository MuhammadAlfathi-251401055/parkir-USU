import { useEffect, useId, useRef, useState } from "react";

// Tombol informasi
function InfoTip({ label, children }) {
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const id = useId();

  // Tutup balon
  useEffect(() => {
    if (!open) return;
    const onPress = (event) => {
      if (!box.current?.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPress);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPress);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <span ref={box} className="relative shrink-0">
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((value) => !value)}
        className="relative inline-flex h-5 w-5 items-center justify-center rounded-full border border-brand text-xs leading-none font-bold text-brand transition-colors after:absolute after:-inset-2.5 hover:bg-brand-soft"
      >
        i
      </button>
      {open && (
        <span
          id={id}
          role="status"
          className="absolute top-full right-0 z-20 mt-2 block w-64 max-w-[calc(100vw-3rem)] rounded-lg border border-line bg-white p-3 text-left text-sm font-normal text-ink shadow-lg"
        >
          {children}
        </span>
      )}
    </span>
  );
}

export default InfoTip;
