import SessionStatus from "./SessionStatus";

// Judul halaman
function PageHeader({ title }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <h1 className="min-w-0 text-2xl font-bold wrap-break-word text-brand">
        {title}
      </h1>
      <div className="relative top-[1.5px] flex">
        <SessionStatus />
      </div>
    </div>
  );
}

export default PageHeader;
