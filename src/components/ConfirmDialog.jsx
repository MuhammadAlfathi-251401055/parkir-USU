import { useEffect, useRef } from "react";

// Dialog konfirmasi
function ConfirmDialog({ title, confirmText, tone = "btn-danger", onConfirm, onCancel, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-lg bg-white p-5 text-ink shadow-xl backdrop:bg-black/50"
    >
      <h2 id="dialog-title" className="text-lg font-bold">
        {title}
      </h2>
      <div className="mt-2 space-y-3 text-sm text-muted">{children}</div>
      <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row">
        <button type="button" onClick={onCancel} className="btn btn-neutral flex-1">
          Batal
        </button>
        <button type="button" onClick={onConfirm} className={`btn flex-1 ${tone}`}>
          {confirmText}
        </button>
      </div>
    </dialog>
  );
}

export default ConfirmDialog;
