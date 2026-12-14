import { useEffect, useState } from "react"
import {
  UsersRound,
  Plus,
  Pencil,
  Trash2,
  GraduationCap,
  Link2,
} from "lucide-react"
import { api, errMsg } from "../api"
import { useApp } from "../context/AppContext"
import { useLookups, className } from "../hooks/useLookups"
import { DataTable, Field, Modal, Badge, Confirm } from "../components/ui"
import styles from "../style/Parents.module.css"
import { useFormik } from "formik"
import { parentValidationSchema } from "../schema/Parents.schema"

const EMPTY = {
  name: "",
  relation: "Father",
  mobile: "",
  email: "",
  occupation: "",
  address: "",
  status: "active",
}

export default function Parents() {
  const { notify, user } = useApp()
  const { students, classes, reload } = useLookups(["students", "classes"])
  const [rows, setRows] = useState([])
  const [modal, setModal] = useState(null)
  const [confirmDel, setConfirmDel] = useState(null)
  const [linkStudentId, setLinkStudentId] = useState("")
  const [linking, setLinking] = useState(false)
  const [confirmUnlink, setConfirmUnlink] = useState(null)
  const canWrite = ["admin", "clerk", "supervisor"].includes(user?.role)

  const load = () => api.get("/parents").then(({ data }) => setRows(data))
  useEffect(() => {
    load()
  }, [])

  const childrenOf = (pid) =>
    students.filter((s) => (s.parentIds || []).includes(pid))

  const formik = useFormik({
    initialValues:
      modal?.type === "form" && modal.data
        ? {
            name: modal.data.name || "",
            relation: modal.data.relation || "Father",
            mobile: modal.data.mobile || "",
            email: modal.data.email || "",
            occupation: modal.data.occupation || "",
            address: modal.data.address || "",
            status: modal.data.status || "active",
          }
        : EMPTY,

    validationSchema: parentValidationSchema,

    enableReinitialize: true,

    onSubmit: async (values, { setSubmitting }) => {
      try {
        if (modal.data?._id) {
          await api.put(`/parents/${modal.data._id}`, values)
        } else {
          await api.post("/parents", values)
        }

        notify("Parent saved")
        setModal(null)
        load()
      } catch (e) {
        notify(errMsg(e), "error")
      } finally {
        setSubmitting(false)
      }
    },
  })

  useEffect(() => {
    if (modal?.type !== "children") {
      setLinkStudentId("")
    }
  }, [modal])

  const linkChild = async () => {
    if (!linkStudentId || !modal?.data?._id) return
    try {
      setLinking(true)
      const s = students.find((x) => String(x._id) === String(linkStudentId))
      if (!s) return
      const parentIds = [...new Set([...(s.parentIds || []), modal.data._id])]
      await api.put(`/students/${s._id}`, { parentIds })
      notify(`Linked ${s.firstName} to ${modal.data.name}`)
      setLinkStudentId("")
      await reload()
    } catch (e) {
      notify(errMsg(e), "error")
    } finally {
      setLinking(false)
    }
  }

  const unlinkChild = async (s) => {
    try {
      await api.put(`/students/${s._id}`, {
        parentIds: (s.parentIds || []).filter(
          (id) => String(id) !== String(modal.data._id),
        ),
      })
      notify(`Unlinked ${s.firstName}`)
      await reload()
    } catch (e) {
      notify(errMsg(e), "error")
    }
  }

  const columns = [
    { key: "name", label: "Parent", render: (r) => <b>{r.name}</b> },
    {
      key: "relation",
      label: "Relation",
      render: (r) => <Badge value={r.relation} color="bg-blue" />,
    },
    { key: "mobile", label: "Mobile" },
    { key: "email", label: "Email" },
    { key: "occupation", label: "Occupation" },
    {
      label: "Children",
      value: (r) => childrenOf(r._id).length,
      render: (r) => (
        <span
          className={`${styles.link_like}`}
          onClick={() => setModal({ type: "children", data: r })}
        >
          {childrenOf(r._id).length} linked
        </span>
      ),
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
            title="Linked children"
            onClick={() => setModal({ type: "children", data: r })}
          >
            <GraduationCap size={15} />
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
          <UsersRound size={20} /> Parents Management
        </h2>
        <div className={`${styles.spacer}`} />
        {canWrite && (
          <button
            className={`${styles.btn} ${styles.btn_green}`}
            onClick={() => {
              setModal({ type: "form" })
            }}
          >
            <Plus size={15} /> Add Parent
          </button>
        )}
      </div>

      <p className={`${styles.muted} ${styles.small} ${styles.mb}`}>
        Parents are added automatically when a student is registered with parent
        details. You can also link multiple children to one parent so they see
        all siblings in a single dashboard.
      </p>

      <DataTable columns={columns} rows={rows} />

      {modal?.type === "form" && (
        <Modal
          title={modal.data ? "Edit Parent" : "Add Parent"}
          icon={UsersRound}
          onClose={() => setModal(null)}
          footer={
            <>
              <button
                type="button"
                className={`${styles.btn} ${styles.btn_gray}`}
                onClick={() => setModal(null)}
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
                    ? "Update"
                    : "Add"}
              </button>
            </>
          }
        >
          <div className="form-grid">
            <Field label="Name" required>
              <input
                name="name"
                value={formik.values.name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />

              {formik.touched.name && formik.errors.name && (
                <span className={styles.error}>{formik.errors.name}</span>
              )}
            </Field>
            <Field label="Relation">
              <select
                name="relation"
                value={formik.values.relation}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              >
                <option value="Father">Father</option>
                <option value="Mother">Mother</option>
                <option value="Guardian">Guardian</option>
              </select>

              {formik.touched.relation && formik.errors.relation && (
                <span className={styles.error}>{formik.errors.relation}</span>
              )}
            </Field>
            <Field label="Mobile" required>
              <input
                name="mobile"
                value={formik.values.mobile}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />

              {formik.touched.mobile && formik.errors.mobile && (
                <span className={styles.error}>{formik.errors.mobile}</span>
              )}
            </Field>
            <Field label="Email">
              <input
                type="email"
                name="email"
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />

              {formik.touched.email && formik.errors.email && (
                <span className={styles.error}>{formik.errors.email}</span>
              )}
            </Field>
            <Field label="Occupation" required>
              <input
                name="occupation"
                value={formik.values.occupation}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />

              {formik.touched.occupation && formik.errors.occupation && (
                <span className={styles.error}>{formik.errors.occupation}</span>
              )}
            </Field>
            <Field label="Status">
              <select
                name="status"
                value={formik.values.status}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              >
                <option value="active">active</option>
                <option value="inactive">inactive</option>
              </select>

              {formik.touched.status && formik.errors.status && (
                <span className={styles.error}>{formik.errors.status}</span>
              )}
            </Field>
            <Field label="Address" full required>
              <input
                name="address"
                value={formik.values.address}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />

              {formik.touched.address && formik.errors.address && (
                <span className={styles.error}>{formik.errors.address}</span>
              )}
            </Field>
          </div>
        </Modal>
      )}

      {modal?.type === "children" && (
        <Modal
          title={`Linked Children — ${modal.data.name}`}
          icon={GraduationCap}
          onClose={() => setModal(null)}
        >
          {childrenOf(modal.data._id).map((s) => (
            <div
              key={s._id}
              className={`${styles.card} ${styles.card_pad} ${styles.mb}`}
              style={{
                border: "1px solid var(--border)",
                boxShadow: "none",
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              <span className={`${styles.badge} ${styles.bg_navy}`}>S</span>
              <div style={{ flex: 1 }}>
                <b>
                  {s.firstName} {s.lastName}
                </b>
                <div className={`${styles.small} ${styles.muted}`}>
                  {s.admissionNo} · {className(classes, s.classId)}
                </div>
              </div>
              {canWrite && (
                <button
                  className={`${styles.btn} ${styles.btn_xs} ${styles.btn_red}`}
                  onClick={() => setConfirmUnlink(s)}
                >
                  Unlink
                </button>
              )}
            </div>
          ))}
          {childrenOf(modal.data._id).length === 0 && (
            <p className={`${styles.muted} ${styles.mb}`}>
              No children linked yet.
            </p>
          )}
          {canWrite && (
            <div
              style={{
                display: "flex",
                gap: 8,
                alignItems: "flex-end",
                marginTop: 10,
              }}
            >
              <Field label="Link another child">
                <select
                  value={linkStudentId}
                  onChange={(e) => setLinkStudentId(e.target.value)}
                >
                  <option value="">Select student…</option>
                  {students
                    .filter(
                      (s) =>
                        !(s.parentIds || []).some(
                          (id) => String(id) === String(modal.data._id),
                        ),
                    )
                    .map((s) => (
                      <option key={s._id} value={s._id}>
                        {s.firstName} {s.lastName} ({s.admissionNo})
                      </option>
                    ))}
                </select>
              </Field>
              <button
                className={`${styles.btn} ${styles.btn_navy} ${styles.btn_sm}`}
                disabled={!linkStudentId || linking}
                onClick={linkChild}
              >
                <Link2 size={14} /> Link
              </button>
            </div>
          )}
        </Modal>
      )}

      {confirmUnlink && (
        <Confirm
          message={`Unlink ${confirmUnlink.firstName} from ${modal.data.name}?`}
          onNo={() => setConfirmUnlink(null)}
          onYes={async () => {
            await unlinkChild(confirmUnlink)
            setConfirmUnlink(null)
          }}
        />
      )}

      {confirmDel && (
        <Confirm
          message={`Delete parent "${confirmDel.name}"?`}
          onNo={() => setConfirmDel(null)}
          onYes={async () => {
            try {
              await api.delete(`/parents/${confirmDel._id}`)
              notify("Parent deleted")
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
