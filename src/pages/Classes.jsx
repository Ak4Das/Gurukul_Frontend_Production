import { useEffect, useMemo, useState } from "react"
import { useSearchParams } from "react-router-dom"
import {
  School,
  Plus,
  Pencil,
  Trash2,
  CalendarRange,
  Users,
} from "lucide-react"
import { useNavigate } from "react-router-dom"
import { api, errMsg } from "../api"
import { useApp } from "../context/AppContext"
import { useLookups } from "../hooks/useLookups"
import { DataTable, Field, Modal, Badge, Confirm } from "../components/ui"
import styles from "../style/Classes.module.css"

const EMPTY = {
  name: "",
  section: "A",
  academicYear: "2024-2025",
  capacity: 30,
  room: "",
  classTeacherId: "",
  status: "active",
}

export default function Classes() {
  const { notify, user } = useApp()
  const { teachers, students } = useLookups(["teachers", "students"])
  const [rows, setRows] = useState([])
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [confirmDel, setConfirmDel] = useState(null)
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const canWrite = ["admin", "clerk", "supervisor"].includes(user?.role)

  const load = () => api.get("/classes").then(({ data }) => setRows(data))
  useEffect(() => {
    load()
  }, [])
  useEffect(() => {
    if (params.get("add")) {
      setForm(EMPTY)
      setModal({ type: "form" })
    }
  }, [params])

  const save = async () => {
    try {
      if (modal.data?._id) await api.put(`/classes/${modal.data._id}`, form)
      else await api.post("/classes", form)
      notify("Class saved")
      setModal(null)
      load()
    } catch (e) {
      notify(errMsg(e), "error")
    }
  }

  const teacherName = (id) =>
    teachers.find((t) => t._id === id)?.fullName || "—"
  const strength = (id) =>
    students.filter((s) => s.classId === id && s.status === "active").length

  const columns = [
    {
      key: "name",
      label: "Class",
      render: (r) => (
        <b>
          {r.name} {r.section}
        </b>
      ),
      exportValue: (r) => `${r.name} ${r.section}`,
    },
    {
      key: "academicYear",
      label: "Academic Year",
      render: (r) => <Badge value={r.academicYear} color="bg-blue" />,
    },
    { key: "room", label: "Location / Room" },
    { key: "capacity", label: "Capacity" },
    {
      label: "Strength",
      value: (r) => strength(r._id),
      render: (r) => {
        const n = strength(r._id)
        return (
          <span className={n >= r.capacity ? `${styles.txt_red}` : ""}>
            <b>{n}</b> / {r.capacity}
          </span>
        )
      },
    },
    {
      key: "classTeacherId",
      label: "Class Teacher",
      value: (r) => teacherName(r.classTeacherId),
    },
    {
      key: "status",
      label: "Status",
      render: (r) => <Badge value={r.status} />,
    },
    {
      label: "Actions",
      sortable: false,
      noExport: true,
      render: (r) => (
        <div className={`${styles.row_actions}`}>
          <button
            className={`${styles.act_view}`}
            title="View timetable"
            onClick={() => navigate(`/timetable?classId=${r._id}`)}
          >
            <CalendarRange size={15} />
          </button>
          <button
            className={`${styles.act_green}`}
            title="View students"
            onClick={() => navigate(`/students`)}
          >
            <Users size={15} />
          </button>
          {canWrite && (
            <button
              className={`${styles.act_edit}`}
              title="Edit"
              onClick={() => {
                setForm({ ...EMPTY, ...r })
                setModal({ type: "form", data: r })
              }}
            >
              <Pencil size={15} />
            </button>
          )}
          {user?.role === "admin" && (
            <button
              className={`${styles.act_del}`}
              title="Delete"
              onClick={() => setConfirmDel(r)}
            >
              <Trash2 size={15} />
            </button>
          )}
        </div>
      ),
    },
  ]

  return (
    <>
      <div className={`${styles.page_head}`}>
        <h2>
          <School size={20} /> Classes & Sections
        </h2>
        <div className={`${styles.spacer}`} />
        {canWrite && (
          <button
            className={`${styles.btn} ${styles.btn_green}`}
            onClick={() => {
              setForm(EMPTY)
              setModal({ type: "form" })
            }}
          >
            <Plus size={15} /> Add Class
          </button>
        )}
      </div>

      <DataTable columns={columns} rows={rows} />

      {modal?.type === "form" && (
        <Modal
          title={modal.data ? "Edit Class" : "Add Class"}
          icon={School}
          onClose={() => setModal(null)}
          footer={
            <>
              <button
                className={`${styles.btn} ${styles.btn_gray}`}
                onClick={() => setModal(null)}
              >
                Cancel
              </button>
              <button
                className={`${styles.btn} ${styles.btn_green}`}
                onClick={save}
              >
                {modal.data ? "Update Class" : "Add Class"}
              </button>
            </>
          }
        >
          <div className={`${styles.form_grid}`}>
            <Field
              label="Class Name"
              required
              hint="Class + Section + Year must be unique"
            >
              <input
                value={form.name}
                placeholder="e.g. Class 1"
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </Field>
            <Field label="Section" required>
              <select
                value={form.section}
                onChange={(e) => setForm({ ...form, section: e.target.value })}
              >
                {["A", "B", "C", "D", "E"].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </Field>
            <Field label="Academic Year" required>
              <input
                value={form.academicYear}
                onChange={(e) =>
                  setForm({ ...form, academicYear: e.target.value })
                }
              />
            </Field>
            <Field label="Capacity">
              <input
                type="number"
                value={form.capacity}
                onChange={(e) =>
                  setForm({ ...form, capacity: +e.target.value })
                }
              />
            </Field>
            <Field label="Location / Room">
              <input
                value={form.room}
                placeholder="e.g. Room 101"
                onChange={(e) => setForm({ ...form, room: e.target.value })}
              />
            </Field>
            <Field label="Class Teacher">
              <select
                value={form.classTeacherId}
                onChange={(e) =>
                  setForm({ ...form, classTeacherId: e.target.value })
                }
              >
                <option value="">Select teacher…</option>
                {teachers.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.fullName}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Status">
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option>active</option>
                <option>archived</option>
              </select>
            </Field>
          </div>
        </Modal>
      )}

      {confirmDel && (
        <Confirm
          message={`Delete class "${confirmDel.name} ${confirmDel.section} (${confirmDel.academicYear})"?`}
          onNo={() => setConfirmDel(null)}
          onYes={async () => {
            try {
              await api.delete(`/classes/${confirmDel._id}`)
              notify("Class deleted")
              load()
            } catch (e) {
              notify(errMsg(e), "error")
            }
            setConfirmDel(null)
          }}
        />
      )}
    </>
  )
}
