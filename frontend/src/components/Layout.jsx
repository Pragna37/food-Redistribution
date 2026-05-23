import {
  Gift,
  Home,
  LogOut,
  Map,
  MessageSquare,
  PackageCheck,
  Users,
  Truck,
  Building2,
  UtensilsCrossed,
  Bell,
  ClipboardList,
  UserRound,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import {
  NavLink,
  Outlet,
  useNavigate,
  useLocation,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext.jsx";
import { useState } from "react";

const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const SIDEBAR_FULL = "260px";
  const SIDEBAR_COLLAPSED = "72px";

  // =====================================================
  // DONOR NAVIGATION
  // =====================================================

  const donorNav = [
    { to: "/dashboard",     label: "Dashboard",    icon: Home         },
    { to: "/donate",        label: "Donate",       icon: Gift         },
    { to: "/my-donations",  label: "My Donations", icon: PackageCheck },
    // { to: "/feedback",      label: "Feedback",     icon: MessageSquare},
    { to: "/map",           label: "Map",          icon: Map          },
    { to: "/profile-setup", label: "Profile",      icon: UserRound    },
  ];

  // =====================================================
  // NGO NAVIGATION
  // =====================================================

  const ngoNav = [
    { to: "/ngo/dashboard", label: "Dashboard",      icon: Home         },
    { to: "/food",          label: "Food Discovery", icon: UtensilsCrossed },
    { to: "/ngo/requests",  label: "Requests",       icon: ClipboardList},
    { to: "/notifications", label: "Notifications",  icon: Bell         },
    { to: "/ngo/profile",   label: "Profile",        icon: UserRound    },
  ];

  // =====================================================
  // ADMIN NAVIGATION
  // =====================================================

  const adminNav = [
    { to: "/admin/dashboard",  label: "Dashboard",          icon: Home         },
    { to: "/admin/donors",     label: "Donors",             icon: Users        },
    { to: "/admin/ngos",       label: "NGOs",               icon: Building2    },
    { to: "/admin/location-management", label: "Location Settings", icon: Map          },
    { to: "/admin/deliveries", label: "Assign Ngos",        icon: Truck        },
    { to: "/admin/donations",  label: "Donations",          icon: PackageCheck },
  ];

  // =====================================================
  // ROLE BASED NAVIGATION
  // =====================================================

  let navItems = donorNav;
  if (user?.role === "admin")    navItems = adminNav;
  else if (user?.role === "receiver") navItems = ngoNav;

  // =====================================================
  // PORTAL TITLE & DISPLAY NAME
  // =====================================================

  const portalTitle =
    user?.role === "admin"     ? "Admin Portal" :
    user?.role === "receiver"  ? "NGO Portal"   : "Donor Portal";

  const displayName =
    user?.role === "receiver"
      ? user?.orgName
      : user?.name || "Platform Admin";

  // =====================================================
  // UI
  // =====================================================

  const sidebarWidth = collapsed ? SIDEBAR_COLLAPSED : SIDEBAR_FULL;

  return (
    <div
      className="app-shell"
      style={{
        display: "flex",
        height: "100vh",
        width: "100%",
        overflow: "hidden",
      }}
    >
      {/* ================= SIDEBAR ================= */}

      <aside
        className="app-sidebar"
        style={{
          width: sidebarWidth,
          height: "100vh",
          background: "linear-gradient(to bottom, #031b11, #052a18)",
          color: "white",
          padding: collapsed ? "24px 12px" : "24px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          position: "sticky",
          top: 0,
          overflowY: "auto",
          overflowX: "hidden",
          flexShrink: 0,
          boxSizing: "border-box",
          transition: "width 0.25s ease, padding 0.25s ease",
        }}
      >
        <div>
          {/* BRAND + COLLAPSE BUTTON */}

          {/* BRAND */}

<div
  style={{
    display: "flex",
    flexDirection: "column",
    alignItems: collapsed ? "center" : "stretch",
    marginBottom: "20px",
  }}
>
  {/* TOP ROW */}

  <div
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: collapsed ? "center" : "flex-start",
      gap: "12px",
      width: "100%",
    }}
  >
    {/* LOGO */}

    <div
      style={{
        width: "42px",
    height: "42px",
    borderRadius: "10px",
    background: "#f4b544",
    color: "black",
    display: "grid",
    placeItems: "center",
    fontWeight: "bold",
    fontSize: "14px",
    flexShrink: 0,
      }}
    >
      FRD
    </div>

    {/* WEBSITE NAME */}

    {!collapsed && (
      <div
        style={{
          overflow: "hidden",
          whiteSpace: "nowrap",
        }}
      >
        <b style={{ fontSize: "15px" }}>
          Food Redistribution
        </b>

        <br />

        <small style={{ opacity: 0.8 }}>
          {portalTitle}
        </small>
      </div>
    )}
  </div>

  {/* COLLAPSE BUTTON BELOW */}

  {!collapsed && (
    <div
      style={{
        display: "flex",
        justifyContent: "flex-end",
        marginTop: "12px",
      }}
    >
      <button
        onClick={() => setCollapsed(true)}
        title="Collapse sidebar"
        style={{
          background: "rgba(255,255,255,0.1)",
          border: "none",
          borderRadius: "8px",
          color: "white",
          cursor: "pointer",
          display: "grid",
          placeItems: "center",
          width: "30px",
          height: "30px",
          transition: "background 0.15s",
        }}
        onMouseEnter={e =>
          (e.currentTarget.style.background =
            "rgba(255,255,255,0.2)")
        }
        onMouseLeave={e =>
          (e.currentTarget.style.background =
            "rgba(255,255,255,0.1)")
        }
      >
        <ChevronLeft size={16} />
      </button>
    </div>
  )}
</div>

          {/* Expand button shown at top when collapsed */}
          {collapsed && (
            <div style={{ display: "flex", justifyContent: "center", marginBottom: "24px" }}>
              <button
                onClick={() => setCollapsed(false)}
                title="Expand sidebar"
                style={{
                  background: "rgba(255,255,255,0.1)",
                  border: "none",
                  borderRadius: "8px",
                  color: "white",
                  cursor: "pointer",
                  display: "grid",
                  placeItems: "center",
                  width: "36px",
                  height: "36px",
                  transition: "background 0.15s",
                }}
                onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.2)"}
                onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.1)"}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}

          {/* NAVIGATION */}

          <nav
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "8px",
            }}
          >
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                title={collapsed ? label : undefined}
                style={({ isActive }) => ({
                  display: "flex",
                  alignItems: "center",
                  gap: collapsed ? 0 : "12px",
                  padding: collapsed ? "14px 0" : "14px 16px",
                  justifyContent: collapsed ? "center" : "flex-start",
                  borderRadius: "14px",
                  textDecoration: "none",
                  color: "white",
                  background: isActive ? "rgba(255,255,255,0.12)" : "transparent",
                  transition: "background 0.15s, padding 0.25s",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                })}
              >
                <Icon size={18} style={{ flexShrink: 0 }} />

                <span
                  style={{
                    opacity: collapsed ? 0 : 1,
                    maxWidth: collapsed ? 0 : "200px",
                    overflow: "hidden",
                    transition: "opacity 0.2s ease, max-width 0.25s ease",
                  }}
                >
                  {label}
                </span>
              </NavLink>
            ))}
          </nav>
        </div>
        {/* ADMIN CONTACT */}

