import { NavLink } from "react-router-dom";

function Navbar({ items = [], title = "Parking USU" }) {
  const renderItem = (item, mobile = false) => {
    const className = ({ isActive } = {}) =>
      mobile
        ? `flex min-w-0 flex-1 flex-col items-center gap-1 rounded-lg px-1 py-2 text-xs font-medium transition ${
            isActive ? "text-green-700" : "text-gray-500"
          }`
        : `rounded-lg px-4 py-2 text-sm font-medium transition ${
            isActive
              ? "bg-green-50 text-green-700"
              : "text-gray-600 hover:bg-gray-100"
          }`;

    if (item.onClick) {
      return (
        <button
          key={item.label}
          type="button"
          onClick={item.onClick}
          className={
            mobile
              ? "flex min-w-0 flex-1 flex-col items-center gap-1 rounded-lg px-1 py-2 text-xs font-medium text-gray-500 transition hover:text-red-600"
              : "rounded-lg px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
          }
        >
          <span>{item.icon}</span>
          <span className={mobile ? "truncate" : ""}>{item.label}</span>
        </button>
      );
    }

    return (
      <NavLink
        key={item.path}
        to={item.path}
        end={item.end}
        className={className}
      >
        {mobile && <span>{item.icon}</span>}
        <span className={mobile ? "truncate" : ""}>{item.label}</span>
      </NavLink>
    );
  };

  return (
    <>
      <header className="hidden w-full border-b border-gray-200 bg-white md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <h1 className="text-xl font-bold text-green-700">{title}</h1>
          <nav className="flex items-center gap-2">
            {items.map((item) => renderItem(item))}
          </nav>
        </div>
      </header>

      <nav className="fixed bottom-0 left-0 z-50 flex w-full items-center justify-around border-t border-gray-200 bg-white px-2 py-2 md:hidden">
        {items.map((item) => renderItem(item, true))}
      </nav>
    </>
  );
}

export default Navbar;