import { useEffect, useMemo, useState } from "react"
import { useSearchParams } from "react-router-dom"
import {
  Users as UsersIcon,
  Plus,
  KeyRound,
  Ban,
  CheckCircle2,
  Pencil,
  Trash2,
} from "lucide-react"
import { api, errMsg } from "../api"
import { useApp } from "../context/AppContext"
import {
  DataTable,
  StatusTabs,
  FilterBar,
  Field,
  Modal,
  Badge,
  Confirm,
} from "../components/ui"
import { useFormik } from "formik"
import { userValidationSchema } from "../schema/User.schema"

const EMPTY = {
  username: "",
  fullName: "",
  email: "",
  mobile: "",
  password: "",
  role: "",
  gender: "Male",
  dob: "",
  qualification: "",
  specialization: "",
  address: "",
  status: "active",
}

const ROLE_COLORS = {
  admin: "bg-navy",
  clerk: "bg-blue",
  supervisor: "bg-purple",
  teacher: "bg-teal",
  student: "bg-green",
  parent: "bg-pink",
}

export default function Users() {
  const { notify, user } = useApp()
  // Primary state holding the array of user entities retrieved from the backend API.
  const [rows, setRows] = useState([])
  // Controls UI tab filtering ("all", "active", "inactive", "suspended")
  const [tab, setTab] = useState("all")
  // Controls users filter preferences
  const [filters, setFilters] = useState({ role: "", gender: "" })
  // controlling overlay modals on users page
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState(EMPTY)
  // Control mount or unmount confirm component
  const [confirmDel, setConfirmDel] = useState(null)
  // if add teacher btn clicked from dashboard then add user form will open with role as teacher
  const [params] = useSearchParams()
  const isAdmin = user?.role === "admin"

  const load = () => api.get("/users").then(({ data }) => setRows(data))

  useEffect(() => {
    load()
  }, [])

  useEffect(() => {
    const add = params.get("add")
    if (add) {
      setForm({ ...EMPTY, role: add === "1" ? "" : add })
      setModal({ type: "form" })
    }
  }, [params])

  const counts = useMemo(
    () => ({
      all: rows.length,
      active: rows.filter((r) => r.status === "active").length,
      inactive: rows.filter((r) => r.status === "inactive").length,
      suspended: rows.filter((r) => r.status === "suspended").length,
    }),
    [rows],
  )

  const filtered = useMemo(
    () =>
      rows.filter((r) => {
        if (tab !== "all" && r.status !== tab) {
          return false
        }
        if (filters.role && r.role !== filters.role) {
          return false
        }
        if (filters.gender && r.gender !== filters.gender) {
          return false
        }
        return true
      }),
    [rows, tab, filters],
  )

  const existingUser =
    modal?.type === "form" && modal?.data
      ? rows.find((row) => row._id === modal.data._id)
      : null

  const initialValues = {
    username: existingUser?.username || "",
    fullName: existingUser?.fullName || "",
    email: existingUser?.email || "",
    mobile: existingUser?.mobile || "",
    password: existingUser?.password || "",
    role: existingUser?.role || "",
    gender: existingUser?.gender || "Male",
    status: existingUser?.status || "active",
    dob: existingUser?.dob || "",
    qualification: existingUser?.qualification || "",
    specialization: existingUser?.specialization || "",
    address: existingUser?.address || "",
    joined: new Date().toISOString().slice(0, 10),
  }

  const formik = useFormik({
    initialValues: initialValues,
    validationSchema: userValidationSchema,
    enableReinitialize: true,
    onSubmit: async (values, action) => {
      try {
        if (modal.data?._id) {
          await api.put(`/users/${modal.data._id}`, values)
        } else {
          await api.post("/users", values)
        }
        notify("User saved")
        setModal(null)
        load()
        action.resetForm()
      } catch (e) {
        notify(errMsg(e), "error")
      }
    },
  })

  const { values, errors, touched, handleBlur, handleChange, handleSubmit } =
    formik

  const resetPassword = async (r) => {
    const newPassword = prompt(`New password for ${r.username}:`, "welcome123")
    if (!newPassword) return
    try {
      await api.post(`/users/${r._id}/reset-password`, { newPassword })
      notify(`Password reset for ${r.username}`)
    } catch (e) {
      notify(errMsg(e), "error")
    }
  }

  const setStatus = async (r, status) => {
    try {
      await api.post(`/users/${r._id}/status`, { status })
      notify(`User ${status === "active" ? "activated" : "suspended"}`)
      load()
    } catch (e) {
      notify(errMsg(e), "error")
    }
  }

  const columns = [
    {
      key: "fullName",
      label: "User",
      render: (r) => (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span className="badge bg-navy">
            {(r.fullName || "?")
              .split(" ")
              .map((w) => w[0])
              .slice(0, 2)
              .join("")}
          </span>
          <div>
            <b>{r.fullName}</b>
            <div className="small muted">@{r.username}</div>
          </div>
        </div>
      ),
    },
    { key: "email", label: "Email" },
    { key: "mobile", label: "Mobile" },
    {
      key: "role",
      label: "Role",
      render: (r) => <Badge value={r.role} color={ROLE_COLORS[r.role]} />,
    },
    { key: "gender", label: "Gender" },
    {
      key: "status",
      label: "Status",
      render: (r) => <Badge value={r.status} />,
    },
    { key: "joined", label: "Joined" },
    {
      label: "Actions",
      sortable: false,
      noExport: true,
      render: (r) =>
        isAdmin && (
          <div className="row-actions">
            <button
              className="act-orange"
              title="Reset password"
              onClick={() => resetPassword(r)}
            >
              <KeyRound size={15} />
            </button>
            {r.status !== "suspended" ? (
              <button
                className="act-del"
                title="Suspend"
                onClick={() => setStatus(r, "suspended")}
              >
                <Ban size={15} />
              </button>
            ) : (
              <button
                className="act-green"
                title="Activate"
                onClick={() => setStatus(r, "active")}
              >
                <CheckCircle2 size={15} />
              </button>
            )}
            <button
              className="act-edit"
              title="Edit"
              onClick={() => {
                setForm({ ...EMPTY, ...r, password: "" })
                setModal({ type: "form", data: r })
              }}
            >
              <Pencil size={15} />
            </button>
            <button
              className="act-del"
              title="Delete"
              onClick={() => setConfirmDel(r)}
            >
              <Trash2 size={15} />
            </button>
          </div>
        ),
    },
  ]

  return (
    <>
      <div className="page-head">
        <h2>
          <UsersIcon size={20} /> Users Management
        </h2>
        <div className="spacer" />
        {isAdmin && (
          <button
            className="btn btn-green"
            onClick={() => {
              setForm(EMPTY)
              setModal({ type: "form" })
            }}
          >
            <Plus size={15} /> Add User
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
            key: "suspended",
            label: "Suspended",
            count: counts.suspended,
            color: "red",
          },
        ]}
      />

      <FilterBar onClear={() => setFilters({ role: "", gender: "" })}>
        <Field label="Role">
          <select
            value={filters.role}
            onChange={(e) => setFilters({ ...filters, role: e.target.value })}
          >
            <option value="">Role</option>
            {["admin", "clerk", "supervisor", "teacher"].map((x) => (
              <option key={x}>{x}</option>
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
      </FilterBar>

      <DataTable columns={columns} rows={filtered} />

      {modal?.type === "form" && (
        <Modal
          title={modal.data ? "Edit User" : "Add User"}
          icon={UsersIcon}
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
                {modal.data ? "Update User" : "Add User"}
              </button>
            </>
          }
        >
          <div className="form-grid">
            <div className="form-section">Account</div>
            <Field label="Username" required>
              <input
                name="username"
                type="text"
                value={values.username}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {errors.username && touched.username ? (
                <p className="error-text">{errors.username}</p>
              ) : null}
            </Field>
            <Field label="Full Name" required>
              <input
                name="fullName"
                type="text"
                value={values.fullName}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {errors.fullName && touched.fullName ? (
                <p className="error-text">{errors.fullName}</p>
              ) : null}
            </Field>
            <Field label="Email" required>
              <input
                name="email"
                type="text"
                value={values.email}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {errors.email && touched.email ? (
                <p className="error-text">{errors.email}</p>
              ) : null}
            </Field>
            <Field label="Mobile" required>
              <input
                name="mobile"
                type="text"
                value={values.mobile}
                placeholder="+91 300 0000000"
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {errors.mobile && touched.mobile ? (
                <p className="error-text">{errors.mobile}</p>
              ) : null}
            </Field>
            <Field
              label={
                modal.data ? "New Password (leave blank to keep)" : "Password"
              }
              required={!modal.data}
            >
              <input
                name="password"
                type="password"
                value={values.password}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {errors.password && touched.password ? (
                <p className="error-text">{errors.password}</p>
              ) : null}
            </Field>
            <Field label="Role" required>
              <select
                name="role"
                value={values.role}
                onChange={handleChange}
                onBlur={handleBlur}
              >
                <option value="">Select role…</option>
                {["admin", "clerk", "teacher", "supervisor"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
              {errors.role && touched.role ? (
                <p className="error-text">{errors.role}</p>
              ) : null}
            </Field>
            <Field label="Gender">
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
            <Field label="Status">
              <select
                name="status"
                value={values.status}
                onChange={handleChange}
                onBlur={handleBlur}
              >
                <option>active</option>
                <option>inactive</option>
                <option>suspended</option>
              </select>
              {errors.status && touched.status ? (
                <p className="error-text">{errors.status}</p>
              ) : null}
            </Field>
            <div className="form-section">Personal & Professional</div>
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
            <Field label="Qualification" required>
              <input
                name="qualification"
                type="text"
                value={values.qualification}
                placeholder="e.g. M.Sc Mathematics"
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {errors.qualification && touched.qualification ? (
                <p className="error-text">{errors.qualification}</p>
              ) : null}
            </Field>
            <Field label="Specialization" required>
              <input
                name="specialization"
                type="text"
                value={values.specialization}
                placeholder="e.g. Mathematics"
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {errors.specialization && touched.specialization ? (
                <p className="error-text">{errors.specialization}</p>
              ) : null}
            </Field>
            <Field label="Address" required>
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
          </div>
        </Modal>
      )}

      {confirmDel && (
        <Confirm
          message={`Delete user "${confirmDel.username}"?`}
          onNo={() => setConfirmDel(null)}
          onYes={async () => {
            try {
              await api.delete(`/users/${confirmDel._id}`)
              notify("User deleted")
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