{user?.role !== "admin" && !collapsed && (
  <div
    style={{
      marginTop: "auto",
      marginBottom: "18px",
      padding: "14px",
      borderRadius: "16px",
      background: "rgba(255,255,255,0.08)",
      border: "1px solid rgba(255,255,255,0.08)",
    }}
  >
    <div
      style={{
        fontSize: "13px",
        opacity: 0.7,
        marginBottom: "10px",
      }}
    >
      Admin Support
    </div>

    {/* PHONE */}

    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "10px",
        marginBottom: "10px",
        fontSize: "15px",
        fontWeight: "600",
      }}
    >
      <span>📞</span>
      <span>+91 9876543210</span>
    </div>

    {/* EMAIL */}

    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: "10px",
        opacity: 0.85,
        whiteSpace: "nowrap",
        fontSize: "10px",
      }}
    >
      <span>✉️</span>

      <span
        style={{
          lineHeight: "1.4",
        }}
      >
        admin@foodredistribution.com
      </span>
    </div>
  </div>
)}

        {/* LOGOUT */}

        <button
          onClick={() => { logout(); navigate("/login"); }}
          title={collapsed ? "Logout" : undefined}
          style={{
            width: "100%",
            padding: "14px",
            borderRadius: "14px",
            border: "none",
            cursor: "pointer",
            fontWeight: "600",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: collapsed ? 0 : "8px",
            background: "rgba(255,255,255,0.1)",
            color: "white",
            transition: "gap 0.25s, background 0.15s",
            overflow: "hidden",
          }}
          onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.18)"}
          onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.1)"}
        >
          <LogOut size={18} style={{ flexShrink: 0 }} />
          <span
            style={{
              opacity: collapsed ? 0 : 1,
              maxWidth: collapsed ? 0 : "100px",
              overflow: "hidden",
              transition: "opacity 0.2s ease, max-width 0.25s ease",
            }}
          >
            Logout
          </span>
        </button>
      </aside>

      {/* ================= MAIN CONTENT ================= */}

      <main
        className="app-main"
        style={{
          flex: 1,
          padding: "24px",
          overflowY: "auto",
          background: "#f5f2ea",
          height: "100vh",
          minWidth: 0,
        }}
      >
        <header style={{ marginBottom: "24px" }}>
          <small>Welcome back</small>
          <h1>{displayName}</h1>
        </header>

        <Outlet />
      </main>
    </div>
  );
};

export default Layout;