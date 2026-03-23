// Main navigation sidebar for panel pages.
import { NavLink } from "react-router-dom";

const items = [
  { to: "/", label: "Dashboard" },
  { to: "/kayitlar", label: "Sikayet / Talep Listesi" },
  { to: "/harita", label: "Harita" },
];

export default function Sidebar() {
  return (
    <aside className="w-full border-r border-slate-200 bg-white lg:w-72">
      <div className="border-b border-slate-200 px-6 py-5">
        <h2 className="text-lg font-semibold text-slate-800">BAYS Yonetim Paneli</h2>
        <p className="mt-1 text-xs text-slate-500">Bayburt Akilli Yonetim Sistemi</p>
      </div>
      <nav className="p-4">
        <ul className="space-y-1">
          {items.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `block rounded-md px-3 py-2 text-sm transition ${
                    isActive
                      ? "bg-slate-100 font-medium text-slate-900"
                      : "text-slate-700 hover:bg-slate-50"
                  }`
                }
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
