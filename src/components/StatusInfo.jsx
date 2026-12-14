import { useRef } from "react";
import StatusList from "./StatusList";

function StatusInfo() {
  const dialog = useRef(null);

  // Klik di luar jendela menutupnya
  const handleClick = (event) => {
    if (event.target === dialog.current) dialog.current.close();
  };

  return (
    <>
      {/* Tombol pembuka */}
      <button
        type="button"
        onClick={() => dialog.current.showModal()}
        aria-haspopup="dialog"
        className="rounded-lg border border-brand px-4 py-2.5 text-sm font-semibold text-brand transition hover:bg-brand-soft"
      >
        Lihat arti status
      </button>

      {/* Jendela status */}
      <dialog
        ref={dialog}
        onClick={handleClick}
        aria-labelledby="judul-status"
        className="m-auto w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-xl bg-white p-0 text-gray-900 shadow-xl backdrop:bg-gray-950/60"
      >
        <div className="flex items-center justify-between gap-4 border-b border-sand py-2 pr-2 pl-5">
          <h2 id="judul-status" className="text-lg font-bold">
            Arti Status Parkir
          </h2>

          <button
            type="button"
            onClick={() => dialog.current.close()}
            aria-label="Tutup"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-gray-700 transition hover:bg-gray-100"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="h-5 w-5"
            >
              <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <div className="px-5 pb-2">
          <StatusList />
        </div>
      </dialog>
    </>
  );
}

export default StatusInfo;
