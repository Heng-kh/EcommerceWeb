import {
  Bell,
  ExternalLink,
  Image,
  LayoutDashboard,
  LogOut,
  Package,
  Plus,
  ShoppingBag,
  UserRound,
  Tag,
  Folder,
  Users,
  Star,
} from "lucide-react";
import { NavLink, Outlet, Navigate } from "react-router-dom";
import { useAdmin } from "../context/AdminContext";

const navSections = [
  {
    label: "Main",
    items: [
      { to: "/", label: "Dashboard", shortLabel: "Home", icon: LayoutDashboard, end: true },
      { to: "/orders", label: "Orders", shortLabel: "Orders", icon: ShoppingBag },
      { to: "/products", label: "Products", shortLabel: "Catalog", icon: Package },
      { to: "/products/new", label: "Add Shoe", shortLabel: "Add", icon: Plus },
      { to: "/brands", label: "Brands", shortLabel: "Brands", icon: Tag },
      { to: "/categories", label: "Categories", shortLabel: "Categories", icon: Folder },
      { to: "/media", label: "Banners & Media", shortLabel: "Media", icon: Image },
      { to: "/customers", label: "Customers", shortLabel: "Customers", icon: Users },
      { to: "/reviews", label: "Reviews", shortLabel: "Reviews", icon: Star },
      { to: "/coupons", label: "Coupons", shortLabel: "Coupons", icon: Tag },
    ],
  },
];

const storeUrl = import.meta.env.VITE_STORE_URL || "http://127.0.0.1:5173";

export default function AdminLayout() {
  const { user, logout, products, orders } = useAdmin();

  return (
    <div className="admin-app">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span className="admin-brand-mark">K</span>
          <div className="admin-brand-copy">
            <strong>SteavKicks</strong>
            <span>Commerce Admin</span>
          </div>
        </div>

        {navSections.map((section) => (
          <div key={section.label} className="admin-nav-section">
            <p>{section.label}</p>
            <nav>
              {section.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) => `admin-nav-link${isActive ? " active" : ""}`}
                  >
                    <Icon size={18} />
                    <span>{item.label}</span>
                    {item.to === "/orders" && orders.length > 0 && (
                      <em className="nav-count">{orders.length}</em>
                    )}
                    {item.to === "/products" && products.length > 0 && (
                      <em className="nav-count">{products.length}</em>
                    )}
                  </NavLink>
                );
              })}
            </nav>
          </div>
        ))}

        <div className="admin-sidebar-foot">
          <a href={storeUrl} target="_blank" rel="noreferrer" className="admin-nav-link">
            <ExternalLink size={18} />
            <span>View Storefront</span>
          </a>
          <button type="button" className="admin-nav-link admin-logout" onClick={logout}>
            <LogOut size={18} />
            <span>Log Out</span>
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <div className="admin-top-strip">
          <div className="admin-top-strip-meta">
            <a href={storeUrl} target="_blank" rel="noreferrer" className="top-store-link">
              <ExternalLink size={16} />
              View Store
            </a>
            <button type="button" className="top-icon-btn" aria-label="Notifications">
              <Bell size={17} />
            </button>
            <button type="button" className="top-icon-btn" aria-label="Profile">
              <UserRound size={17} />
            </button>
            <div className="top-user-chip">
              <span>{user?.name?.charAt(0) || "A"}</span>
              <strong>{user?.name?.split(" ")[0] || "Admin"}</strong>
            </div>
          </div>
        </div>
        <div className="admin-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export function ProtectedLayout() {
  const { isAuthenticated } = useAdmin();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <AdminLayout />;
}
