import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import {
  ClipboardList,
  Plus,
  Pencil,
  Trash2,
  Award,
  Megaphone,
  Trophy,
} from "lucide-react"
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js"
import { Bar } from "react-chartjs-2"
import { api, errMsg } from "../api"
import { useApp } from "../context/AppContext"
import { useLookups } from "../hooks/useLookups"
import {
  DataTable,
  StatusTabs,
  Field,
  Modal,
  Badge,
  Confirm,
} from "../components/ui"
import styles from "../style/Exams.module.css"
import { useFormik } from "formik"
import { examValidationSchema } from "../schema/Exam.schema"

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend)

export default function Exams() {
  const { notify, settings, user } = useApp()
  const { classes } = useLookups(["classes"])
  const [rows, setRows] = useState([])
  const [tab, setTab] = useState("all")
  const [modal, setModal] = useState(null)
  const [results, setResults] = useState(null)
  const [resultClass, setResultClass] = useState("")
  const [confirmDel, setConfirmDel] = useState(null)
  const navigate = useNavigate()
  const canWrite = ["admin", "clerk", "supervisor"].includes(user?.role)

  const load = () => api.get("/exams").then(({ data }) => setRows(data))
  useEffect(() => {
    load()
  }, [])

  const counts = useMemo(
    () => ({
      all: rows.length,
      scheduled: rows.filter((r) => r.status === "scheduled").length,
      ongoing: rows.filter((r) => r.status === "ongoing").length,
      published: rows.filter((r) => r.status === "published").length,
    }),
    [rows],
  )

  const EMPTY = {
    name: "",
    type: "Mock Test",
    academicYear: settings.academicYear || "",
    startDate: "",
    endDate: "",
    status: "scheduled",
    classIds: [],
  }

  const formik = useFormik({
    initialValues: EMPTY,
    validationSchema: examValidationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        if (modal.data?._id) {
          await api.put(`/exams/${modal.data._id}`, values)
        } else {
          await api.post("/exams", values)
        }

        notify("Exam saved")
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

  const filtered = tab === "all" ? rows : rows.filter((r) => r.status === tab)

  const publish = async (r) => {
    try {
      const { data } = await api.post(`/exams/${r._id}/publish`)
      notify(
        `Published ${data.publishedSheets} mark sheet(s). Results now visible to students & parents.`,
      )
      load()
    } catch (e) {
      notify(errMsg(e), "error")
    }
  }

  const openResults = async (r, classId = "") => {
    // Results can be opened only after exam is published
    if (r.status !== "published") {
      notify("Results are available only after the exam is published.", "error")
      return
    }

    // Open the modal first.
    // Results will be loaded after the user selects a class.
    setResultClass(classId)
    setResults(null)
    setModal({ type: "results", data: r })

    if (!classId) return

    try {
      const { data } = await api.get(`/exams/${r._id}/results`, {
        params: { classId },
      })

      setResults(data)
    } catch (e) {
      notify(errMsg(e), "error")
    }
  }

  const columns = [
    { key: "name", label: "Exam", render: (r) => <b>{r.name}</b> },
    {
      key: "type",
      label: "Type",
      render: (r) => <Badge value={r.type} color="bg-purple" />,
    },
    { key: "academicYear", label: "Year" },
    { key: "startDate", label: "Start Date" },
    { key: "endDate", label: "End Date" },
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
            className={`${styles.act_navy}`}
            title="Marks entry"
            onClick={() => navigate(`/marks?examId=${r._id}`)}
          >
            <Award size={15} />
          </button>
          <button
            className={`${styles.act_view}`}
            title="Results & toppers"
            onClick={() => openResults(r)}
          >
            <Trophy size={15} />
          </button>
          {user?.role === "admin" && r.status !== "published" && (
            <button
              className={`${styles.act_green}`}
              title="Publish results (Admin only)"
              onClick={() => publish(r)}
            >
              <Megaphone size={15} />
            </button>
          )}
          {canWrite && (
            <button
              className={`${styles.act_edit}`}
              title="Edit"
              onClick={() => {
                formik.setValues({
                  ...EMPTY,
                  ...r,
                  classIds: r.classIds?.map((id) => id.toString()) || [],
                })

                formik.setTouched({})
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
          <ClipboardList size={20} /> Exams Management
        </h2>
        <div className={`${styles.spacer}`} />
        {canWrite && (
          <button
            className={`${styles.btn} ${styles.btn_green}`}
            onClick={() => {
              formik.resetForm()
              setModal({ type: "form" })
            }}
          >
            <Plus size={15} /> Create Exam
          </button>
        )}
      </div>

      <StatusTabs
        active={tab}
        onChange={setTab}
        tabs={[
          { key: "all", label: "All", count: counts.all, color: "navy" },
          {
            key: "scheduled",
            label: "Scheduled",
            count: counts.scheduled,
            color: "teal",
          },
          {
            key: "ongoing",
            label: "Ongoing",
            count: counts.ongoing,
            color: "orange",
          },
          {
            key: "published",
            label: "Published",
            count: counts.published,
            color: "green",
          },
        ]}
      />

      <p className={`${styles.small} ${styles.muted} ${styles.mb}`}>
        Teachers can <b>Save Draft</b>, <b>Submit</b> or <b>Lock</b> marks. Only{" "}
        <b>Admin</b> can <b>Publish</b> results to students and parents.
      </p>

      <DataTable columns={columns} rows={filtered} />

      {modal?.type === "form" && (
        <Modal
          title={modal.data ? "Edit Exam" : "Create Exam"}
          icon={ClipboardList}
          onClose={() => {
            formik.resetForm()
            setModal(null)
          }}
          footer={
            <>
              <button
                type="button"
                className={`${styles.btn} ${styles.btn_gray}`}
                onClick={() => {
                  formik.resetForm()
                  setModal(null)
                }}
              >
                Cancel
              </button>

              <button
                type="button"
                className={`${styles.btn} ${styles.btn_green}`}
                disabled={formik.isSubmitting}
                onClick={formik.handleSubmit}
              >
                {formik.isSubmitting
                  ? "Saving..."
                  : modal.data
                    ? "Update Exam"
                    : "Create Exam"}
              </button>
            </>
          }
        >
          <div className="form-grid">
            {/* Exam Name */}
            <Field label="Exam Name" required>
              <input
                name="name"
                value={formik.values.name}
                placeholder="e.g. Quarterly Examination"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />

              {formik.touched.name && formik.errors.name && (
                <span className={styles.error}>{formik.errors.name}</span>
              )}
            </Field>

            {/* Exam Type */}
            <Field label="Type" required>
              <select
                name="type"
                value={formik.values.type}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              >
                {["Quarterly", "Half Yearly", "Annual", "Mock Test"].map(
                  (type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ),
                )}
              </select>

              {formik.touched.type && formik.errors.type && (
                <span className={styles.error}>{formik.errors.type}</span>
              )}
            </Field>

            {/* Academic Year */}
            <Field label="Academic Year">
              <input
                name="academicYear"
                value={formik.values.academicYear}
                placeholder="e.g. 2026-2027"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />

              {formik.touched.academicYear && formik.errors.academicYear && (
                <span className={styles.error}>
                  {formik.errors.academicYear}
                </span>
              )}
            </Field>

            {/* Status */}
            <Field label="Status">
              <select
                name="status"
                value={formik.values.status}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              >
                {["scheduled", "ongoing", "completed"].map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

              {formik.touched.status && formik.errors.status && (
                <span className={styles.error}>{formik.errors.status}</span>
              )}
            </Field>

            {/* Start Date */}
            <Field label="Start Date" required>
              <input
                type="date"
                name="startDate"
                value={formik.values.startDate}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />

              {formik.touched.startDate && formik.errors.startDate && (
                <span className={styles.error}>{formik.errors.startDate}</span>
              )}
            </Field>

            {/* End Date */}
            <Field label="End Date" required>
              <input
                type="date"
                name="endDate"
                value={formik.values.endDate}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />

              {formik.touched.endDate && formik.errors.endDate && (
                <span className={styles.error}>{formik.errors.endDate}</span>
              )}
            </Field>

            {/* Classes */}
            <Field
              label="Classes"
              required
              full={true}
              hint="Hold Ctrl/Cmd to select multiple classes"
            >
              <select
                name="classIds"
                multiple
                value={formik.values.classIds}
                onChange={(e) => {
                  const selectedIds = Array.from(
                    e.target.selectedOptions,
                    (option) => option.value,
                  )

                  formik.setFieldValue("classIds", selectedIds)
                }}
                onBlur={() => formik.setFieldTouched("classIds", true)}
              >
                {classes.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name} {c.section} ({c.academicYear})
                  </option>
                ))}
              </select>

              {formik.touched.classIds && formik.errors.classIds && (
                <span className={styles.error}>{formik.errors.classIds}</span>
              )}
            </Field>
          </div>
        </Modal>
      )}

      {modal?.type === "results" && (
        <Modal
          title={`Results — ${modal.data.name}`}
          icon={Trophy}
          size="lg"
          onClose={() => {
            setModal(null)
            setResults(null)
            setResultClass("")
          }}
        >
          {/* Class filter */}
          <div className={`${styles.filter_grid} ${styles.mb}`}>
            <Field label="Filter by class">
              <select
                value={resultClass}
                onChange={(e) => openResults(modal.data, e.target.value)}
              >
                <option value="">Select class...</option>

                {classes
                  .filter((c) =>
                    modal.data.classIds?.some(
                      (id) => id.toString() === c._id.toString(),
                    ),
                  )
                  .map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name} {c.section} ({c.academicYear})
                    </option>
                  ))}
              </select>
            </Field>
          </div>

          {/* No class selected */}
          {!resultClass && (
            <div
              className={`${styles.card} ${styles.card_pad} ${styles.muted}`}
            >
              Select a class to view its results and toppers.
            </div>
          )}

          {/* Results */}
          {resultClass && !results && (
            <div
              className={`${styles.card} ${styles.card_pad} ${styles.muted}`}
            >
              Loading results...
            </div>
          )}

          {resultClass && results && (
            <>
              {/* Top Performers */}
              <div className={styles.card_title}>
                <Trophy size={15} /> Top Performers
              </div>

              <table className={`${styles.data_table} ${styles.mb}`}>
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Student</th>
                    <th>Total</th>
                    <th>%</th>
                  </tr>
                </thead>

                <tbody>
                  {results.ranked.slice(0, 10).map((r) => (
                    <tr key={r.studentId}>
                      <td>
                        <Badge
                          value={`#${r.rank}`}
                          color={r.rank <= 3 ? "bg-solid-orange" : "bg-gray"}
                        />
                      </td>

                      <td>
                        <b>{r.name}</b>{" "}
                        <span className={`${styles.small} ${styles.muted}`}>
                          ({r.admissionNo})
                        </span>
                      </td>

                      <td>
                        {r.total} / {r.max}
                      </td>

                      <td>
                        <b>{r.pct}%</b>
                      </td>
                    </tr>
                  ))}

                  {results.ranked.length === 0 && (
                    <tr className={styles.empty_row}>
                      <td colSpan={4}>No marks entered yet</td>
                    </tr>
                  )}
                </tbody>
              </table>

              {/* Grade Distribution */}
              {Object.keys(results.gradeDist).length > 0 && (
                <>
                  <div className={`${styles.card_title} ${styles.mt}`}>
                    Grade Distribution
                  </div>

                  <Bar
                    data={{
                      labels: Object.keys(results.gradeDist),
                      datasets: [
                        {
                          label: "Students",
                          data: Object.values(results.gradeDist),
                          backgroundColor: "#0f2248",
                        },
                      ],
                    }}
                    options={{
                      plugins: {
                        legend: {
                          display: false,
                        },
                      },
                    }}
                    height={90}
                  />
                </>
              )}
            </>
          )}
        </Modal>
      )}

      {confirmDel && (
        <Confirm
          message={`Delete exam "${confirmDel.name}" and all its marks?`}
          onNo={() => setConfirmDel(null)}
          onYes={async () => {
            try {
              await api.delete(`/exams/${confirmDel._id}`)
              notify("Exam deleted")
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
