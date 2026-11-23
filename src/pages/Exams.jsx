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

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend)

const EMPTY = {
  name: "",
  type: "Unit Test",
  academicYear: "2024-2025",
  startDate: "",
  endDate: "",
  status: "scheduled",
}

export default function Exams() {
  const { notify, user } = useApp()
  const { classes } = useLookups(["classes"])
  const [rows, setRows] = useState([])
  const [tab, setTab] = useState("all")
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState(EMPTY)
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

  const filtered = tab === "all" ? rows : rows.filter((r) => r.status === tab)

  const save = async () => {
    try {
      if (modal.data?._id) await api.put(`/exams/${modal.data._id}`, form)
      else await api.post("/exams", form)
      notify("Exam saved")
      setModal(null)
      load()
    } catch (e) {
      notify(errMsg(e), "error")
    }
  }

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
    try {
      const { data } = await api.get(`/exams/${r._id}/results`, {
        params: classId ? { classId } : {},
      })
      setResults(data)
      setResultClass(classId)
      setModal({ type: "results", data: r })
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
          <ClipboardList size={20} /> Exams Management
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
                {modal.data ? "Update Exam" : "Create Exam"}
              </button>
            </>
          }
        >
          <div className={`${styles.form_grid}`}>
            <Field label="Exam Name" required>
              <input
                value={form.name}
                placeholder="e.g. Unit Test 1"
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </Field>
            <Field label="Type">
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
              >
                {[
                  "Unit Test",
                  "Quarterly",
                  "Half Yearly",
                  "Annual",
                  "Mock Test",
                ].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </Field>
            <Field label="Academic Year">
              <input
                value={form.academicYear}
                onChange={(e) =>
                  setForm({ ...form, academicYear: e.target.value })
                }
              />
            </Field>
            <Field label="Status">
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                {["scheduled", "ongoing", "completed"].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </Field>
            <Field label="Start Date" required>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) =>
                  setForm({ ...form, startDate: e.target.value })
                }
              />
            </Field>
            <Field label="End Date">
              <input
                type="date"
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              />
            </Field>
          </div>
        </Modal>
      )}

      {modal?.type === "results" && results && (
        <Modal
          title={`Results — ${modal.data.name}`}
          icon={Trophy}
          size="lg"
          onClose={() => {
            setModal(null)
            setResults(null)
          }}
        >
          <div className={`${styles.filter_grid} ${styles.mb}`}>
            <Field label="Filter by class">
              <select
                value={resultClass}
                onChange={(e) => openResults(modal.data, e.target.value)}
              >
                <option value="">All classes</option>
                {classes.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name} {c.section} ({c.academicYear})
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <div className={`${styles.card_title}`}>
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
                <tr className={`${styles.empty_row}`}>
                  <td colSpan={4}>No marks entered yet</td>
                </tr>
              )}
            </tbody>
          </table>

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
                options={{ plugins: { legend: { display: false } } }}
                height={90}
              />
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
