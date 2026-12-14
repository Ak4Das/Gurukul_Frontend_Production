import { useEffect, useMemo, useState } from "react"
import { useSearchParams } from "react-router-dom"
import {
  UserPlus,
  Plus,
  Eye,
  XCircle,
  School,
  CheckCircle2,
  SquarePen,
  CircleQuestionMark,
} from "lucide-react"
import { api, errMsg } from "../api"
import { useApp } from "../context/AppContext"
import { useLookups } from "../hooks/useLookups"
import {
  DataTable,
  StatusTabs,
  Field,
  Modal,
  Badge,
  CredentialsModal,
} from "../components/ui"
import styles from "../style/Admissions.module.css"
import { admissionSchema } from "../schema/Admissions.schema.js"
import { enrollSchema } from "../schema/Enroll.schema.js"
import { useFormik } from "formik"

export default function Admissions() {
  const { notify, settings } = useApp()
  const { classes } = useLookups(["classes"])
  // Primary state holding the array of admission entities retrieved from the backend API.
  const [rows, setRows] = useState([])
  // Controls UI tab filtering ("all", "registered", "admitted", "rejected")
  const [tab, setTab] = useState("all")
  // controlling overlay modals on Admission page
  const [modal, setModal] = useState(null)
  // Application reject reason
  const [reason, setReason] = useState("")
  // set or get query params from URL
  const [params, setParams] = useSearchParams()

  const loadAdmissionsData = () =>
    api.get("/admissions").then(({ data }) => setRows(data))

  useEffect(() => {
    loadAdmissionsData()
  }, [])

  // From dashboard page if you click add student button then this useEffect will run
  useEffect(() => {
    if (params.get("add")) {
      setModal({ type: "form" })
    }
  }, [params])

  const counts = useMemo(
    () => ({
      all: rows.length,
      registered: rows.filter((r) => r.status === "registered").length,
      admitted: rows.filter((r) => r.status === "admitted").length,
      rejected: rows.filter((r) => r.status === "rejected").length,
    }),
    [rows],
  )

  const registeredUser =
    modal?.type === "form" && modal?.data
      ? rows.find((row) => row._id === modal.data._id)
      : null

  const initialValuesForRegistration = {
    firstName: registeredUser?.firstName || "",
    lastName: registeredUser?.lastName || "",
    gender: registeredUser?.gender || "Male",
    dob: registeredUser?.dob || "",
    nationality: registeredUser?.nationality || "Indian",
    curriculum: registeredUser?.curriculum || "CBSE",
    classAppliedFor: registeredUser?.classAppliedFor || "",
    academicYear: registeredUser?.academicYear || settings.academicYear || "",
    address: registeredUser?.address || "",
    allergies: registeredUser?.allergies || "",
    medicalNotes: registeredUser?.medicalNotes || "",
    parentName: registeredUser?.parentName || "",
    parentRelation: registeredUser?.parentRelation || "Guardian",
    parentMobile: registeredUser?.parentMobile || "",
    parentEmail: registeredUser?.parentEmail || "",
    parentOccupation: registeredUser?.parentOccupation || "",
  }

  const formik = useFormik({
    initialValues: initialValuesForRegistration,
    validationSchema: admissionSchema,
    enableReinitialize: true,
    onSubmit: async (values, action) => {
      try {
        if (modal.data?._id) {
          await api.put(`/admissions/${modal.data._id}`, values)
        } else {
          await api.post("/admissions", values)
        }
        notify("Registration saved")
        setModal(null)
        loadAdmissionsData()
        action.resetForm()
      } catch (e) {
        notify(errMsg(e), "error")
      } finally {
        action.setSubmitting(false)
      }
    },
  })

  const {
    values: regValues,
    errors: regErrors,
    touched: regTouched,
    handleBlur: regHandleBlur,
    handleChange: regHandleChange,
    handleSubmit: regHandleSubmit,
  } = formik

  const initialValuesForEnroll = {
    classId: "",
    admissionDate: "",
    transportRequired: "no",
    transportRoute: "",
    studentPassword: "",
    parentPassword: "",
  }

  const enFormik = useFormik({
    initialValues: initialValuesForEnroll,
    validationSchema: enrollSchema,
    enableReinitialize: true,
    onSubmit: async (values, action) => {
      try {
        const { data } = await api.post(
          `/admissions/${modal.data._id}/enroll`,
          values,
        )
        notify("Admission confirmed!")
        setModal({
          type: "credentials",
          data: data.credentials,
          name: `${modal.data.firstName} ${modal.data.lastName || ""}`.trim(),
        })
        loadAdmissionsData()
        action.resetForm()
      } catch (e) {
        notify(errMsg(e), "error")
      } finally {
        action.setSubmitting(false)
      }
    },
  })

  const {
    values: enValues,
    errors: enErrors,
    touched: enTouched,
    handleBlur: enHandleBlur,
    handleChange: enHandleChange,
    handleSubmit: enHandleSubmit,
  } = enFormik

  const doReject = async () => {
    try {
      await api.post(`/admissions/${modal.data._id}/reject`, { reason })
      notify("Application rejected")
      setModal(null)
      loadAdmissionsData()
    } catch (e) {
      notify(errMsg(e), "error")
    }
  }

  const filteredRows =
    tab === "all" ? rows : rows.filter((r) => r.status === tab)

  const columns = [
    {
      key: "regNo",
      label: "Reg No.",
      render: (r) => <span className={`${styles.mono}`}>{r.regNo}</span>,
    },
    {
      key: "firstName",
      label: "Applicant",
      render: (r) => (
        <b>
          {r.firstName} {r.lastName}
        </b>
      ),
    },
    { key: "gender", label: "Gender" },
    { key: "dob", label: "DOB" },
    { key: "classAppliedFor", label: "Class Applied" },
    { key: "academicYear", label: "Academic Year" },
    {
      key: "parentName",
      label: "Parent / Guardian",
      render: (r) => (
        <div>
          {r.parentName}
          <div className={`${styles.small} ${styles.muted}`}>
            {r.parentMobile}
          </div>
        </div>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (r) => (
        <div>
          <Badge value={r.status} />
        </div>
      ),
    },
    {
      label: "Actions",
      sortable: false,
      render: (r) => (
        <div className={`${styles.row_actions}`}>
          <button
            className={`${styles.act_view}`}
            title="View"
            onClick={() => setModal({ type: "view", data: r })}
          >
            <Eye size={15} />
          </button>
          {r.status === "registered" && (
            <>
              <button
                className={`${styles.act_orange}`}
                title="Edit"
                onClick={() => setModal({ type: "form", data: r })}
              >
                <SquarePen size={15} />
              </button>
              <button
                className={`${styles.act_green}`}
                title="Enroll to Class"
                onClick={() => {
                  enFormik.setValues({
                    classId: "",
                    admissionDate: new Date().toISOString().slice(0, 10),
                    transportRequired: "no",
                    transportRoute: "",
                    studentPassword: "",
                    parentPassword: "",
                  })
                  setModal({ type: "enroll", data: r })
                }}
              >
                <School size={15} />
              </button>
              <button
                className={`${styles.act_del}`}
                title="Reject"
                onClick={() => {
                  setReason("")
                  setModal({ type: "reject", data: r })
                }}
              >
                <XCircle size={15} />
              </button>
            </>
          )}
          {r.status === "rejected" && (
            <button
              className={`${styles.act_info}`}
              title="View Reason"
              onClick={() => setModal({ type: "reason", data: r })}
            >
              <CircleQuestionMark size={15} />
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
          <UserPlus size={20} /> Admissions Management
        </h2>
        <div className={`${styles.spacer}`} />
        <button
          className={`${styles.btn} ${styles.btn_green}`}
          onClick={() => {
            setModal({ type: "form" })
          }}
        >
          <Plus size={15} /> New Registration
        </button>
      </div>

      <StatusTabs
        active={tab}
        onChange={setTab}
        tabs={[
          { key: "all", label: "All", count: counts.all, color: "navy" },
          {
            key: "registered",
            label: "Registered",
            count: counts.registered,
            color: "teal",
          },
          {
            key: "admitted",
            label: "Admitted",
            count: counts.admitted,
            color: "green",
          },
          {
            key: "rejected",
            label: "Rejected",
            count: counts.rejected,
            color: "red",
          },
        ]}
      />

      <DataTable columns={columns} rows={filteredRows} />

      {/* New registration / edit */}
      {modal?.type === "form" && (
        <Modal
          title={modal.data ? "Edit Registration" : "New Registration"}
          icon={UserPlus}
          size="lg"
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
                type="button"
                disabled={
                  Object.keys(regErrors).length !== 0 || formik.isSubmitting
                }
                onClick={regHandleSubmit}
              >
                {formik.isSubmitting
                  ? "Saving..."
                  : modal.data
                    ? "Update"
                    : "Save Registration"}
              </button>
            </>
          }
        >
          <div className={`${styles.form_grid}`}>
            <div className={`${styles.form_section}`}>
              Applicant Information
            </div>
            <Field label="First Name" required>
              <input
                name="firstName"
                type="text"
                value={regValues.firstName}
                onChange={regHandleChange}
                onBlur={regHandleBlur}
                required
              />
              {regErrors.firstName && regTouched.firstName ? (
                <p className={`${styles.errorText}`}>{regErrors.firstName}</p>
              ) : null}
            </Field>
            <Field label="Last Name">
              <input
                name="lastName"
                type="text"
                value={regValues.lastName}
                onChange={regHandleChange}
                onBlur={regHandleBlur}
              />
              {regErrors.lastName && regTouched.lastName ? (
                <p className={`${styles.errorText}`}>{regErrors.lastName}</p>
              ) : null}
            </Field>
            <Field label="Gender">
              <select
                name="gender"
                value={regValues.gender}
                onChange={regHandleChange}
                onBlur={regHandleBlur}
              >
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
              {regErrors.gender && regTouched.gender ? (
                <p className={`${styles.errorText}`}>{regErrors.gender}</p>
              ) : null}
            </Field>
            <Field label="Date of Birth" required>
              <input
                name="dob"
                type="date"
                value={regValues.dob}
                onChange={regHandleChange}
                onBlur={regHandleBlur}
              />
              {regErrors.dob && regTouched.dob ? (
                <p className={`${styles.errorText}`}>{regErrors.dob}</p>
              ) : null}
            </Field>
            <Field label="Nationality" required>
              <input
                name="nationality"
                type="text"
                value={regValues.nationality}
                onChange={regHandleChange}
                onBlur={regHandleBlur}
              />
              {regErrors.nationality && regTouched.nationality ? (
                <p className={`${styles.errorText}`}>{regErrors.nationality}</p>
              ) : null}
            </Field>
            <Field label="Curriculum">
              <select
                name="curriculum"
                value={regValues.curriculum}
                onChange={regHandleChange}
                onBlur={regHandleBlur}
              >
                <option>CBSE</option>
              </select>
              {regErrors.curriculum && regTouched.curriculum ? (
                <p className={`${styles.errorText}`}>{regErrors.curriculum}</p>
              ) : null}
            </Field>
            <Field label="Class Applied For" required>
              <select
                name="classAppliedFor"
                value={regValues.classAppliedFor}
                onChange={regHandleChange}
                onBlur={regHandleBlur}
                required
              >
                <option value="">Select…</option>
                {[...new Set(classes.map((c) => c.name))].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
              {regErrors.classAppliedFor && regTouched.classAppliedFor ? (
                <p className={`${styles.errorText}`}>
                  {regErrors.classAppliedFor}
                </p>
              ) : null}
            </Field>
            <Field label="Academic Year" required>
              <input
                name="academicYear"
                type="text"
                value={regValues.academicYear}
                onChange={regHandleChange}
                onBlur={regHandleBlur}
                required
              />
              {regErrors.academicYear && regTouched.academicYear ? (
                <p className={`${styles.errorText}`}>
                  {regErrors.academicYear}
                </p>
              ) : null}
            </Field>
            <Field label="Address" full required>
              <input
                name="address"
                type="text"
                value={regValues.address}
                onChange={regHandleChange}
                onBlur={regHandleBlur}
              />
              {regErrors.address && regTouched.address ? (
                <p className={`${styles.errorText}`}>{regErrors.address}</p>
              ) : null}
            </Field>
            <div className={`${styles.form_section}`}>Medical Notes</div>
            <Field label="Allergies">
              <input
                name="allergies"
                type="text"
                value={regValues.allergies}
                onChange={regHandleChange}
                onBlur={regHandleBlur}
                placeholder="e.g. Peanuts"
              />
            </Field>
            <Field label="Health Restrictions">
              <input
                name="medicalNotes"
                type="text"
                value={regValues.medicalNotes}
                onChange={regHandleChange}
                onBlur={regHandleBlur}
              />
            </Field>
            <div className={`${styles.form_section}`}>
              Parent / Guardian Information
            </div>
            <Field label="Parent Name" required>
              <input
                name="parentName"
                type="text"
                value={regValues.parentName}
                onChange={regHandleChange}
                onBlur={regHandleBlur}
              />
              {regErrors.parentName && regTouched.parentName ? (
                <p className={`${styles.errorText}`}>{regErrors.parentName}</p>
              ) : null}
            </Field>
            <Field label="Relation" required>
              <select
                name="parentRelation"
                value={regValues.parentRelation}
                onChange={regHandleChange}
                onBlur={regHandleBlur}
              >
                <option value="">Select</option>
                <option>Father</option>
                <option>Mother</option>
                <option>Guardian</option>
              </select>
              {regErrors.parentRelation && regTouched.parentRelation ? (
                <p className={`${styles.errorText}`}>
                  {regErrors.parentRelation}
                </p>
              ) : null}
            </Field>
            <Field label="Mobile" required>
              <input
                name="parentMobile"
                type="text"
                value={regValues.parentMobile}
                onChange={regHandleChange}
                onBlur={regHandleBlur}
              />
              {regErrors.parentMobile && regTouched.parentMobile ? (
                <p className={`${styles.errorText}`}>
                  {regErrors.parentMobile}
                </p>
              ) : null}
            </Field>
            <Field label="Email">
              <input
                name="parentEmail"
                type="text"
                value={regValues.parentEmail}
                onChange={regHandleChange}
                onBlur={regHandleBlur}
              />
              {regErrors.parentEmail && regTouched.parentEmail ? (
                <p className={`${styles.errorText}`}>{regErrors.parentEmail}</p>
              ) : null}
            </Field>
            <Field label="Occupation" required>
              <input
                name="parentOccupation"
                type="text"
                value={regValues.parentOccupation}
                onChange={regHandleChange}
                onBlur={regHandleBlur}
              />
              {regErrors.parentOccupation && regTouched.parentOccupation ? (
                <p className={`${styles.errorText}`}>
                  {regErrors.parentOccupation}
                </p>
              ) : null}
            </Field>
          </div>
        </Modal>
      )}

      {/* Enroll to class */}
      {modal?.type === "enroll" && (
        <Modal
          title={`Enroll to Class — ${modal.data.firstName} ${modal.data.lastName}`}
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
                onClick={enHandleSubmit}
                disabled={
                  Object.keys(enErrors).length !== 0 || enFormik.isSubmitting
                }
              >
                <CheckCircle2 size={15} /> Confirm Admission
              </button>
            </>
          }
        >
          <div className={`${styles.form_grid}`}>
            <Field label="Class" required>
              <select
                name="classId"
                value={enValues.classId}
                onChange={enHandleChange}
                onBlur={enHandleBlur}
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
              {enErrors.classId && enTouched.classId ? (
                <p className={`${styles.errorText}`}>{enErrors.classId}</p>
              ) : null}
            </Field>
            <Field label="Admission Date">
              <input
                name="admissionDate"
                type="date"
                value={enValues.admissionDate}
                onChange={enHandleChange}
                onBlur={enHandleBlur}
              />
              {enErrors.admissionDate && enTouched.admissionDate ? (
                <p className={`${styles.errorText}`}>
                  {enErrors.admissionDate}
                </p>
              ) : null}
            </Field>
            <Field
              label="Student Login Password"
              hint="Leave blank for default: student123"
            >
              <input
                name="studentPassword"
                type="password"
                value={enValues.studentPassword}
                onChange={enHandleChange}
                onBlur={enHandleBlur}
              />
              {enErrors.studentPassword && enTouched.studentPassword ? (
                <p className={`${styles.errorText}`}>
                  {enErrors.studentPassword}
                </p>
              ) : null}
            </Field>
            <Field
              label="Parent Login Password"
              hint="Leave blank for default: parent123"
            >
              <input
                name="parentPassword"
                type="password"
                value={enValues.parentPassword}
                onChange={enHandleChange}
                onBlur={enHandleBlur}
              />
              {enErrors.parentPassword && enTouched.parentPassword ? (
                <p className={`${styles.errorText}`}>
                  {enErrors.parentPassword}
                </p>
              ) : null}
            </Field>
            <Field label="Transport Required">
              <select
                name="transportRequired"
                value={enValues.transportRequired}
                onChange={async (e) => {
                  const value = e.target.value

                  await enFormik.setValues({
                    ...enValues,
                    transportRequired: value,
                    transportRoute:
                      value === "no" ? "" : enValues.transportRoute,
                  })
                }}
                onBlur={enHandleBlur}
              >
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
              {enErrors.transportRequired && enTouched.transportRequired ? (
                <p className={`${styles.errorText}`}>
                  {enErrors.transportRequired}
                </p>
              ) : null}
            </Field>
            <Field
              label="Transport Route"
              required={enValues.transportRequired === "yes"}
            >
              <input
                name="transportRoute"
                type="text"
                value={enValues.transportRoute}
                disabled={enValues.transportRequired === "no"}
                onChange={enHandleChange}
                onBlur={enHandleBlur}
                placeholder="e.g. Route 1"
              />
              {enErrors.transportRoute && enTouched.transportRoute ? (
                <p className={`${styles.errorText}`}>
                  {enErrors.transportRoute}
                </p>
              ) : null}
            </Field>
          </div>
          <p className={`${styles.small} ${styles.muted} ${styles.mt}`}>
            Confirming admission creates the student record, links/creates the
            parent, and generates login accounts automatically.
          </p>
        </Modal>
      )}

      {/* Login credentials (shown once after enrolling) */}
      {modal?.type === "credentials" && (
        <CredentialsModal
          credentials={modal.data}
          name={modal.name}
          onClose={() => setModal(null)}
        />
      )}

      {/* Reject */}
      {modal?.type === "reject" && (
        <Modal
          title="Reject Application"
          icon={XCircle}
          size="sm"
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
                className={`${styles.btn} ${styles.btn_red}`}
                onClick={doReject}
              >
                Reject Application
              </button>
            </>
          }
        >
          <Field label="Reason for rejection" required full>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Age criteria not met"
              required
            />
          </Field>
        </Modal>
      )}

      {/* View reason */}
      {modal?.type === "reason" && (
        <Modal
          title="Rejection Reason"
          icon={XCircle}
          size="sm"
          onClose={() => setModal(null)}
        >
          <p>
            <b>
              {modal.data.firstName} {modal.data.lastName}
            </b>{" "}
            ({modal.data.regNo})
          </p>
          <p
            className={`${styles.mt}`}
            style={{
              background: "#fee2e2",
              padding: 12,
              borderRadius: 8,
              color: "#b91c1c",
            }}
          >
            {modal.data.rejectReason}
          </p>
        </Modal>
      )}

      {/* View */}
      {modal?.type === "view" && (
        <Modal
          title={`${modal.data.firstName} ${modal.data.lastName} — ${modal.data.regNo}`}
          icon={Eye}
          onClose={() => setModal(null)}
        >
          <div className={`${styles.form_grid}`}>
            {[
              ["Status", modal.data.status],
              ["Gender", modal.data.gender],
              ["DOB", modal.data.dob],
              ["Nationality", modal.data.nationality],
              ["Class Applied", modal.data.classAppliedFor],
              ["Academic Year", modal.data.academicYear],
              [
                "Parent",
                `${modal.data.parentName} (${modal.data.parentRelation})`,
              ],
              ["Parent Mobile", modal.data.parentMobile],
              ["Parent Email", modal.data.parentEmail],
              ["Address", modal.data.address],
              ["Admission #", modal.data.admissionNo],
            ].map(([k, v]) => (
              <div key={k} className={`${styles.field}`}>
                <label>{k}</label>
                <div style={{ fontWeight: 600 }}>{v || "—"}</div>
              </div>
            ))}
          </div>
        </Modal>
      )}
    </>
  )
}
