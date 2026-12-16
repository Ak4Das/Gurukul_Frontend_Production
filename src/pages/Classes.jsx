import { useEffect, useState } from "react"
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
import { useFormik } from "formik"
import { classValidationSchema } from "../schema/Classes.schema.js"

export default function Classes() {
  const { notify, settings, user } = useApp()
  const { students } = useLookups(["students"])
  const [rows, setRows] = useState([])
  const [modal, setModal] = useState(null)
  const [confirmDel, setConfirmDel] = useState(null)
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const canWrite = ["admin", "clerk", "supervisor"].includes(user?.role)

  const EMPTY = {
    name: "",
    section: "A",
    academicYear: settings.academicYear || "",
    capacity: 30,
    room: "",
    status: "active",
  }

  const load = () => api.get("/classes").then(({ data }) => setRows(data))
  useEffect(() => {
    load()
  }, [])

  useEffect(() => {
    if (params.get("add")) {
      setModal({ type: "form" })
    }
  }, [params])

  const formik = useFormik({
    initialValues: {
      ...EMPTY,
      ...(modal?.data || {}),
      academicYear: modal?.data?.academicYear || settings.academicYear || "",
    },
    validationSchema: classValidationSchema,
    enableReinitialize: true,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        if (modal.data?._id) {
          await api.put(`/classes/${modal.data._id}`, values)
        } else {
          await api.post("/classes", values)
        }
        notify("Class saved")
        setModal(null)
        load()
      } catch (e) {
        notify(errMsg(e), "error")
      } finally {
        setSubmitting(false)
      }
    },
  })

  const {
    values,
    errors,
    touched,
    handleChange,
    handleBlur,
    isSubmitting,
    submitForm,
  } = formik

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
            onClick={() => navigate(`/students?classId=${r._id}`)}
          >
            <Users size={15} />
          </button>
          {canWrite && (
            <button
              className={`${styles.act_edit}`}
              title="Edit"
              onClick={() => {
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
                type="button"
                className={`${styles.btn} ${styles.btn_green}`}
                onClick={submitForm}
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? "Saving..."
                  : modal.data
                    ? "Update Class"
                    : "Add Class"}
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
                name="name"
                value={values.name}
                placeholder="e.g. Class 1"
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {touched.name && errors.name && (
                <span className="small error-text"> {errors.name} </span>
              )}
            </Field>
            <Field label="Section">
              <select
                name="section"
                value={values.section}
                onChange={handleChange}
                onBlur={handleBlur}
              >
                {["A", "B", "C", "D", "E"].map((section) => (
                  <option key={section} value={section}>
                    {section}
                  </option>
                ))}
              </select>
              {touched.section && errors.section && (
                <span className="small error-text"> {errors.section} </span>
              )}
            </Field>
            <Field label="Academic Year" required>
              <input
                name="academicYear"
                value={values.academicYear}
                placeholder="e.g. 2026-27"
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {touched.academicYear && errors.academicYear && (
                <span className="small error-text">{errors.academicYear}</span>
              )}
            </Field>
            <Field label="Capacity" required>
              <input
                type="number"
                name="capacity"
                value={values.capacity}
                onChange={handleChange}
                onBlur={handleBlur}
                min="1"
              />
              {touched.capacity && errors.capacity && (
                <span className="small error-text"> {errors.capacity} </span>
              )}
            </Field>
            <Field label="Room" required>
              <input
                name="room"
                value={values.room}
                placeholder="e.g. Room 101"
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {touched.room && errors.room && (
                <span className="small error-text"> {errors.room} </span>
              )}
            </Field>
            <Field label="Status">
              <select
                name="status"
                value={values.status}
                onChange={handleChange}
                onBlur={handleBlur}
              >
                <option value="active">active</option>
                <option value="archived">archived</option>
              </select>
              {touched.status && errors.status && (
                <span className="small error-text"> {errors.status} </span>
              )}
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
