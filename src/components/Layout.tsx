import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Activity, Bell, ClipboardList, LayoutDashboard, LogOut, PlusCircle, RadioTower, ShieldCheck } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const staff = user?.role !== "customer";
  async function handleLogout() { await logout(); navigate("/login"); }
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-icon"><RadioTower size={23}/></div><div><strong>TELEASSIST</strong><small>SERVICE DESK</small></div></div>
      <div className="nav-label">WORKSPACE</div>
      <nav>
        <NavLink to="/" end><LayoutDashboard size={18}/> Dashboard</NavLink>
        <NavLink to="/new-ticket"><PlusCircle size={18}/> Report an Issue</NavLink>
        <NavLink to="/tickets"><ClipboardList size={18}/> {staff ? "All Tickets" : "My Tickets"}</NavLink>
      </nav>
      <div className="sidebar-bottom"><div className="secure-note"><ShieldCheck size={17}/><span>Secure service portal</span></div><div className="user-mini"><div className="avatar">{user?.fullName?.charAt(0).toUpperCase()}</div><div className="user-meta"><b>{user?.fullName}</b><small>{user?.role}</small></div><button className="icon-button" title="Sign out" onClick={handleLogout}><LogOut size={17}/></button></div></div>
    </aside>
    <main className="main-area"><header className="topbar"><div className="mobile-brand"><RadioTower size={20}/> TELEASSIST</div><div className="topbar-right"><span className="online-dot"/> Service portal <span className="topbar-divider"/><div className="top-user">{user?.fullName}</div><div className="avatar small">{user?.fullName?.charAt(0).toUpperCase()}</div></div></header><div className="page-wrap"><Outlet/></div></main>
  </div>;
}