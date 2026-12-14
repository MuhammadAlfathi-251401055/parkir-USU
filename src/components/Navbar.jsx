import { NavLink } from "react-router-dom";

const desktopBase =
  "inline-flex min-h-11 items-center rounded-lg border px-4 text-sm font-medium transition-colors";
const mobileBase =
  "flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center rounded-lg border px-1 text-center text-xs font-medium leading-tight transition-colors";

const exitStyle =
  "border-mist-dark bg-mist font-semibold text-ink hover:bg-mist-hover";

function Navbar({ items = [], title = "Parking USU" }) {
  // Kelas item navigasi
  const getClass = (item, mobile, isActive = false) => {
    const base = mobile ? mobileBase : desktopBase;

    if (item.exit) {
      return mobile
        ? `${base} ml-1 ${exitStyle}`
        : `${base} ml-3 ${exitStyle}`;
    }
    if (mobile) {
      return `${base} border-transparent ${isActive ? "bg-brand-soft font-semibold text-brand" : "text-muted"}`;
    }
    return `${base} border-transparent ${
      isActive ? "bg-white text-brand" : "text-white hover:bg-brand-dark"
    }`;
  };

  const renderItem = (item, mobile = false) => {
    if (item.onClick) {
      return (
        <button
          key={item.label}
          type="button"
          onClick={item.onClick}
          className={getClass(item, mobile)}
        >
          {item.label}
        </button>
      );
    }

    return (
      <NavLink
        key={item.path}
        to={item.path}
        end={item.end}
        className={({ isActive }) => getClass(item, mobile, isActive)}
      >
        {item.label}
      </NavLink>
    );
  };

  return (
    <>
      {/* Navbar desktop */}
      <header className="hidden w-full bg-brand md:block [&_:focus-visible]:outline-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
          <p className="text-xl font-bold text-white">{title}</p>
          <nav className="flex items-center gap-2">
            {items.map((item) => renderItem(item))}
          </nav>
        </div>
      </header>

      {/* Judul mobile */}
      <header className="bg-brand px-4 py-3 md:hidden">
        <p className="text-lg font-bold text-white">{title}</p>
      </header>

      {/* Navbar mobile */}
      <nav className="fixed bottom-0 left-0 z-50 flex w-full items-center gap-1 border-t border-line bg-white px-2 py-2 md:hidden">
        {items.map((item) => renderItem(item, true))}
      </nav>
    </>
  );
}

export default Navbar;
