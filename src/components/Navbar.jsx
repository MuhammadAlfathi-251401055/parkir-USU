import { useEffect, useRef } from "react";
import { NavLink, useLocation } from "react-router-dom";

const desktopBase =
  "inline-flex min-h-11 items-center rounded-lg border px-3 text-sm font-medium transition-colors lg:px-4";
const mobileBase =
  "flex min-h-12 min-w-0 flex-auto items-center justify-center rounded-lg text-xs font-medium transition-colors";
const headerBase =
  "inline-flex min-h-11 shrink-0 items-center rounded-lg border px-2.5 text-sm font-medium sm:px-3";

const exitStyle =
  "border-mist-dark bg-mist font-semibold text-ink hover:bg-mist-hover";

function Navbar({ items = [], title = "Parkir USU", children }) {
  const { pathname } = useLocation();
  const content = useRef(null);

  // Halaman baru mulai dari atas
  useEffect(() => {
    content.current?.scrollTo(0, 0);
  }, [pathname]);

  const side = items.filter((item) => item.exit || item.aside);
  const tabs = items.filter((item) => !side.includes(item));

  // Kelas item navigasi
  const getClass = (item, place, isActive) => {
    if (place === "tab") {
      return `${mobileBase} ${isActive ? "bg-brand-soft font-semibold text-brand" : "text-muted"}`;
    }

    const base = place === "header" ? headerBase : desktopBase;
    if (item.exit) return `${base} ${exitStyle} ${place === "top" ? "ml-3" : ""}`;
    return `${base} border-transparent ${
      isActive ? "bg-white text-brand" : "text-white hover:bg-brand-dark"
    }`;
  };

  const renderLabel = (item) => (
    <>
      {item.label}
      {item.badge > 0 && (
        <span
          aria-label={`${item.badge} notifikasi`}
          className="ml-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-danger px-1.5 text-xs font-bold text-white"
        >
          {item.badge > 99 ? "99+" : item.badge}
        </span>
      )}
    </>
  );

  const renderItem = (item, place) => {
    if (item.onClick) {
      return (
        <button
          key={item.label}
          type="button"
          onClick={item.onClick}
          className={getClass(item, place)}
        >
          {renderLabel(item)}
        </button>
      );
    }

    return (
      <NavLink
        key={item.path}
        to={item.path}
        end={item.end}
        className={({ isActive }) => getClass(item, place, isActive)}
      >
        {renderLabel(item)}
      </NavLink>
    );
  };

  return (
    <div className="flex h-dvh flex-col bg-paper">
      {/* Navbar desktop */}
      <header className="hidden shrink-0 overflow-hidden bg-brand [scrollbar-gutter:stable] md:block [&_:focus-visible]:outline-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
          <p className="text-xl font-bold text-white">{title}</p>
          <nav className="flex items-center gap-1 lg:gap-2">
            {items.map((item) => renderItem(item, "top"))}
          </nav>
        </div>
      </header>

      {/* Header mobile */}
      <header className="flex shrink-0 items-center justify-between gap-2 bg-brand px-3 py-2 sm:px-4 md:hidden [&_:focus-visible]:outline-white">
        <p className="min-w-0 truncate text-base font-bold text-white sm:text-lg">{title}</p>
        <div className="flex gap-1">{side.map((item) => renderItem(item, "header"))}</div>
      </header>

      {/* Isi halaman */}
      <main ref={content} className="min-h-0 flex-1 overflow-y-auto [scrollbar-gutter:stable]">
        <div className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 md:pb-8">
          {children}
        </div>
      </main>

      {/* Navbar mobile */}
      <nav className="flex shrink-0 gap-1 border-t border-line bg-white p-2 md:hidden">
        {tabs.map((item) => renderItem(item, "tab"))}
      </nav>
    </div>
  );
}

export default Navbar;
