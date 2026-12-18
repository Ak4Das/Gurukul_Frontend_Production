import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useApp } from "../context/AppContext"
import { errMsg } from "../api"
import styles from "../style/Login.module.css"

export default function Login() {
  const { login, settings } = useApp()
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError("")
    try {
      const user = await login(username.trim(), password)
      navigate(["student", "parent"].includes(user.role) ? "/portal" : "/")
    } catch (err) {
      setError(errMsg(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      className={`${styles.login_page}`}
      style={{ flex: 1, minHeight: "calc(100vh - 160px)" }}
    >
      <div className={`${styles.login_card}`}>
        <h1>{settings.schoolName || "Gurukul"}</h1>
        <div className={`${styles.sub}`}>
          School Management System — Sign in to continue
        </div>
        {error && <div className={`${styles.login_error}`}>{error}</div>}
        <form onSubmit={submit} style={{ display: "grid", gap: 13 }}>
          <div className={`${styles.field}`}>
            <label>Username</label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. admin"
              autoFocus
            />
          </div>
          <div className={`${styles.field}`}>
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>
          <button
            className={`${styles.btn} ${styles.btn_navy}`}
            disabled={busy}
            style={{ justifyContent: "center", padding: 11 }}
          >
            {busy ? "Signing in…" : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  )
}
