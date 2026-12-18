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
  const [sending, setSending] = useState(false)
  const navigate = useNavigate()

  const submit = async (e) => {
    e.preventDefault()

    setSending(true)
    setError("")
    try {
      const user = await login(username.trim(), password)

      navigate(["student", "parent"].includes(user.role) ? "/portal" : "/")
    } catch (err) {
      setError(errMsg(err))
    } finally {
      setSending(false)
    }
  }

  return (
    <div className={styles.login_page}>
      <div className={styles.login_wrapper}>
        {/* Left branding section */}

        <section className={styles.brand_section}>
          <div className={styles.brand_content}>

            <div className={styles.brand_name}>
              {settings.schoolName || "Gurukul"}
            </div>

            <div className={styles.brand_tagline}>ज्ञानम् परमम् ध्येयम्</div>

            <div className={styles.brand_description}>
              A smarter and simpler way to manage your school, students,
              academics and everyday operations.
            </div>

            <div className={styles.brand_features}>
              <div className={styles.feature_item}>
                <span className={styles.feature_icon}>✓</span>
                <span>Student Management</span>
              </div>

              <div className={styles.feature_item}>
                <span className={styles.feature_icon}>✓</span>
                <span>Academic Management</span>
              </div>

              <div className={styles.feature_item}>
                <span className={styles.feature_icon}>✓</span>
                <span>Fees &amp; Accounts</span>
              </div>
            </div>
          </div>

        </section>

        {/* Login section */}

        <section className={styles.form_section}>
          <div className={styles.login_card}>
            <div className={styles.mobile_logo}>
            </div>

            <div className={styles.form_header}>
              <span className={styles.welcome}>Welcome back</span>

              <h1>Sign in to your account</h1>

              <p>
                Enter your credentials to continue to the Gurukul management
                system.
              </p>
            </div>

            {error && (
              <div className={styles.login_error}>
                <span className={styles.error_icon}>!</span>
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={submit} className={styles.login_form}>
              <div className={styles.field}>
                <label htmlFor="username">Username</label>

                <div className={styles.input_wrapper}>
                  <span className={styles.input_icon}>@</span>

                  <input
                    id="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter your username"
                    autoFocus
                    autoComplete="username"
                  />
                </div>
              </div>

              <div className={styles.field}>
                <label htmlFor="password">Password</label>

                <div className={styles.input_wrapper}>
                  <span className={styles.input_icon}>•</span>

                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                  />
                </div>
              </div>

              <button
                type="submit"
                className={styles.sign_in_button}
                disabled={sending}
              >
                {sending ? (
                  <>
                    <span className={styles.spinner}></span>
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In
                    <span className={styles.arrow}>→</span>
                  </>
                )}
              </button>
            </form>

            <div className={styles.security_note}>
              <span className={styles.lock_icon}>🔒</span>

              <span>Your login information is securely protected.</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
