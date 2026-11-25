import { useEffect, useState } from "react"
import { UserCheck, Save, CopyCheck, CheckCheck, XCircle } from "lucide-react"
import { api, errMsg } from "../api"
import { useApp } from "../context/AppContext"
import { useLookups } from "../hooks/useLookups"
import { Field, Badge } from "../components/ui"
import styles from "../style/Attendence.module.css"

const STATUSES = [
  { key: "present", label: "P", title: "Present" },
  { key: "absent", label: "A", title: "Absent" },
  { key: "late", label: "L", title: "Late" },
  { key: "halfday", label: "H", title: "Half-day" },
  { key: "leave", label: "LV", title: "Leave" },
]

export default function Attendance() {
  const { notify } = useApp()
  const { classes } = useLookups(["classes"])
  const [classId, setClassId] = useState("")
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [sheet, setSheet] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!classId || !date) {
      setSheet(null)
      return
    }
    api
      .get("/attendance", { params: { classId, date } })
      .then(({ data }) => setSheet(data))
      .catch((e) => notify(errMsg(e), "error"))
  }, [classId, date])

  const setStatus = (studentId, status) => {
    setSheet((s) => ({
      ...s,
      records: s.records.map((r) =>
        r.studentId === studentId ? { ...r, status } : r,
      ),
    }))
  }

  const markAll = (status) =>
    setSheet((s) => ({
      ...s,
      records: s.records.map((r) => ({ ...r, status })),
    }))

  const copyYesterday = async () => {
    const d = new Date(date)
    d.setDate(d.getDate() - 1)
    const fromDate = d.toISOString().slice(0, 10)
    try {
      const { data } = await api.get("/attendance/copy", {
        params: { classId, fromDate },
      })
      setSheet((s) => ({
        ...s,
        records: s.records.map((r) => {
          const prev = data.records.find((x) => x.studentId === r.studentId)
          return prev ? { ...r, status: prev.status } : r
        }),
      }))
      notify(`Copied attendance from ${fromDate}`)
    } catch (e) {
      notify(errMsg(e), "error")
    }
  }

  const save = async () => {
    setBusy(true)
    try {
      await api.post("/attendance", {
        classId,
        date,
        records: sheet.records.map((r) => ({
          studentId: r.studentId,
          status: r.status || "present",
        })),
      })
      notify("Attendance saved successfully")
      setSheet((s) => ({ ...s, saved: true }))
    } catch (e) {
      notify(errMsg(e), "error")
    }
    setBusy(false)
  }

  const counts = {}
  for (const r of sheet?.records || [])
    if (r.status) counts[r.status] = (counts[r.status] || 0) + 1

  return (
    <>
      <div className={`${styles.page_head}`}>
        <h2>
          <UserCheck size={20} /> Attendance
        </h2>
      </div>

      <div className={`${styles.filter_card}`}>
        <div className={`${styles.filter_grid}`}>
          <Field label="Class" required>
            <select
              value={classId}
              onChange={(e) => setClassId(e.target.value)}
            >
              <option value="">Select class…</option>
              {classes
                .filter((c) => c.status === "active")
                .map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name} {c.section} ({c.academicYear})
                  </option>
                ))}
            </select>
          </Field>
          <Field label="Date" required>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </Field>
          <div className={`${styles.field}`}>
            <label>&nbsp;</label>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button
                className={`${styles.btn} ${styles.btn_sm} ${styles.btn_green}`}
                disabled={!sheet}
                onClick={() => markAll("present")}
              >
                <CheckCheck size={14} /> Mark All Present
              </button>
              <button
                className={`${styles.btn} ${styles.btn_sm} ${styles.btn_red}`}
                disabled={!sheet}
                onClick={() => markAll("absent")}
              >
                <XCircle size={14} /> Mark All Absent
              </button>
              <button
                className={`${styles.btn} ${styles.btn_sm} ${styles.btn_blue}`}
                disabled={!sheet}
                onClick={copyYesterday}
              >
                <CopyCheck size={14} /> Copy from Yesterday
              </button>
            </div>
          </div>
        </div>
      </div>

      {!sheet && (
        <div className={`${styles.card} ${styles.card_pad} ${styles.muted}`}>
          Select a class and date to load the attendance sheet.
        </div>
      )}

      {sheet && (
        <div className={`${styles.table_card}`}>
          <div className={`${styles.table_toolbar}`}>
            {sheet.saved && (
              <Badge
                value="Already saved — editing will overwrite"
                color="bg-yellow"
              />
            )}
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {STATUSES.map((s) => (
                <Badge
                  key={s.key}
                  value={`${s.title}: ${counts[s.key] || 0}`}
                  color={
                    {
                      present: "bg-green",
                      absent: "bg-red",
                      late: "bg-yellow",
                      halfday: "bg-blue",
                      leave: "bg-purple",
                    }[s.key]
                  }
                />
              ))}
            </div>
            <div className={`${styles.spacer}`} />
            <button
              className={`${styles.btn} ${styles.btn_green}`}
              disabled={busy || sheet.records.length === 0}
              onClick={save}
            >
              <Save size={15} /> {busy ? "Saving…" : "Save Attendance"}
            </button>
          </div>
          <div className={`${styles.table_wrap}`}>
            <table className={`${styles.data_table}`}>
              <thead>
                <tr>
                  <th>Roll</th>
                  <th>Adm #</th>
                  <th>Student</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {sheet.records.length === 0 && (
                  <tr className={`${styles.empty_row}`}>
                    <td colSpan={4}>No active students in this class</td>
                  </tr>
                )}
                {sheet.records.map((r) => (
                  <tr key={r.studentId}>
                    <td>{r.rollNo || "—"}</td>
                    <td className={`${styles.mono}`}>{r.admissionNo}</td>
                    <td>
                      <b>{r.name}</b>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 5 }}>
                        {STATUSES.map((s) => (
                          <button
                            key={s.key}
                            title={s.title}
                            className={`${styles.att_btn} ${r.status === s.key ? styles[`on_${s.key}`] : ""}`}
                            onClick={() => setStatus(r.studentId, s.key)}
                          >
                            {s.label}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  )
}
