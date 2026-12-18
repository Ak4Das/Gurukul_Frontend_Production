import { useEffect, useState } from "react"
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
import { useSearchParams } from "react-router-dom"

export default function Students() {
  const { notify, settings, user } = useApp()
  const { classes } = useLookups(["classes"])
  // Primary state holding the array of student entities retrieved from the backend API.
  // ==========================================
  // Students table data
  // ==========================================

  const [rows, setRows] = useState([])

  // ==========================================
  // Server-side table state
  // ==========================================

  // DataTable uses 0-based page numbers internally.
  const [page, setPage] = useState(0)

  const [pageSize, setPageSize] = useState(10)

  const [search, setSearch] = useState("")

  const [sortBy, setSortBy] = useState("admissionNo")

  const [sortDir, setSortDir] = useState(1)

  const [total, setTotal] = useState(0)

  const [loading, setLoading] = useState(false)

  // Used to refresh the current server-side page
  // after add/update/delete.
  const [reloadKey, setReloadKey] = useState(0)

  // ==========================================
  // Status tabs
  // ==========================================

  const [tab, setTab] = useState("all")

  // ==========================================
  // Server-provided status counts
  // ==========================================

  const [counts, setCounts] = useState({
    all: 0,
    active: 0,
    inactive: 0,
    transferred: 0,
    "passed-out": 0,
    suspended: 0,
  })

  // ==========================================
  // Filters
  // ==========================================

  const [filters, setFilters] = useState({
    classId: "",
    gender: "",
    hasAllergies: false,
  })

  // ==========================================
  // Modals
  // ==========================================

  const [modal, setModal] = useState(null)

  const [confirmDel, setConfirmDel] = useState(null)

  // ==========================================
  // Permissions
  // ==========================================

  const canWrite = ["admin", "clerk", "supervisor"].includes(user?.role)

  const [params] = useSearchParams()

  // ==========================================
  // Server-side Students request
  // ==========================================

  useEffect(() => {
    let cancelled = false

    /*
     * Small debounce for search.
     *
     * This prevents an API request for every single
     * keystroke while the user is typing.
     */
    const timer = setTimeout(
      async () => {
        try {
          setLoading(true)

          const { data } = await api.get("/students", {
            params: {
              paginated: true,

              // Backend page is 1-based.
              page: page + 1,

              limit: pageSize,

              search: search.trim() || undefined,

              status: tab === "all" ? undefined : tab,

              classId: filters.classId || undefined,

              gender: filters.gender || undefined,

              hasAllergies: filters.hasAllergies ? "true" : undefined,

              sortBy,

              sortOrder: sortDir === 1 ? "asc" : "desc",
            },
          })

          if (cancelled) {
            return
          }

          setRows(data.data || [])

          setTotal(data.pagination?.total || 0)

          setCounts(
            data.counts || {
              all: 0,
              active: 0,
              inactive: 0,
              transferred: 0,
              "passed-out": 0,
              suspended: 0,
            },
          )

          /*
           * Backend tells us the valid page.
           *
           * This is especially useful after deleting the last
           * record from the last page.
           */
          const backendPage = Math.max(1, data.pagination?.page || 1)

          if (backendPage - 1 !== page) {
            setPage(backendPage - 1)
          }
        } catch (e) {
          if (!cancelled) {
            notify(errMsg(e), "error")
          }
        } finally {
          if (!cancelled) {
            setLoading(false)
          }
        }
      },
      search.trim() ? 300 : 0,
    )

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [page, pageSize, search, tab, filters, sortBy, sortDir, reloadKey, notify])

  // ==========================================
  // URL class filter
  // ==========================================

  useEffect(() => {
    const classId = params.get("classId")

    if (classId) {
      setFilters((previous) => ({
        ...previous,
        classId,
      }))

      setPage(0)
    }
  }, [params])

  // ==========================================
  // Filter helper
  // ==========================================

  const updateFilters = (nextFilters) => {
    setFilters(nextFilters)
    setPage(0)
  }

  const openAdd = () => {
    formik.setValues({
      firstName: "",
      lastName: "",
      gender: "Male",
      dob: "",
      nationality: "Indian",
      languages: "",
      address: "",
      classId: "",
      curriculum: "CBSE",
      academicYear: settings.academicYear || "",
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
    gender: student?.gender || "Male",
    dob: student?.dob || "",
    nationality: student?.nationality || "Indian",
    languages: student?.languages || "",
    address: student?.address || "",
    classId: student?.classId || "",
    curriculum: student?.curriculum || "CBSE",
    academicYear: student?.academicYear || settings.academicYear || "",
    admissionDate:
      student?.admissionDate || new Date().toISOString().slice(0, 10),
    status: student?.status || "active",
    transportRequired: student?.transportRequired || "no",
    transportRoute: student?.transportRoute || "",
    allergies: student?.allergies || "",
    medicalNotes: student?.medicalNotes || "",
    parentName: student?.parentName || "",
    parentRelation: student?.parentRelation || "",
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
        setReloadKey((value) => value + 1)
        action.resetForm()
      } catch (e) {
        notify(errMsg(e), "error")
      } finally {
        action.setSubmitting(false)
      }
    },
  })

  const {
    values,
    errors,
    touched,
    handleBlur,
    handleChange,
    setFieldValue,
    handleSubmit,
  } = formik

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
          <div>
            <b>
              {r.firstName} {r.lastName}
            </b>
            <div className="small muted">Roll {r.rollNo || "—"}</div>
          </div>
        </div>
      ),
      exportValue: (r) => `${r.firstName} ${r.lastName}`,
    },
    { key: "gender", label: "Gender" },
    { key: "nationality", label: "Nationality" },
    {
      key: "curriculum",
      label: "Curriculum",
      render: (r) => <Badge value={r.curriculum} color="bg-solid-green" />,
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
        onChange={(value) => {
          setTab(value)
          setPage(0)
        }}
        tabs={[
          {
            key: "all",
            label: "All",
            count: counts.all,
            color: "navy",
          },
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
        onClear={() => {
          updateFilters({
            classId: "",
            gender: "",
            hasAllergies: false,
          })
        }}
      >
        <Field label="Class">
          <select
            value={filters.classId}
            onChange={(e) =>
              updateFilters({
                ...filters,
                classId: e.target.value,
              })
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
            onChange={(e) =>
              updateFilters({
                ...filters,
                gender: e.target.value,
              })
            }
          >
            <option value="">All Genders</option>
            <option>Male</option>
            <option>Female</option>
            <option>Other</option>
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
                updateFilters({
                  ...filters,
                  hasAllergies: e.target.checked,
                })
              }
            />
            <span className="txt-red">⚠ Has allergies</span>
          </label>
        </Field>
      </FilterBar>

      <DataTable
        columns={columns}
        rows={rows}
        serverSide
        total={total}
        page={page}
        pageSize={pageSize}
        search={search}
        sortBy={sortBy}
        sortDir={sortDir}
        loading={loading}
        onSearchChange={(value) => {
          setSearch(value)
          setPage(0)
        }}
        onPageChange={(value) => {
          setPage(value)
        }}
        onPageSizeChange={(value) => {
          setPageSize(value)
          setPage(0)
        }}
        onSortChange={(key, direction) => {
          setSortBy(key)
          setSortDir(direction)
          setPage(0)
        }}
      />

      {/* Add / Edit form */}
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
                type="button"
                className="btn btn-green"
                disabled={
                  Object.keys(errors).length !== 0 || formik.isSubmitting
                }
                onClick={handleSubmit}
              >
                {formik.isSubmitting
                  ? "Saving..."
                  : modal.data
                    ? "Update Student"
                    : "Add Student"}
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
            <Field label="Gender" required>
              <select
                name="gender"
                value={values.gender}
                onChange={handleChange}
                onBlur={handleBlur}
              >
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
              {errors.gender && touched.gender ? (
                <p className="error-text">{errors.gender}</p>
              ) : null}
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
            <Field label="Nationality / Citizenship" required>
              <input
                name="nationality"
                type="text"
                value={values.nationality}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="e.g. Indian"
              />
              {errors.nationality && touched.nationality ? (
                <p className="error-text">{errors.nationality}</p>
              ) : null}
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
                <option>CBSE</option>
              </select>
              {errors.curriculum && touched.curriculum ? (
                <p className="error-text">{errors.curriculum}</p>
              ) : null}
            </Field>
            <Field label="academicYear" required>
              <input
                name="academicYear"
                type="text"
                value={values.academicYear}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {errors.academicYear && touched.academicYear ? (
                <p className="error-text">{errors.academicYear}</p>
              ) : null}
            </Field>
            <Field label="Admission Date" required>
              <input
                name="admissionDate"
                type="date"
                value={values.admissionDate}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {errors.admissionDate && touched.admissionDate ? (
                <p className="error-text">{errors.admissionDate}</p>
              ) : null}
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
                {errors.status && touched.status ? (
                  <p className="error-text">{errors.status}</p>
                ) : null}
              </Field>
            )}

            <div className="form-section">Transport</div>
            <Field label="Transport Required">
              <select
                name="transportRequired"
                value={values.transportRequired}
                onChange={async (e) => {
                  const value = e.target.value

                  await setFieldValue("transportRequired", value)

                  if (value === "no") {
                    await setFieldValue("transportRoute", "")
                  }
                }}
                onBlur={handleBlur}
              >
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
              {errors.transportRequired && touched.transportRequired ? (
                <p className="error-text">{errors.transportRequired}</p>
              ) : null}
            </Field>
            <Field
              label="Transport Route"
              required={values.transportRequired === "yes"}
            >
              <input
                name="transportRoute"
                value={values.transportRoute}
                disabled={values.transportRequired !== "yes"}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="e.g. Route 2"
              />
              {errors.transportRoute && touched.transportRoute ? (
                <p className="error-text">{errors.transportRoute}</p>
              ) : null}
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
                <Field label="Relation" required={!!values.parentName}>
                  <select
                    name="parentRelation"
                    value={values.parentRelation}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  >
                    <option value="">Select</option>
                    <option>Father</option>
                    <option>Mother</option>
                    <option>Guardian</option>
                  </select>
                  {errors.parentRelation && touched.parentRelation ? (
                    <p className="error-text">{errors.parentRelation}</p>
                  ) : null}
                </Field>
                <Field
                  label="Parent Mobile"
                  hint="Reuses existing parent if mobile matches"
                  required={!!values.parentName}
                >
                  <input
                    name="parentMobile"
                    type="text"
                    value={values.parentMobile}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
                  {errors.parentMobile && touched.parentMobile ? (
                    <p className="error-text">{errors.parentMobile}</p>
                  ) : null}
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
                <Field label="Parent Occupation" required={!!values.parentName}>
                  <input
                    name="parentOccupation"
                    type="text"
                    value={values.parentOccupation}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
                  {errors.parentOccupation && touched.parentOccupation ? (
                    <p className="error-text">{errors.parentOccupation}</p>
                  ) : null}
                </Field>

                <div className="form-section">Login Passwords</div>
                <Field
                  label="Student Login Password"
                  hint="Leave blank for default: student123"
                >
                  <input
                    name="loginPassword"
                    type="password"
                    value={values.loginPassword}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
                  {errors.loginPassword && touched.loginPassword ? (
                    <p className="error-text">{errors.loginPassword}</p>
                  ) : null}
                </Field>
                <Field
                  label="Parent Login Password"
                  hint="Leave blank for default: parent123"
                >
                  <input
                    name="parentPassword"
                    type="password"
                    value={values.parentPassword}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
                  {errors.parentPassword && touched.parentPassword ? (
                    <p className="error-text">{errors.parentPassword}</p>
                  ) : null}
                </Field>
              </>
            )}
          </div>
        </Modal>
      )}

      {/* Login credentials (shown once after adding) */}
      {modal?.type === "credentials" && (
        <CredentialsModal
          credentials={modal.data}
          name={modal.name}
          onClose={() => setModal(null)}
        />
      )}

      {/* View profile */}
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

      {/* Quick: Fees */}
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

      {/* Quick: Attendance */}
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

      {/* Quick: Results */}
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
                <FileText size={15} /> View Report Card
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

      {/* Report card */}
      {modal?.type === "reportcard" &&
        (() => {
          const s = modal.student
          const byExam = {}
          for (const r of modal.data.results) {
            if (!byExam[r.examName]) {
              byExam[r.examName] = []
            }

            byExam[r.examName].push(r)
          }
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
              </div>
            </Modal>
          )
        })()}

      {/* Quick: Parents */}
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
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <b>{p.name}</b> <Badge value={p.relation} color="bg-blue" />
              </div>
              <div className="small muted mt" style={{ marginTop: 6 }}>
                <div>
                  <b>Phone </b> - {p.mobile}
                </div>
                <div>
                  <b>Email</b> - {p.email || "no email"}
                </div>
                <div>
                  <b>Occupation</b> - {p.occupation || "—"}
                </div>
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

              setReloadKey((value) => value + 1)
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
