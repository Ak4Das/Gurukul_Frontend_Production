import { useEffect, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { BookOpen, Plus, Pencil, Trash2 } from "lucide-react"
import { api, errMsg } from "../api"
import { useApp } from "../context/AppContext"
import { useLookups } from "../hooks/useLookups"
import { DataTable, Field, Modal, Badge, Confirm } from "../components/ui"
import { useFormik } from "formik"
import { subjectValidationSchema } from "../schema/Subjects.model"

const EMPTY = {
  name: "",
  code: "",
  category: "Core",
  maxMarks: 100,
  passingMarks: 33,
  classIds: [],
}

export default function Subjects() {
  const { notify, user } = useApp()
  const { classes } = useLookups(["classes"])

  const [rows, setRows] = useState([])
  const [modal, setModal] = useState(null)
  const [confirmDel, setConfirmDel] = useState(null)

  const [params] = useSearchParams()

  const canWrite = ["admin", "clerk", "supervisor"].includes(user?.role)

  const load = () => api.get("/subjects").then(({ data }) => setRows(data))

  useEffect(() => {
    load()
  }, [])

  useEffect(() => {
    if (params.get("add")) {
      setModal({ type: "form" })
    }
  }, [params])

  const formik = useFormik({
    initialValues: EMPTY,
    validationSchema: subjectValidationSchema,
    enableReinitialize: true,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        if (modal?.data?._id) {
          await api.put(`/subjects/${modal.data._id}`, values)

          notify("Subject updated")
        } else {
          await api.post("/subjects", values)

          notify("Subject added")
        }

        setModal(null)

        formik.resetForm()

        load()
      } catch (e) {
        notify(errMsg(e), "error")
      } finally {
        setSubmitting(false)
      }
    },
  })

  const openAddModal = () => {
    formik.resetForm({
      values: EMPTY,
    })

    setModal({ type: "form" })
  }

  const openEditModal = (subject) => {
    formik.setValues({
      name: subject.name || "",
      code: subject.code || "",
      category: subject.category || "Core",
      maxMarks: subject.maxMarks ?? 100,
      passingMarks: subject.passingMarks ?? 33,
      classIds: subject.classIds || [],
    })

    setModal({
      type: "form",
      data: subject,
    })
  }

  const closeModal = () => {
    setModal(null)
    formik.resetForm({
      values: EMPTY,
    })
  }

  const columns = [
    {
      key: "name",
      label: "Subject",
      render: (r) => <b>{r.name}</b>,
    },
    {
      key: "code",
      label: "Code",
      render: (r) => <span className="mono">{r.code}</span>,
    },
    {
      key: "maxMarks",
      label: "Max Marks",
    },
    {
      key: "passingMarks",
      label: "Passing Marks",
    },
    {
      label: "Assigned Classes",
      value: (r) => (r.classIds || []).length,
      render: (r) => (
        <div
          style={{
            display: "flex",
            gap: 4,
            flexWrap: "wrap",
          }}
        >
          {(r.classIds || []).map((id) => {
            const c = classes.find((x) => x._id === id)

            return c ? (
              <Badge
                key={id}
                value={`${c.name} ${c.section}`}
                color="bg-blue"
              />
            ) : null
          })}

          {!(r.classIds || []).length && <span className="muted">None</span>}
        </div>
      ),
    },
    {
      label: "Actions",
      sortable: false,
      render: (r) => (
        <div className="row-actions">
          {canWrite && (
            <button
              className="act-edit"
              title="Edit"
              onClick={() => openEditModal(r)}
            >
              <Pencil size={15} />
            </button>
          )}

          {user?.role === "admin" && (
            <button
              className="act-del"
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
      <div className="page-head">
        <h2>
          <BookOpen size={20} /> Subjects Management
        </h2>

        <div className="spacer" />

        {canWrite && (
          <button className="btn btn-green" onClick={openAddModal}>
            <Plus size={15} /> Add Subject
          </button>
        )}
      </div>

      <DataTable columns={columns} rows={rows} />

      {modal?.type === "form" && (
        <Modal
          title={modal.data ? "Edit Subject" : "Add Subject"}
          icon={BookOpen}
          onClose={closeModal}
          footer={
            <>
              <button
                type="button"
                className="btn btn-gray"
                onClick={closeModal}
                disabled={formik.isSubmitting}
              >
                Cancel
              </button>

              <button
                type="button"
                className="btn btn-green"
                onClick={formik.handleSubmit}
                disabled={formik.isSubmitting}
              >
                {formik.isSubmitting
                  ? "Saving..."
                  : modal.data
                    ? "Update"
                    : "Add Subject"}
              </button>
            </>
          }
        >
          <div className="form-grid">
            <Field label="Subject Name" required>
              <input
                name="name"
                value={formik.values.name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="e.g. Mathematics"
              />

              {formik.touched.name && formik.errors.name && (
                <span className="small error">{formik.errors.name}</span>
              )}
            </Field>

            <Field label="Subject Code" required>
              <input
                name="code"
                value={formik.values.code}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="e.g. MATH-01"
              />

              {formik.touched.code && formik.errors.code && (
                <span className="small error">{formik.errors.code}</span>
              )}
            </Field>

            <Field label="Category" required>
              <select
                name="category"
                value={formik.values.category}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              >
                <option value="Core">Core</option>
                <option value="Elective">Elective</option>
                <option value="Vocational">Vocational</option>
                <option value="Extracurricular">Extracurricular</option>
                <option value="General">General</option>
              </select>

              {formik.touched.category && formik.errors.category && (
                <span className="small error">{formik.errors.category}</span>
              )}
            </Field>

            <Field label="Max Marks" required>
              <input
                type="number"
                name="maxMarks"
                min="1"
                value={formik.values.maxMarks}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />

              {formik.touched.maxMarks && formik.errors.maxMarks && (
                <span className="small error">{formik.errors.maxMarks}</span>
              )}
            </Field>

            <Field label="Passing Marks" required>
              <input
                type="number"
                name="passingMarks"
                min="0"
                value={formik.values.passingMarks}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />

              {formik.touched.passingMarks && formik.errors.passingMarks && (
                <span className="small error">
                  {formik.errors.passingMarks}
                </span>
              )}
            </Field>

            <Field label="Assign to Classes" required full>
              <select
                name="classIds"
                multiple
                value={formik.values.classIds}
                onChange={(e) => {
                  const selectedClassIds = Array.from(
                    e.target.selectedOptions,
                    (option) => option.value,
                  )

                  formik.setFieldValue("classIds", selectedClassIds)
                }}
                onBlur={() => formik.setFieldTouched("classIds", true)}
                style={{
                  minHeight: 120,
                }}
              >
                {classes.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name} {c.section} ({c.academicYear})
                  </option>
                ))}
              </select>

              {formik.touched.classIds && formik.errors.classIds && (
                <span className="small error">{formik.errors.classIds}</span>
              )}
            </Field>
          </div>
        </Modal>
      )}

      {confirmDel && (
        <Confirm
          message={`Delete subject "${confirmDel.name}"?`}
          onNo={() => setConfirmDel(null)}
          onYes={async () => {
            try {
              await api.delete(`/subjects/${confirmDel._id}`)

              notify("Subject deleted")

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
