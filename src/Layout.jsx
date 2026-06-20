import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { auth } from "./firebase";
import { signOut, onAuthStateChanged } from "firebase/auth";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&display=swap');
  *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Outfit', sans-serif; background: #060d1a; color: #e2e8f0; overflow-x: hidden; }
  ::-webkit-scrollbar { width: 5px; }
  ::-webkit-scrollbar-track { background: #0d1b2e; }
  ::-webkit-scrollbar-thumb { background: #1e3a5f; border-radius: 10px; }
  ::-webkit-scrollbar-thumb:hover { background: #0ea5e9; }
  ::placeholder { font-family: 'Outfit', sans-serif; color: #475569; }

  @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes fadeInLeft { from { opacity: 0; transform: translateX(-20px); } to { opacity: 1; transform: translateX(0); } }
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  @keyframes pulse { 0%,100% { opacity:1; transform:scale(1); } 50% { opacity:0.7; transform:scale(1.05); } }
  @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
  @keyframes slideDown { from { opacity:0; transform:translateY(-10px); } to { opacity:1; transform:translateY(0); } }
  @keyframes gradientShift { 0% { background-position:0% 50%; } 50% { background-position:100% 50%; } 100% { background-position:0% 50%; } }

  .nav-link { transition: all 0.25s ease; }
  .nav-link:hover { background: rgba(14,165,233,0.12) !important; color: #38bdf8 !important; transform: translateX(3px); }
  .nav-link.active { background: linear-gradient(135deg, rgba(14,165,233,0.2), rgba(56,189,248,0.1)) !important; color: #38bdf8 !important; border-left: 3px solid #0ea5e9 !important; }
  .nav-link.active svg path, .nav-link.active svg rect, .nav-link.active svg circle, .nav-link.active svg polyline, .nav-link.active svg line { stroke: #38bdf8; }

  .sidebar-toggle:hover { background: rgba(14,165,233,0.15) !important; }
  .logout-btn:hover { background: rgba(239,68,68,0.12) !important; color: #f87171 !important; }
  .logout-btn:hover svg path { stroke: #f87171; }

  .content-card { transition: all 0.3s ease; }
  .content-card:hover { transform: translateY(-2px); box-shadow: 0 12px 40px rgba(14,165,233,0.15) !important; }

  .task-row:hover { background: rgba(14,165,233,0.05) !important; }

  .btn-primary { transition: all 0.25s ease; }
  .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 12px 32px rgba(14,165,233,0.4) !important; }
  .btn-primary:active { transform: translateY(0); }

  .btn-secondary { transition: all 0.25s ease; }
  .btn-secondary:hover { background: rgba(14,165,233,0.12) !important; border-color: #38bdf8 !important; color: #38bdf8 !important; }

  .btn-danger { transition: all 0.25s ease; }
  .btn-danger:hover { background: rgba(239,68,68,0.15) !important; border-color: #ef4444 !important; color: #ef4444 !important; }

  .input-styled { transition: all 0.25s ease; }
  .input-styled:focus { border-color: #0ea5e9 !important; box-shadow: 0 0 0 3px rgba(14,165,233,0.15) !important; outline: none; background: #0d1b2e !important; }
  .input-styled:hover:not(:focus) { border-color: #1e3a5f !important; }

  .filter-chip { transition: all 0.2s ease; cursor: pointer; }
  .filter-chip:hover { border-color: #38bdf8 !important; color: #38bdf8 !important; }
  .filter-chip.active { background: rgba(14,165,233,0.15) !important; border-color: #0ea5e9 !important; color: #38bdf8 !important; }

  .status-badge { display: inline-flex; align-items: center; gap: 5px; padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 600; letter-spacing: 0.3px; }
  .priority-badge { display: inline-flex; align-items: center; gap: 4px; padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 600; }

  .action-btn { transition: all 0.2s ease; cursor: pointer; background: transparent; border: none; }
  .action-btn:hover { transform: scale(1.1); }

  .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.7); backdrop-filter: blur(6px); z-index: 1000; display: flex; align-items: center; justify-content: center; animation: fadeIn 0.2s ease; }
  .modal-box { background: #0d1b2e; border: 1px solid #1e3a5f; border-radius: 20px; padding: 32px; width: 90%; max-width: 440px; animation: fadeInUp 0.3s ease; }

  .progress-bar { height: 6px; border-radius: 3px; background: rgba(14,165,233,0.15); overflow: hidden; }
  .progress-fill { height: 100%; border-radius: 3px; background: linear-gradient(90deg,#0ea5e9,#38bdf8); transition: width 0.8s ease; }

  .stat-card { transition: all 0.3s ease; }
  .stat-card:hover { transform: translateY(-4px); box-shadow: 0 20px 50px rgba(14,165,233,0.2) !important; }

  .select-styled { transition: all 0.25s ease; }
  .select-styled:focus { border-color: #0ea5e9 !important; box-shadow: 0 0 0 3px rgba(14,165,233,0.15) !important; outline: none; }

  @media (max-width: 768px) {
    .sidebar { width: 70px !important; }
    .sidebar .nav-label, .sidebar .brand-text, .sidebar .user-info { display: none !important; }
    .main-content { margin-left: 70px !important; }
  }
`;

/* ── Icons ── */
const Icon = ({ d, size = 18, strokeWidth = 2, color = "currentColor", fill = "none" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
    {Array.isArray(d) ? d.map((path, i) => <path key={i} d={path} />) : <path d={d} />}
  </svg>
);

const navItems = [
  { path: "/dashboard", label: "Dashboard", icon: ["M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z", "M9 22V12h6v10"] },
  { path: "/tasks", label: "Task List", icon: ["M9 11l3 3L22 4", "M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"] },
  { path: "/create-task", label: "Create Task", icon: ["M12 5v14", "M5 12h14"] },
];

/* ── Sidebar ── */
export function Sidebar({ user, collapsed, setCollapsed }) {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  return (
    <aside
      style={{
        width: collapsed ? "72px" : "240px",
        minHeight: "100vh",
        background: "linear-gradient(180deg, #0a1628 0%, #060d1a 100%)",
        borderRight: "1px solid #1e3a5f",
        display: "flex",
        flexDirection: "column",
        position: "fixed",
        top: 0, left: 0, bottom: 0,
        zIndex: 100,
        transition: "width 0.3s cubic-bezier(0.4,0,0.2,1)",
        overflow: "hidden",
      }}
    >
      {/* Brand */}
      <div style={{ padding: "20px 16px", borderBottom: "1px solid #1e3a5f", display: "flex", alignItems: "center", gap: "12px" }}>
        <div style={{ width: "36px", height: "36px", borderRadius: "10px", background: "linear-gradient(135deg,#0ea5e9,#38bdf8)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: "0 6px 20px rgba(14,165,233,0.4)" }}>
          <Icon d={["M9 11l3 3L22 4", "M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"]} size={18} color="white" strokeWidth={2.2} />
        </div>
        {!collapsed && (
          <div className="brand-text">
            <div style={{ fontSize: "16px", fontWeight: 800, color: "white", lineHeight: 1, fontFamily: "'Outfit',sans-serif" }}>
              TaskFlow<span style={{ background: "linear-gradient(135deg,#38bdf8,#bae6fd)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Pro</span>
            </div>
            <div style={{ fontSize: "9px", color: "rgba(186,230,253,0.5)", letterSpacing: "1px", fontFamily: "'Outfit',sans-serif" }}>WORKSPACE</div>
          </div>
        )}
        <button
          className="sidebar-toggle"
          onClick={() => setCollapsed(!collapsed)}
          style={{ marginLeft: "auto", background: "transparent", border: "none", color: "#64748b", cursor: "pointer", padding: "4px", borderRadius: "6px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}
        >
          <Icon d={collapsed ? "M9 18l6-6-6-6" : "M15 18l-6-6 6-6"} size={16} color="#64748b" />
        </button>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "16px 10px", display: "flex", flexDirection: "column", gap: "4px" }}>
        {!collapsed && <div style={{ fontSize: "10px", color: "#475569", letterSpacing: "1px", fontWeight: 600, padding: "0 6px", marginBottom: "8px", fontFamily: "'Outfit',sans-serif" }}>NAVIGATION</div>}
        {navItems.map((item) => {
          const isActive = location.pathname === item.path || (item.path === "/tasks" && location.pathname.startsWith("/tasks"));
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-link${isActive ? " active" : ""}`}
              style={{
                display: "flex", alignItems: "center", gap: "12px",
                padding: "11px 12px", borderRadius: "10px", textDecoration: "none",
                color: isActive ? "#38bdf8" : "#94a3b8",
                borderLeft: "3px solid transparent",
                fontFamily: "'Outfit',sans-serif", fontSize: "14px", fontWeight: 500,
              }}
              title={collapsed ? item.label : ""}
            >
              <Icon d={item.icon} size={18} color={isActive ? "#38bdf8" : "#94a3b8"} />
              {!collapsed && <span className="nav-label">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* User + Logout */}
      <div style={{ padding: "12px 10px", borderTop: "1px solid #1e3a5f" }}>
        {!collapsed && user && (
          <div className="user-info" style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 12px", background: "rgba(14,165,233,0.06)", borderRadius: "10px", marginBottom: "8px", border: "1px solid #1e3a5f" }}>
            <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "linear-gradient(135deg,#0ea5e9,#38bdf8)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "13px", fontWeight: 700, color: "white", flexShrink: 0 }}>
              {(user.displayName || user.email || "U")[0].toUpperCase()}
            </div>
            <div style={{ overflow: "hidden" }}>
              <div style={{ fontSize: "12px", fontWeight: 600, color: "white", fontFamily: "'Outfit',sans-serif", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user.displayName || "User"}</div>
              <div style={{ fontSize: "10px", color: "#64748b", fontFamily: "'Outfit',sans-serif", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user.email}</div>
            </div>
          </div>
        )}
        <button
          className="logout-btn"
          onClick={handleLogout}
          style={{ width: "100%", display: "flex", alignItems: "center", gap: "10px", padding: "10px 12px", background: "transparent", border: "none", borderRadius: "10px", color: "#64748b", cursor: "pointer", fontFamily: "'Outfit',sans-serif", fontSize: "14px", fontWeight: 500 }}
          title={collapsed ? "Logout" : ""}
        >
          <Icon d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" size={18} color="#64748b" />
          {!collapsed && "Logout"}
        </button>
      </div>
    </aside>
  );
}

/* ── Layout wrapper ── */
export default function Layout({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const styleEl = document.createElement("style");
    styleEl.textContent = styles;
    document.head.appendChild(styleEl);
    return () => document.head.removeChild(styleEl);
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      if (!u) navigate("/login");
      else setUser(u);
    });
    return unsub;
  }, [navigate]);

  if (!user) return (
    <div style={{ minHeight: "100vh", background: "#060d1a", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: "40px", height: "40px", border: "3px solid rgba(14,165,233,0.2)", borderTopColor: "#0ea5e9", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
    </div>
  );

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#060d1a" }}>
      <Sidebar user={user} collapsed={collapsed} setCollapsed={setCollapsed} />
      <main
        className="main-content"
        style={{ marginLeft: collapsed ? "72px" : "240px", flex: 1, minHeight: "100vh", transition: "margin-left 0.3s cubic-bezier(0.4,0,0.2,1)", padding: "32px", overflowX: "hidden" }}
      >
        {React.cloneElement(children, { user })}
      </main>
    </div>
  );
}
