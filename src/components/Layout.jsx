import { useEffect, useState } from "react"
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom"
import {
  GraduationCap,
  LogOut,
  Moon,
  Sun,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Building2,
} from "lucide-react"
import { useApp } from "../context/AppContext"
import { api } from "../api"
import { NAV } from "../utils/navSections"
import { TITLES } from "../utils/pagesTitle"

export default function Layout() {
  const { user, logout, settings } = useApp()
  // Controls open or collapse sidebar
  const [collapsed, setCollapsed] = useState(false)
  // toggle btw dark and light mode
  const [dark, setDark] = useState(
    () => localStorage.getItem("sms_theme") === "dark",
  )
  // badges is a object containing number of openIncidents, openTickets and openComplaints and used to show on sidebar
  const [badges, setBadges] = useState({})
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    // Only Stuffs and Teachers can see the badges
    if (!["admin", "clerk", "supervisor", "teacher"].includes(user?.role)) {
      return
    }
    api
      .get("/dashboard/stats")
      .then(({ data }) =>
        setBadges({
          openIncidents: data.openIncidents,
          openTickets: data.openTickets,
          openComplaints: data.openComplaints,
        }),
      )
      .catch(() => {})
  }, [location.pathname, user])

  // Proper dark mode: toggles a class + persists; CSS variables handle the rest
  useEffect(() => {
    localStorage.setItem("sms_theme", dark ? "dark" : "light")
  }, [dark])

  const title = TITLES[location.pathname] || "Dashboard"

  return (
    <div className={`app-shell ${collapsed ? "collapsed" : ""}`}>
      <aside className="sidebar">
        <div className="sidebar-head">
          <Building2 size={20} />
          <span className="nav-label">
            {settings.schoolName || "Demo School"}
          </span>
          <button
            className="collapse-btn"
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
          </button>
        </div>
        <div className="school-block">
          <div className="school-icon">
            <GraduationCap size={42} />
          </div>
          <div className="uname">{user?.fullName}</div>
          <div className="urole">{user?.role}</div>
        </div>
        <nav className="sidebar-nav">
          {NAV.map((sec) => {
            const items = sec.items.filter((i) => i.roles.includes(user?.role))
            if (!items.length) return null
            return (
              <div key={sec.section}>
                <div className="nav-section">{sec.section}</div>
                {items.map((i) => (
                  <NavLink
                    key={i.to}
                    to={i.to}
                    className={({ isActive }) =>
                      `nav-item ${isActive ? "active" : ""}`
                    }
                  >
                    <i.icon size={16} />
                    <span className="nav-label">{i.label}</span>
                    {i.badgeKey && badges[i.badgeKey] > 0 && (
                      <span className="nav-badge">{badges[i.badgeKey]}</span>
                    )}
                  </NavLink>
                ))}
              </div>
            )
          })}
        </nav>
        <div className="sidebar-foot">
          <button onClick={() => setDark(!dark)}>
            {dark ? <Sun size={14} /> : <Moon size={14} />}{" "}
            <span className="nav-label">
              {dark ? "Light Mode" : "Dark Mode"}
            </span>
          </button>
          <button
            className="logout-btn"
            onClick={() => {
              logout()
              navigate("/home")
            }}
          >
            <LogOut size={14} /> <span className="nav-label">Logout</span>
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar no-print">
          <div className="page-title">{title}</div>
          <div className="spacer" />
          <div className="top-right">
            <span>
              Welcome, <b>{user?.fullName}</b>
            </span>
            <button
              className="icon-btn"
              title="Refresh"
              onClick={() => window.location.reload()}
            >
              <RefreshCw size={14} />
            </button>
          </div>
        </header>
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
