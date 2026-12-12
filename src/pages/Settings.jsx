import { useEffect, useState } from "react"
import { Settings as SettingsIcon, Save, Building2 } from "lucide-react"
import { api, errMsg } from "../api"
import { useApp } from "../context/AppContext"
import { Field } from "../components/ui"

export default function Settings() {
  const { notify, settings, loadSettings } = useApp()
  const [form, setForm] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api.get("/settings").then(({ data }) =>
      setForm({
        schoolName: "",
        tagline: "",
        address: "",
        phone: "",
        email: "",
        website: "",
        timezone: "Asia/Kolkata",
        currency: "₹",
        academicYear: settings.academicYear || "",
        logoUrl: "",
        ...data,
      }),
    )
  }, [])

  if (!form) return <div className="card card-pad">Loading settings…</div>

  const save = async () => {
    setBusy(true)
    try {
      await api.put("/settings", form)
      await loadSettings()
      notify("Settings saved — theme applied")
    } catch (e) {
      notify(errMsg(e), "error")
    }
    setBusy(false)
  }

  return (
    <>
      <div className="page-head">
        <h2>
          <SettingsIcon size={20} /> Settings
        </h2>
        <div className="spacer" />
        <button className="btn btn-green" disabled={busy} onClick={save}>
          <Save size={15} /> Save Settings
        </button>
      </div>

      <div className="setting-form">
        <div className="card card-pad">
          <div className="card-title">
            <Building2 size={15} /> School Information
          </div>
          <div style={{ display: "grid", gap: 12 }}>
            <Field label="School Name" required>
              <input
                value={form.schoolName}
                onChange={(e) =>
                  setForm({ ...form, schoolName: e.target.value })
                }
              />
            </Field>
            <Field label="Tagline">
              <input
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              />
            </Field>
            <Field label="Address">
              <textarea
                rows={2}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </Field>
            <div className="form-grid">
              <Field label="Phone">
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </Field>
              <Field label="Email">
                <input
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </Field>
              <Field label="Website">
                <input
                  value={form.website}
                  onChange={(e) =>
                    setForm({ ...form, website: e.target.value })
                  }
                />
              </Field>
              <Field label="Logo URL">
                <input
                  value={form.logoUrl}
                  onChange={(e) =>
                    setForm({ ...form, logoUrl: e.target.value })
                  }
                />
              </Field>
              <Field label="Time Zone">
                <select
                  value={form.timezone}
                  onChange={(e) =>
                    setForm({ ...form, timezone: e.target.value })
                  }
                >
                  {[
                    "Asia/Kolkata",
                    "Asia/Karachi",
                    "Asia/Dubai",
                    "Asia/Singapore",
                    "Europe/London",
                    "America/New_York",
                  ].map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </Field>
              <Field label="Currency Symbol">
                <input
                  value={form.currency}
                  onChange={(e) =>
                    setForm({ ...form, currency: e.target.value })
                  }
                />
              </Field>
              <Field label="Academic Year">
                <input
                  value={form.academicYear}
                  onChange={(e) =>
                    setForm({ ...form, academicYear: e.target.value })
                  }
                />
              </Field>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
