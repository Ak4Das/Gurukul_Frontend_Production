import { useEffect, useMemo, useState } from "react"
import { useSearchParams } from "react-router-dom"
import {
  GraduationCap,
  Plus,
  Eye,
  Wallet,
  CalendarCheck,
  Award,
  UsersRound,
  Pencil,
  Trash2,
  Printer,
  FileText,
} from "lucide-react"
import { api, errMsg } from "../api"
import { useApp } from "../context/AppContext"
import { useLookups, className } from "../hooks/useLookups"
import {
  DataTable,
  StatusTabs,
  FilterBar,
  Field,
  Modal,
  Badge,
  Confirm,
  CredentialsModal,
} from "../components/ui"
import { useFormik } from "formik"
import { studentSchema } from "../schema/Students.schema"

export default function Students() {
  const { notify, settings, user } = useApp()
  const { classes } = useLookups(["classes"])
  const [rows, setRows] = useState([])
  const [tab, setTab] = useState("all")
  const [filters, setFilters] = useState({
    search: "",
    classId: "",
    gender: "",
    curriculum: "",
    englishLevel: "",
    house: "",
    hasAllergies: false,
  })
  // {type: 'form'|'fees'|'attendance'|'results'|'parents'|'view', data}
  const [modal, setModal] = useState(null)
  const [confirmDel, setConfirmDel] = useState(null)
  const [params] = useSearchParams()
  const canWrite = ["admin", "clerk", "supervisor"].includes(user?.role)

  const load = () => api.get("/students").then(({ data }) => setRows(data))
  useEffect(() => {
    load()
  }, [])
  useEffect(() => {
    if (params.get("add")) openAdd()
  }, [params])

  const counts = useMemo(() => {
    const c = { all: rows.length }
    for (const s of [
      "active",
      "inactive",
      "transferred",
      "passed-out",
      "suspended",
    ]) {
      c[s] = rows.filter((r) => r.status === s).length
    }
    return c
  }, [rows])

  const filtered = useMemo(
    () =>
      rows.filter((r) => {
        if (tab !== "all" && r.status !== tab) {
          return false
        }
        if (filters.classId && r.classId !== filters.classId) {
          return false
        }
        if (filters.gender && r.gender !== filters.gender) {
          return false
        }
        if (filters.curriculum && r.curriculum !== filters.curriculum) {
          return false
        }
        if (filters.englishLevel && r.englishLevel !== filters.englishLevel) {
          return false
        }
        if (filters.house && r.house !== filters.house) {
          return false
        }
        if (filters.hasAllergies && !r.allergies) {
          return false
        }
        if (filters.search) {
          const t = filters.search.toLowerCase()
          if (
            !`${r.firstName} ${r.lastName} ${r.admissionNo} ${r.rollNo}`
              .toLowerCase()
              .includes(t)
          )
            return false
        }
        return true
      }),
    [rows, tab, filters],
  )

  const openAdd = () => {
    formik.setValues({
      firstName: "",
      lastName: "",
      gender: "male",
      dob: "",
      nationality: "Indian",
      languages: "",
      address: "",
      classId: "",
      curriculum: "IB PYP",
      academicYear: "2026-2027",
      admissionDate: new Date().toISOString().slice(0, 10),
      status: "active",
      transportRequired: "no",
      transportRoute: "",
      allergies: "",
      medicalNotes: "",
      parentName: "",
      parentRelation: "Father",
      parentMobile: "",
      parentEmail: "",
      parentOccupation: "",
      loginPassword: "",
      parentPassword: "",
    })
    setModal({ type: "form" })
  }

  const student =
    modal?.type === "form" && modal?.data
      ? rows.find((row) => row._id === modal.data._id)
      : null

  const initialValues = {
    firstName: student?.firstName || "",
    lastName: student?.lastName || "",
    gender: student?.gender || "male",
    dob: student?.dob || "",
    nationality: student?.nationality || "Indian",
    languages: student?.languages || "",
    address: student?.address || "",
    classId: student?.classId || "",
    curriculum: student?.curriculum || "IB PYP",
    academicYear: student?.academicYear || "2026-2027",
    admissionDate:
      student?.admissionDate || new Date().toISOString().slice(0, 10),
    status: student?.status || "active",
    transportRequired: student?.transportRequired || "no",
    transportRoute: student?.transportRoute || "",
    allergies: student?.allergies || "",
    medicalNotes: student?.medicalNotes || "",
    parentName: student?.parentName || "",
    parentRelation: student?.parentRelation || "Father",
    parentMobile: student?.parentMobile || "",
    parentEmail: student?.parentEmail || "",
    parentOccupation: student?.parentOccupation || "",
    loginPassword: student?.loginPassword || "",
    parentPassword: student?.parentPassword || "",
  }

  const formik = useFormik({
    initialValues: initialValues,
    validationSchema: studentSchema,
    enableReinitialize: true,
    onSubmit: async (values, action) => {
      try {
        if (modal.data?._id) {
          await api.put(`/students/${modal.data._id}`, values)
          notify("Student updated")
          setModal(null)
        } else {
          const { data } = await api.post("/students", values)
          notify("Student added successfully")
          setModal({
            type: "credentials",
            data: data.credentials,
            name: `${values.firstName} ${values.lastName}`.trim(),
          })
        }
        load()
        action.resetForm()
      } catch (e) {
        notify(errMsg(e), "error")
      }
    },
  })

  const { values, errors, touched, handleBlur, handleChange, handleSubmit } =
    formik

  // Fetch data to show inside the model then call setModal
  const openQuick = async (type, r) => {
    try {
      const { data } = await api.get(`/students/${r._id}/${type}`)
      setModal({ type, data, student: r })
    } catch (e) {
      notify(errMsg(e), "error")
    }
  }

  const cur = settings.currency || "₹"

  const columns = [
    {
      key: "admissionNo",
      label: "Adm No.",
      render: (r) => (
        <span
          className="mono link-like"
          onClick={() => setModal({ type: "view", data: r })}
        >
          {r.admissionNo}
        </span>
      ),
    },
    {
      key: "firstName",
      label: "Student",
      render: (r) => (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span className="badge bg-navy">S</span>
          <div>
            <b>
              {r.firstName} {r.lastName}
            </b>
            <div className="small muted">
              Roll {r.rollNo || "—"} {r.gender === "Female" ? "♀" : "♂"}
            </div>
          </div>
        </div>
      ),
      exportValue: (r) => `${r.firstName} ${r.lastName}`,
    },
    { key: "nationality", label: "Nationality" },
    {
      key: "curriculum",
      label: "Curriculum",
      render: (r) => <Badge value={r.curriculum} color="bg-solid-green" />,
    },
    {
      key: "englishLevel",
      label: "EAL",
      render: (r) => (
        <Badge
          value={r.englishLevel}
          color={r.englishLevel === "NATIVE" ? "bg-teal" : "bg-yellow"}
        />
      ),
    },
    {
      key: "classId",
      label: "Class",
      value: (r) => className(classes, r.classId),
    },
    {
      key: "status",
      label: "Status",
      render: (r) => <Badge value={r.status} />,
    },
    {
      key: "allergies",
      label: "Allergies",
      render: (r) =>
        r.allergies ? (
          <span className="txt-red small">
            <b>⚠ Allergy</b>
          </span>
        ) : (
          <span className="muted">—</span>
        ),
    },
    {
      label: "Actions",
      sortable: false,
      noExport: true,
      render: (r) => (
        <div className="row-actions">
          <button
            className="act-view"
            title="View profile"
            onClick={() => setModal({ type: "view", data: r })}
          >
            <Eye size={15} />
          </button>
          <button
            className="act-green"
            title="Fee dues"
            onClick={() => openQuick("fees", r)}
          >
            <Wallet size={15} />
          </button>
          <button
            className="act-orange"
            title="Attendance report"
            onClick={() => openQuick("attendance", r)}
          >
            <CalendarCheck size={15} />
          </button>
          <button
            className="act-navy"
            title="Exam results"
            onClick={() => openQuick("results", r)}
          >
            <Award size={15} />
          </button>
          <button
            className="act-purple"
            title="Linked parents"
            onClick={() => openQuick("parents", r)}
          >
            <UsersRound size={15} />
          </button>
          {canWrite && (
            <button
              className="act-edit"
              title="Edit"
              onClick={() => setModal({ type: "form", data: r })}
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
          <GraduationCap size={20} /> Students Management
        </h2>
        <div className="spacer" />
        {canWrite && (
          <button className="btn btn-green" onClick={openAdd}>
            <Plus size={15} /> Add Student
          </button>
        )}
      </div>

      <StatusTabs
        active={tab}
        onChange={setTab}
        tabs={[
          { key: "all", label: "All", count: counts.all, color: "navy" },
          {
            key: "active",
            label: "Active",
            count: counts.active,
            color: "green",
          },
          {
            key: "inactive",
            label: "Inactive",
            count: counts.inactive,
            color: "gray",
          },
          {
            key: "transferred",
            label: "Transferred",
            count: counts.transferred,
            color: "purple",
          },
          {
            key: "passed-out",
            label: "Passed Out",
            count: counts["passed-out"],
            color: "pink",
          },
          {
            key: "suspended",
            label: "Suspended",
            count: counts.suspended,
            color: "red",
          },
        ]}
      />

      <FilterBar
        onClear={() =>
          setFilters({
            search: "",
            classId: "",
            gender: "",
            curriculum: "",
            englishLevel: "",
            house: "",
            hasAllergies: false,
          })
        }
      >
        <Field label="Search">
          <input
            placeholder="Search students..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          />
        </Field>
        <Field label="Class">
          <select
            value={filters.classId}
            onChange={(e) =>
              setFilters({ ...filters, classId: e.target.value })
            }
          >
            <option value="">All Classes</option>
            {classes.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name} {c.section} ({c.academicYear})
              </option>
            ))}
          </select>
        </Field>
        <Field label="Gender">
          <select
            value={filters.gender}
            onChange={(e) => setFilters({ ...filters, gender: e.target.value })}
          >
            <option value="">All Genders</option>
            <option>Male</option>
            <option>Female</option>
          </select>
        </Field>
        <Field label="Curriculum">
          <select
            value={filters.curriculum}
            onChange={(e) =>
              setFilters({ ...filters, curriculum: e.target.value })
            }
          >
            <option value="">All Curricula</option>
            <option>IB PYP</option>
            <option>CBSE</option>
            <option>ICSE</option>
            <option>State Board</option>
          </select>
        </Field>
        <Field label="English Level">
          <select
            value={filters.englishLevel}
            onChange={(e) =>
              setFilters({ ...filters, englishLevel: e.target.value })
            }
          >
            <option value="">All Levels</option>
            {["NATIVE", "C2", "C1", "B2", "B1", "A2", "A1"].map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </Field>
        <Field label="House">
          <select
            value={filters.house}
            onChange={(e) => setFilters({ ...filters, house: e.target.value })}
          >
            <option value="">All Houses</option>
            {["Red", "Blue", "Green", "Yellow"].map((h) => (
              <option key={h}>{h}</option>
            ))}
          </select>
        </Field>
        <Field label="Has Allergies">
          <label
            style={{
              display: "flex",
              gap: 7,
              alignItems: "center",
              textTransform: "none",
              fontSize: 13,
            }}
          >
            <input
              type="checkbox"
              style={{ width: "auto" }}
              checked={filters.hasAllergies}
              onChange={(e) =>
                setFilters({ ...filters, hasAllergies: e.target.checked })
              }
            />
            <span className="txt-red">⚠ Has allergies</span>
          </label>
        </Field>
      </FilterBar>

      <DataTable columns={columns} rows={filtered} />

      {/* ------- Add / Edit form ------- */}
      {modal?.type === "form" && (
        <Modal
          title={modal.data ? "Edit Student" : "Add Student"}
          icon={GraduationCap}
          size="lg"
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
                {modal.data ? "Update Student" : "Add Student"}
              </button>
            </>
          }
        >
          <div className="form-grid">
            <div className="form-section">Personal Information</div>
            <Field label="First Name" required>
              <input
                name="firstName"
                type="text"
                value={values.firstName}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {errors.firstName && touched.firstName ? (
                <p className="error-text">{errors.firstName}</p>
              ) : null}
            </Field>
            <Field label="Last Name">
              <input
                name="lastName"
                type="text"
                value={values.lastName}
                onChange={handleChange}
                onBlur={handleBlur}
              />
            </Field>
            <Field label="Gender">
              <select
                name="gender"
                value={values.gender}
                onChange={handleChange}
                onBlur={handleBlur}
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </Field>
            <Field label="Date of Birth" required>
              <input
                name="dob"
                type="date"
                value={values.dob}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {errors.dob && touched.dob ? (
                <p className="error-text">{errors.dob}</p>
              ) : null}
            </Field>
            <Field label="Nationality / Citizenship">
              <input
                name="nationality"
                type="text"
                value={values.nationality}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="e.g. Indian"
              />
            </Field>
            <Field label="Languages Spoken" required>
              <input
                name="languages"
                type="text"
                value={values.languages}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="e.g. English, Hindi"
              />
              {errors.languages && touched.languages ? (
                <p className="error-text">{errors.languages}</p>
              ) : null}
            </Field>
            <Field label="Address" full required>
              <input
                name="address"
                type="text"
                value={values.address}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {errors.address && touched.address ? (
                <p className="error-text">{errors.address}</p>
              ) : null}
            </Field>

            <div className="form-section">Academic</div>
            <Field label="Class" required>
              <select
                name="classId"
                value={values.classId}
                onChange={handleChange}
                onBlur={handleBlur}
              >
                <option value="">Select class…</option>
                {classes.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name} {c.section} ({c.academicYear})
                  </option>
                ))}
              </select>
              {errors.classId && touched.classId ? (
                <p className="error-text">{errors.classId}</p>
              ) : null}
            </Field>
            <Field label="Curriculum">
              <select
                name="curriculum"
                value={values.curriculum}
                onChange={handleChange}
                onBlur={handleBlur}
              >
                <option>IB PYP</option>
                <option>CBSE</option>
                <option>ICSE</option>
                <option>State Board</option>
              </select>
            </Field>
            <Field label="academicYear">
              <input
                name="academicYear"
                type="text"
                value={values.academicYear}
                onChange={handleChange}
                onBlur={handleBlur}
              />
            </Field>
            <Field label="Admission Date">
              <input
                name="admissionDate"
                type="date"
                value={values.admissionDate}
                onChange={handleChange}
                onBlur={handleBlur}
              />
            </Field>
            {modal.data && (
              <Field label="Status">
                <select
                  name="status"
                  value={values.status}
                  onChange={handleChange}
                  onBlur={handleBlur}
                >
                  {[
                    "active",
                    "inactive",
                    "transferred",
                    "passed-out",
                    "suspended",
                  ].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </Field>
            )}

            <div className="form-section">Transport</div>
            <Field label="Transport Required">
              <select
                name="transportRequired"
                value={values.transportRequired}
                onChange={handleChange}
                onBlur={handleBlur}
              >
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
            </Field>
            <Field label="Transport Route">
              <input
                name="transportRoute"
                value={values.transportRoute}
                disabled={!values.transportRequired}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="e.g. Route 2"
              />
            </Field>

            <div className="form-section">Medical Notes</div>
            <Field label="Allergies">
              <input
                name="allergies"
                type="text"
                value={values.allergies}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="e.g. Peanuts"
              />
            </Field>
            <Field label="Health Restrictions">
              <input
                name="medicalNotes"
                type="text"
                value={values.medicalNotes}
                onChange={handleChange}
                onBlur={handleBlur}
              />
            </Field>

            {!modal.data && (
              <>
                <div className="form-section">Parent / Guardian</div>
                <Field label="Parent Name">
                  <input
                    name="parentName"
                    type="text"
                    value={values.parentName}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
                </Field>
                <Field label="Relation">
                  <select
                    name="parentRelation"
                    value={values.parentRelation}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  >
                    <option>Father</option>
                    <option>Mother</option>
                    <option>Guardian</option>
                  </select>
                </Field>
                <Field
                  label="Parent Mobile"
                  hint="Reuses existing parent if mobile matches"
                >
                  <input
                    name="parentMobile"
                    type="text"
                    value={values.parentMobile}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
                </Field>
                <Field label="Parent Email">
                  <input
                    name="parentEmail"
                    type="text"
                    value={values.parentEmail}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
                </Field>
                <Field label="Parent Occupation">
                  <input
                    name="parentOccupation"
                    type="text"
                    value={values.parentOccupation}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
                </Field>

                <div className="form-section">Login Passwords</div>
                <Field
                  label="Student Login Password"
                  hint="Leave blank for default: student123"
                >
                  <input
                    name="loginPassword"
                    type="text"
                    value={values.loginPassword}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
                </Field>
                <Field
                  label="Parent Login Password"
                  hint="Leave blank for default: parent123"
                >
                  <input
                    name="parentPassword"
                    type="text"
                    value={values.parentPassword}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
                </Field>
              </>
            )}
          </div>
        </Modal>
      )}

      {/* ------- Login credentials (shown once after adding) ------- */}
      {modal?.type === "credentials" && (
        <CredentialsModal
          credentials={modal.data}
          name={modal.name}
          onClose={() => setModal(null)}
        />
      )}

      {/* ------- View profile ------- */}
      {modal?.type === "view" && (
        <Modal
          title={`${modal.data.firstName} ${modal.data.lastName}`}
          icon={Eye}
          onClose={() => setModal(null)}
        >
          <div className="form-grid">
            {[
              ["Admission #", modal.data.admissionNo],
              ["Roll No", modal.data.rollNo],
              ["Gender", modal.data.gender],
              ["Date of Birth", modal.data.dob],
              ["Class", className(classes, modal.data.classId)],
              ["Status", modal.data.status],
              ["Nationality", modal.data.nationality],
              ["Curriculum", modal.data.curriculum],
              ["English Level", modal.data.englishLevel],
              ["House", modal.data.house],
              ["Languages", modal.data.languages],
              ["Admission Date", modal.data.admissionDate],
              [
                "Transport",
                modal.data.transportRequired
                  ? `Yes — ${modal.data.transportRoute}`
                  : "No",
              ],
              ["Allergies", modal.data.allergies || "None"],
              ["Medical Notes", modal.data.medicalNotes || "—"],
              ["Address", modal.data.address],
            ].map(([k, v]) => (
              <div key={k} className="field">
                <label>{k}</label>
                <div style={{ fontWeight: 600 }}>{v || "—"}</div>
              </div>
            ))}
          </div>
        </Modal>
      )}

      {/* ------- Quick: Fees ------- */}
      {modal?.type === "fees" && (
        <Modal
          title={`Fee Summary — ${modal.student.firstName} ${modal.student.lastName}`}
          icon={Wallet}
          size="lg"
          onClose={() => setModal(null)}
        >
          <table className="data-table">
            <thead>
              <tr>
                <th>Receipt #</th>
                <th>Date</th>
                <th>Due</th>
                <th>Paid</th>
                <th>Balance</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {modal.data.receipts.length === 0 && (
                <tr className="empty-row">
                  <td colSpan={6}>No receipts yet</td>
                </tr>
              )}
              {modal.data.receipts.map((r) => (
                <tr key={r._id}>
                  <td className="mono">{r.receiptNo}</td>
                  <td>{r.date}</td>
                  <td>
                    {cur}
                    {r.amountDue?.toLocaleString()}
                  </td>
                  <td>
                    {cur}
                    {r.amountPaid?.toLocaleString()}
                  </td>
                  <td className={r.balance > 0 ? "txt-red" : "txt-green"}>
                    {cur}
                    {r.balance?.toLocaleString()}
                  </td>
                  <td>
                    <Badge value={r.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Modal>
      )}

      {/* ------- Quick: Attendance ------- */}
      {modal?.type === "attendance" && (
        <Modal
          title={`Attendance — ${modal.student.firstName} ${modal.student.lastName}`}
          icon={CalendarCheck}
          onClose={() => setModal(null)}
        >
          <div
            style={{
              display: "flex",
              gap: 8,
              flexWrap: "wrap",
              marginBottom: 14,
            }}
          >
            {Object.entries(modal.data.summary).map(([k, v]) => (
              <Badge
                key={k}
                value={`${k}: ${v}`}
                color={
                  {
                    present: "bg-green",
                    absent: "bg-red",
                    late: "bg-yellow",
                    halfday: "bg-blue",
                    leave: "bg-purple",
                  }[k]
                }
              />
            ))}
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {modal.data.records.slice(0, 30).map((r, i) => (
                <tr key={i}>
                  <td>{r.date}</td>
                  <td>
                    <Badge value={r.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Modal>
      )}

      {/* ------- Quick: Results ------- */}
      {modal?.type === "results" && (
        <Modal
          title={`Results — ${modal.student.firstName} ${modal.student.lastName}`}
          icon={Award}
          size="lg"
          onClose={() => setModal(null)}
          footer={
            modal.data.results.length > 0 && (
              <button
                className="btn btn-navy"
                onClick={() => setModal({ ...modal, type: "reportcard" })}
              >
                <FileText size={15} /> Print Report Card
              </button>
            )
          }
        >
          <table className="data-table">
            <thead>
              <tr>
                <th>Exam</th>
                <th>Subject</th>
                <th>Marks</th>
                <th>Grade</th>
                <th>Sheet Status</th>
              </tr>
            </thead>
            <tbody>
              {modal.data.results.length === 0 && (
                <tr className="empty-row">
                  <td colSpan={5}>No results yet</td>
                </tr>
              )}
              {modal.data.results.map((r, i) => (
                <tr key={i}>
                  <td>{r.examName}</td>
                  <td>{r.subject}</td>
                  <td>
                    <b>{r.marks ?? "—"}</b> / {r.maxMarks}
                  </td>
                  <td>
                    <Badge
                      value={r.grade}
                      color={r.grade === "F" ? "bg-red" : "bg-green"}
                    />
                  </td>
                  <td>
                    <Badge value={r.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Modal>
      )}

      {/* ------- Printable report card ------- */}
      {modal?.type === "reportcard" &&
        (() => {
          const s = modal.student
          const byExam = {}
          for (const r of modal.data.results)
            (byExam[r.examName] = byExam[r.examName] || []).push(r)
          return (
            <Modal
              title="Report Card"
              icon={FileText}
              size="lg"
              onClose={() => setModal(null)}
              footer={
                <>
                  <button
                    className="btn btn-gray"
                    onClick={() => setModal(null)}
                  >
                    Close
                  </button>
                  <button
                    className="btn btn-navy"
                    onClick={() => window.print()}
                  >
                    <Printer size={15} /> Print A4
                  </button>
                </>
              }
            >
              <div className="doc-a4 print-area">
                <div style={{ textAlign: "center" }}>
                  <h1>{settings.schoolName}</h1>
                  <div className="small">
                    {settings.address} · {settings.phone}
                  </div>
                </div>
                <div className="band">
                  STUDENT REPORT CARD — {settings.academicYear}
                </div>
                <table style={{ marginBottom: 16 }}>
                  <tbody>
                    <tr>
                      <td>
                        <b>Name:</b> {s.firstName} {s.lastName}
                      </td>
                      <td>
                        <b>Admission #:</b> {s.admissionNo}
                      </td>
                    </tr>
                    <tr>
                      <td>
                        <b>Class:</b> {className(classes, s.classId)}
                      </td>
                      <td>
                        <b>Roll No:</b> {s.rollNo || "—"}
                      </td>
                    </tr>
                  </tbody>
                </table>
                {Object.entries(byExam).map(([exam, results]) => {
                  const total = results.reduce((t, r) => t + (r.marks || 0), 0)
                  const max = results.reduce((t, r) => t + (r.maxMarks || 0), 0)
                  const pct = max ? Math.round((total / max) * 1000) / 10 : 0
                  return (
                    <div key={exam} style={{ marginBottom: 18 }}>
                      <h3 style={{ margin: "10px 0 6px" }}>{exam}</h3>
                      <table className="lines">
                        <thead>
                          <tr>
                            <th>Subject</th>
                            <th>Marks Obtained</th>
                            <th>Max Marks</th>
                            <th>Grade</th>
                          </tr>
                        </thead>
                        <tbody>
                          {results.map((r, i) => (
                            <tr key={i}>
                              <td>{r.subject}</td>
                              <td>{r.marks ?? "—"}</td>
                              <td>{r.maxMarks}</td>
                              <td>
                                <b>{r.grade || "—"}</b>
                              </td>
                            </tr>
                          ))}
                          <tr style={{ fontWeight: 700 }}>
                            <td>Total</td>
                            <td>{total}</td>
                            <td>{max}</td>
                            <td>{pct}%</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  )
                })}
                <div className="sig-row">
                  <span>Class Teacher</span>
                  <span>Parent / Guardian</span>
                  <span>Principal</span>
                </div>
              </div>
            </Modal>
          )
        })()}

      {/* ------- Quick: Parents ------- */}
      {modal?.type === "parents" && (
        <Modal
          title={`Linked Parents — ${modal.student.firstName} ${modal.student.lastName}`}
          icon={UsersRound}
          onClose={() => setModal(null)}
        >
          {modal.data.length === 0 && (
            <p className="muted">No parents linked.</p>
          )}
          {modal.data.map((p) => (
            <div
              key={p._id}
              className="card card-pad mb"
              style={{ border: "1px solid var(--border)", boxShadow: "none" }}
            >
              <b>{p.name}</b> <Badge value={p.relation} color="bg-blue" />
              <div className="small muted mt" style={{ marginTop: 6 }}>
                {p.mobile} · {p.email || "no email"} · {p.occupation || "—"}
              </div>
            </div>
          ))}
        </Modal>
      )}

      {confirmDel && (
        <Confirm
          message={`Delete student "${confirmDel.firstName} ${confirmDel.lastName}" (${confirmDel.admissionNo})? This also removes their login.`}
          onNo={() => setConfirmDel(null)}
          onYes={async () => {
            try {
              await api.delete(`/students/${confirmDel._id}`)
              notify("Student deleted")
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
