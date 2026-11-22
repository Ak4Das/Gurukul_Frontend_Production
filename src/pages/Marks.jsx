import { useEffect, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { Award, Save, Send, Lock, Printer } from "lucide-react"
import { api, errMsg } from "../api"
import { useApp } from "../context/AppContext"
import { useLookups } from "../hooks/useLookups"
import { Field, Badge } from "../components/ui"
import styles from "../style/Marks.module.css"

export default function Marks() {
  const { notify, user } = useApp()
  const { classes, subjects } = useLookups(["classes", "subjects"])
  const [exams, setExams] = useState([])
  const [examId, setExamId] = useState("")
  const [classId, setClassId] = useState("")
  const [subjectId, setSubjectId] = useState("")
  const [sheet, setSheet] = useState(null)
  const [busy, setBusy] = useState(false)
  const [params] = useSearchParams()

  useEffect(() => {
    api.get("/exams").then(({ data }) => setExams(data))
    const pre = params.get("examId")
    if (pre) setExamId(pre)
  }, [])

  useEffect(() => {
    if (!examId || !classId || !subjectId) {
      setSheet(null)
      return
    }
    api
      .get(`/exams/${examId}/marks`, { params: { classId, subjectId } })
      .then(({ data }) => setSheet(data))
      .catch((e) => notify(errMsg(e), "error"))
  }, [examId, classId, subjectId])

  const classSubjects = subjects.filter(
    (s) => !s.classIds?.length || s.classIds.includes(classId),
  )
  const locked =
    sheet &&
    ["locked", "published"].includes(sheet.status) &&
    user?.role === "teacher"

  const setMark = (studentId, marks) => {
    const max = sheet.subject?.maxMarks || 100
    if (marks !== "" && (Number(marks) < 0 || Number(marks) > max)) return
    setSheet((s) => ({
      ...s,
      entries: s.entries.map((e) =>
        e.studentId === studentId ? { ...e, marks } : e,
      ),
    }))
  }

  const save = async (action) => {
    setBusy(true)
    try {
      const { data } = await api.post(`/exams/${examId}/marks`, {
        classId,
        subjectId,
        action,
        entries: sheet.entries.map((e) => ({
          studentId: e.studentId,
          marks: e.marks,
        })),
      })
      setSheet((s) => ({
        ...s,
        status: data.status,
        entries: s.entries.map((e) => {
          const g = data.entries.find((x) => x.studentId === e.studentId)
          return g ? { ...e, grade: g.grade } : e
        }),
      }))
      notify(
        action === "draft"
          ? "Draft saved"
          : action === "submitted"
            ? "Marks submitted for publishing"
            : "Marks locked",
      )
    } catch (e) {
      notify(errMsg(e), "error")
    }
    setBusy(false)
  }

  const printSheet = () => {
    const exam = exams.find((e) => e._id === examId)
    const klass = classes.find((c) => c._id === classId)
    const w = window.open("", "_blank")
    w.document.write(`<html><head><title>Mark Sheet</title><style>
      body{font-family:Segoe UI,sans-serif;padding:30px;color:#1e293b}
      h1{font-size:20px} h3{color:#475569;font-weight:500;margin:4px 0 18px}
      table{width:100%;border-collapse:collapse;font-size:13px}
      th{background:#0f2248;color:#fff;padding:8px 10px;text-align:left}
      td{border-bottom:1px solid #e2e8f0;padding:7px 10px}
    </style></head><body>
      <h1>${exam?.name || ""} — Mark Sheet</h1>
      <h3>${klass ? `${klass.name} ${klass.section} (${klass.academicYear})` : ""} · ${sheet.subject?.name} (Max: ${sheet.subject?.maxMarks})</h3>
      <table><thead><tr><th>Roll</th><th>Adm #</th><th>Student</th><th>Marks</th><th>Grade</th></tr></thead><tbody>
      ${sheet.entries.map((e) => `<tr><td>${e.rollNo || ""}</td><td>${e.admissionNo}</td><td>${e.name}</td><td>${e.marks ?? "—"} / ${sheet.subject?.maxMarks}</td><td>${e.grade}</td></tr>`).join("")}
      </tbody></table></body></html>`)
    w.document.close()
    setTimeout(() => w.print(), 300)
  }

  return (
    <>
      <div className={`${styles.page_head}`}>
        <h2>
          <Award size={20} /> Results / Marks Entry
        </h2>
      </div>

      <div className={`${styles.filter_card}`}>
        <div className={`${styles.filter_grid}`}>
          <Field label="Exam" required>
            <select value={examId} onChange={(e) => setExamId(e.target.value)}>
              <option value="">Select exam…</option>
              {exams.map((x) => (
                <option key={x._id} value={x._id}>
                  {x.name} ({x.academicYear})
                </option>
              ))}
            </select>
          </Field>
          <Field label="Class" required>
            <select
              value={classId}
              onChange={(e) => {
                setClassId(e.target.value)
                setSubjectId("")
              }}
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
          <Field label="Subject" required>
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              disabled={!classId}
            >
              <option value="">Select subject…</option>
              {classSubjects.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name} (Max {s.maxMarks})
                </option>
              ))}
            </select>
          </Field>
        </div>
      </div>

      {!sheet && (
        <div className={`${styles.card} ${styles.card_pad} ${styles.muted}`}>
          Select an exam, class and subject to enter marks. Grades are
          calculated automatically.
        </div>
      )}

      {sheet && (
        <div className={`${styles.table_card}`}>
          <div className={`${styles.table_toolbar}`}>
            <Badge value={sheet.status} />
            {locked && (
              <Badge
                value="Locked — contact admin for changes"
                color="bg-red"
              />
            )}
            <div className={`${styles.spacer}`} />
            <button
              className={`${styles.btn} ${styles.btn_sm} ${styles.btn_blue}`}
              onClick={printSheet}
            >
              <Printer size={14} /> Print A4
            </button>
            <button
              className={`${styles.btn} ${styles.btn_sm} ${styles.btn_gray}`}
              disabled={busy || locked}
              onClick={() => save("draft")}
            >
              <Save size={14} /> Save Draft
            </button>
            <button
              className={`${styles.btn} ${styles.btn_sm} ${styles.btn_navy}`}
              disabled={busy || locked}
              onClick={() => save("submitted")}
            >
              <Send size={14} /> Submit
            </button>
            <button
              className={`${styles.btn} ${styles.btn_sm} ${styles.btn_orange}`}
              disabled={busy || locked}
              onClick={() => save("locked")}
            >
              <Lock size={14} /> Lock
            </button>
          </div>
          <div className={`${styles.table_wrap}`}>
            <table className={`${styles.data_table}`}>
              <thead>
                <tr>
                  <th>Roll</th>
                  <th>Adm #</th>
                  <th>Student</th>
                  <th>Marks (out of {sheet.subject?.maxMarks})</th>
                  <th>Grade</th>
                </tr>
              </thead>
              <tbody>
                {sheet.entries.length === 0 && (
                  <tr className={`${styles.empty_row}`}>
                    <td colSpan={5}>No active students in this class</td>
                  </tr>
                )}
                {sheet.entries.map((e) => (
                  <tr key={e.studentId}>
                    <td>{e.rollNo || "—"}</td>
                    <td className={`${styles.mono}`}>{e.admissionNo}</td>
                    <td>
                      <b>{e.name}</b>
                    </td>
                    <td>
                      <input
                        type="number"
                        min="0"
                        max={sheet.subject?.maxMarks}
                        value={e.marks}
                        disabled={locked}
                        onChange={(ev) => setMark(e.studentId, ev.target.value)}
                        style={{
                          width: 90,
                          border: "1px solid var(--border)",
                          borderRadius: 6,
                          padding: "6px 9px",
                        }}
                      />
                    </td>
                    <td>
                      <Badge
                        value={e.grade}
                        color={
                          e.grade === "F"
                            ? "bg-red"
                            : e.grade === "-"
                              ? "bg-gray"
                              : "bg-green"
                        }
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className={`${styles.small} ${styles.muted} ${styles.mt}`}>
            Save Draft → keep editing later · Submit → ready for admin
            publishing · Lock → freeze entries. Only Admin can Publish from the
            Exams page.
          </p>
        </div>
      )}
    </>
  )
}
