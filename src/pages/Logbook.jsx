import { useEffect, useState } from "react"
import { Plus, Pencil, Trash2, BookMarked } from "lucide-react"
import { useFormik } from "formik"
import { api, errMsg } from "../api"
import { useApp } from "../context/AppContext"
import { DataTable, Field, Modal, Confirm } from "../components/ui"
import { useLookups, className } from "../hooks/useLookups"
import { logbookValidationSchema } from "../schema/Logbook.schema"

const STAFF_TEACHER = ["admin", "clerk", "supervisor", "teacher"]

export function Logbook() {
  const lookups = useLookups(["classes", "subjects"])
  const { notify, user } = useApp()
  const [rows, setRows] = useState([])
  const [modal, setModal] = useState(null)
  const [confirmDel, setConfirmDel] = useState(null)

  const canWrite = STAFF_TEACHER.includes(user?.role)

  const load = () => {
    api
      .get("/logbook")
      .then(({ data }) => setRows(data))
      .catch((e) => notify(errMsg(e), "error"))
  }

  useEffect(() => {
    load()
  }, [])

  const initialValues = {
    date: new Date().toISOString().slice(0, 10),
    teacherName: user?.fullName || "",
    classId: "",
    subjectId: "",
    topicCovered: "",
    homeworkGiven: "",
    remarks: "",
  }

  const formik = useFormik({
    initialValues,
    validationSchema: logbookValidationSchema,
    enableReinitialize: true,
    onSubmit: async (values, action) => {
      try {
        const payload = {
          ...values,

          postedBy: user?.fullName,
        }
        if (modal?.data?._id) {
          await api.put(`/logbook/${modal.data._id}`, payload)
        } else {
          await api.post("/logbook", payload)
        }
        notify("Saved successfully")
        setModal(null)
        action.resetForm()
        load()
      } catch (e) {
        notify(errMsg(e), "error")
      }
    },
  })

  const { values, errors, touched, handleBlur, handleChange, handleSubmit } =
    formik

  const columns = [
    {
      key: "date",
      label: "Date",
    },
    {
      key: "teacherName",
      label: "Teacher",
    },
    {
      key: "classId",
      label: "Class",
      value: (r) => className(lookups.classes, r.classId),
    },
    {
      key: "subjectId",
      label: "Subject",
      value: (r) =>
        lookups.subjects.find((s) => s._id === r.subjectId)?.name || "—",
    },
    {
      key: "topicCovered",
      label: "Topic Covered",
      render: (r) => <b>{r.topicCovered}</b>,
    },
    {
      key: "homeworkGiven",
      label: "Homework Given",
    },
    {
      key: "remarks",
      label: "Remarks",
    },
  ]

  columns.push({
    label: "Actions",
    sortable: false,
    render: (r) => (
      <div className="row-actions">
        {canWrite && (
          <button
            className="act-edit"
            title="Edit"
            onClick={() => {
              formik.setValues({
                ...initialValues,
                ...r,
              })

              setModal({
                type: "form",
                data: r,
              })
            }}
          >
            <Pencil size={15} />
          </button>
        )}
        {canWrite && (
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
  })

  const classOptions = (lk) =>
    (lk.classes || []).map((c) => ({
      value: c._id,
      label: `${c.name} ${c.section} (${c.academicYear})`,
    }))

  function subjectOptions(lk) {
    const filteredSubjects = (lk.subjects || []).filter((s) =>
      s.classIds.includes(values.classId),
    )
    return filteredSubjects.map((s) => ({
      value: s._id,
      label: s.name,
    }))
  }

  return (
    <>
      <div className="page-head">
        <h2>{<BookMarked size={20} />} Teaching Logbook</h2>

        <div className="spacer" />

        {canWrite && (
          <button
            className="btn btn-green"
            onClick={() => {
              formik.setValues(initialValues)

              setModal({
                type: "form",
              })
            }}
          >
            <Plus size={15} />

            {"Add Log Entry" || "Add"}
          </button>
        )}
      </div>

      <DataTable columns={columns} rows={rows} />

      {modal?.type === "form" && (
        <Modal
          title={`${modal.data ? "Edit" : "Add"} — Teaching Logbook`}
          icon={BookMarked}
          onClose={() => setModal(null)}
          footer={
            <>
              <button className="btn btn-gray" onClick={() => setModal(null)}>
                Cancel
              </button>

              <button
                className="btn btn-green"
                type="button"
                onClick={handleSubmit}
              >
                {modal.data ? "Update" : "Save"}
              </button>
            </>
          }
        >
          <div className="form-grid">
            <Field key="date" label="Date">
              <input
                type="date"
                name="date"
                value={values.date}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {errors.date && touched.date ? (
                <p className="error-text">{errors.date}</p>
              ) : null}
            </Field>
            <Field key="teacherName" label="Teacher">
              <input
                type="text"
                name="teacherName"
                value={values.teacherName}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {errors.teacherName && touched.teacherName ? (
                <p className="error-text">{errors.teacherName}</p>
              ) : null}
            </Field>
            <Field key="classId" label="Class" required={true}>
              <select
                name="classId"
                value={values.classId}
                onChange={handleChange}
                onBlur={handleBlur}
              >
                <option value="">Select</option>

                {(classOptions(lookups) || []).map((o) =>
                  typeof o === "object" ? (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ) : (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ),
                )}
              </select>
              {errors.classId && touched.classId ? (
                <p className="error-text">{errors.classId}</p>
              ) : null}
            </Field>
            <Field key="subjectId" label="Subject" required={true}>
              <select
                name="subjectId"
                value={values.subjectId}
                onChange={handleChange}
                onBlur={handleBlur}
              >
                <option value="">Select Class to see options</option>

                {(subjectOptions(lookups) || []).map((o) =>
                  typeof o === "object" ? (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ) : (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ),
                )}
              </select>
              {errors.subjectId && touched.subjectId ? (
                <p className="error-text">{errors.subjectId}</p>
              ) : null}
            </Field>
            <Field
              key="topicCovered"
              label="Topic Covered"
              required={true}
              full={true}
            >
              <input
                type="text"
                name="topicCovered"
                value={values.topicCovered}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {errors.topicCovered && touched.topicCovered ? (
                <p className="error-text">{errors.topicCovered}</p>
              ) : null}
            </Field>
            <Field key="homeworkGiven" label="Homework Given" full={true}>
              <input
                type="text"
                name="homeworkGiven"
                value={values.homeworkGiven}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {errors.homeworkGiven && touched.homeworkGiven ? (
                <p className="error-text">{errors.homeworkGiven}</p>
              ) : null}
            </Field>
            <Field key="remarks" label="Remarks" full={true}>
              <textarea
                rows={3}
                name="remarks"
                value={values.remarks}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {errors.remarks && touched.remarks ? (
                <p className="error-text">{errors.remarks}</p>
              ) : null}
            </Field>
          </div>
        </Modal>
      )}

      {confirmDel && (
        <Confirm
          message="Delete this record permanently?"
          onNo={() => setConfirmDel(null)}
          onYes={async () => {
            try {
              await api.delete(`/logbook/${confirmDel._id}`)

              notify("Deleted")

              load()
            } catch (e) {
              notify(errMsg(e), "error")
            } finally {
              setConfirmDel(null)
            }
          }}
        />
      )}
    </>
  )
}
