import { useState } from "react"
import { CircleUser, Save, KeyRound } from "lucide-react"
import { api, errMsg } from "../api"
import { useApp } from "../context/AppContext"
import { Field, Badge } from "../components/ui"
import styles from "../style/Account.module.css"

export default function Account() {
  const { user, setUser, notify } = useApp()
  const [form, setForm] = useState({
    fullName: user?.fullName || "",
    email: user?.email || "",
    mobile: user?.mobile || "",
    gender: user?.gender || "Male",
    address: user?.address || "",
  })
  const [pwd, setPwd] = useState({
    currentPassword: "",
    newPassword: "",
    confirm: "",
  })

  const saveProfile = async () => {
    try {
      const { data } = await api.put("/auth/me", form)
      const updated = { ...user, ...data }
      localStorage.setItem("sms_user", JSON.stringify(updated))
      setUser(updated)
      notify("Profile updated")
    } catch (e) {
      notify(errMsg(e), "error")
    }
  }

  const changePassword = async () => {
    if (pwd.newPassword !== pwd.confirm)
      return notify("New passwords do not match", "error")
    try {
      await api.post("/auth/change-password", pwd)
      notify("Password changed successfully")
      setPwd({ currentPassword: "", newPassword: "", confirm: "" })
    } catch (e) {
      notify(errMsg(e), "error")
    }
  }

  return (
    <>
      <div className={`${styles.page_head}`}>
        <h2>
          <CircleUser size={20} /> My Account
        </h2>
      </div>
      <div className={`${styles.grid_2}`}>
        <div className={`${styles.card} ${styles.card_pad}`}>
          <div className={`${styles.card_title}`}>
            <CircleUser size={15} /> Profile
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginBottom: 16,
            }}
          >
            <div
              className={`${styles.login_logo}`}
              style={{ margin: 0, width: 54, height: 54, fontSize: 20 }}
            >
              {(user?.fullName || "U")
                .split(" ")
                .map((w) => w[0])
                .slice(0, 2)
                .join("")}
            </div>
            <div>
              <b>{user?.fullName}</b>{" "}
              <Badge value={user?.role} color="bg-navy" />
              <div className={`${styles.small} ${styles.muted}`}>
                @{user?.username}
              </div>
            </div>
          </div>
          <div style={{ display: "grid", gap: 12 }}>
            <Field label="Full Name">
              <input
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
            </Field>
            <Field label="Email">
              <input
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </Field>
            <Field label="Mobile">
              <input
                value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value })}
              />
            </Field>
            <Field label="Gender">
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
              >
                <option>Male</option>
                <option>Female</option>
              </select>
            </Field>
            <Field label="Address">
              <input
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </Field>
            <button
              className={`${styles.btn} ${styles.btn_green}`}
              onClick={saveProfile}
            >
              <Save size={15} /> Save Profile
            </button>
          </div>
        </div>
        <div className={`${styles.card} ${styles.card_pad}`}>
          <div className={`${styles.card_title}`}>
            <KeyRound size={15} /> Change Password
          </div>
          <div style={{ display: "grid", gap: 12 }}>
            <Field label="Current Password">
              <input
                type="password"
                value={pwd.currentPassword}
                onChange={(e) =>
                  setPwd({ ...pwd, currentPassword: e.target.value })
                }
              />
            </Field>
            <Field label="New Password" hint="At least 6 characters">
              <input
                type="password"
                value={pwd.newPassword}
                onChange={(e) =>
                  setPwd({ ...pwd, newPassword: e.target.value })
                }
              />
            </Field>
            <Field label="Confirm New Password">
              <input
                type="password"
                value={pwd.confirm}
                onChange={(e) => setPwd({ ...pwd, confirm: e.target.value })}
              />
            </Field>
            <button
              className={`${styles.btn} ${styles.btn_navy}`}
              onClick={changePassword}
            >
              <KeyRound size={15} /> Change Password
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
