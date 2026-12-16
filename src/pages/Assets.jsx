import { useEffect, useMemo, useState } from "react"
import { Package, Plus, Pencil, Trash2, Wrench, Eye } from "lucide-react"
import { api, errMsg } from "../api"
import { useApp } from "../context/AppContext"
import {
  DataTable,
  StatusTabs,
  Field,
  Modal,
  Badge,
  Confirm,
} from "../components/ui"
import styles from "../style/Assets.module.css"
import { useFormik } from "formik"
import { assetValidationSchema } from "../schema/Assets.schema"

const EMPTY = {
  name: "",
  category: "Electronics",
  location: "",
  purchaseDate: "",
  cost: 0,
  status: "in-use",
}

export default function Assets() {
  const { notify, settings, user } = useApp()
  const [rows, setRows] = useState([])
  const [tab, setTab] = useState("all")
  const [modal, setModal] = useState(null)
  const [maint, setMaint] = useState({
    date: new Date().toISOString().slice(0, 10),
    description: "",
    cost: 0,
  })
  const [confirmDel, setConfirmDel] = useState(null)
  const cur = settings.currency || "₹"
  const canWrite = ["admin", "clerk", "supervisor"].includes(user?.role)

  const load = () => api.get("/assets").then(({ data }) => setRows(data))
  useEffect(() => {
    load()
  }, [])

  const counts = useMemo(
    () => ({
      all: rows.length,
      "in-use": rows.filter((r) => r.status === "in-use").length,
      "in-repair": rows.filter((r) => r.status === "in-repair").length,
      available: rows.filter((r) => r.status === "available").length,
    }),
    [rows],
  )

  const formik = useFormik({
    initialValues: EMPTY,

    enableReinitialize: true,

    validationSchema: assetValidationSchema,

    onSubmit: async (values, { setSubmitting }) => {
      try {
        const payload = {
          name: values.name.trim(),
          category: values.category,
          location: values.location.trim(),
          purchaseDate: values.purchaseDate,
          cost: Number(values.cost),
          status: values.status,
        }

        if (modal?.data?._id) {
          await api.put(`/assets/${modal.data._id}`, payload)
        } else {
          await api.post("/assets", payload)
        }

        notify("Asset saved")
        setModal(null)
        await load()
      } catch (e) {
        notify(errMsg(e), "error")
      } finally {
        setSubmitting(false)
      }
    },
  })

  const filtered = tab === "all" ? rows : rows.filter((r) => r.status === tab)

  const addMaintenance = async () => {
    try {
      await api.post(`/assets/${modal.data._id}/maintenance`, maint)
      notify("Maintenance logged (expense recorded in Daily Accounts)")
      setModal(null)
      load()
    } catch (e) {
      notify(errMsg(e), "error")
    }
  }

  const maintTotal = (r) =>
    (r.maintenance || []).reduce((s, m) => s + (m.cost || 0), 0)

  const columns = [
    {
      key: "tag",
      label: "Asset Tag",
      render: (r) => <span className={`${styles.mono}`}>{r.tag}</span>,
    },
    { key: "name", label: "Asset", render: (r) => <b>{r.name}</b> },
    {
      key: "category",
      label: "Category",
      render: (r) => <Badge value={r.category} color="bg-blue" />,
    },
    { key: "location", label: "Location" },
    { key: "purchaseDate", label: "Purchased" },
    {
      key: "cost",
      label: "Cost",
      value: (r) => r.cost,
      render: (r) => `${cur}${(r.cost || 0).toLocaleString()}`,
    },
    {
      label: "Maintenance",
      value: (r) => maintTotal(r),
      render: (r) => (
        <span
          className={`${styles.link_like}`}
          onClick={() => setModal({ type: "history", data: r })}
        >
          {(r.maintenance || []).length} logs · {cur}
          {maintTotal(r).toLocaleString()}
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
            title="Maintenance history"
            onClick={() => setModal({ type: "history", data: r })}
          >
            <Eye size={15} />
          </button>
          {canWrite && (
            <button
              className={`${styles.act_orange}`}
              title="Log maintenance"
              onClick={() => {
                setMaint({
                  date: new Date().toISOString().slice(0, 10),
                  description: "",
                  cost: 0,
                })
                setModal({ type: "maint", data: r })
              }}
            >
              <Wrench size={15} />
            </button>
          )}
          {canWrite && (
            <button
              className={`${styles.act_edit}`}
              title="Edit"
              onClick={() => {
                formik.resetForm({
                  values: {
                    name: r.name || "",
                    category: r.category || "Electronics",
                    location: r.location || "",
                    purchaseDate: r.purchaseDate || "",
                    cost: r.cost ?? 0,
                    status: r.status || "in-use",
                  },
                })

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
          <Package size={20} /> Assets Management
        </h2>
        <div className={`${styles.spacer}`} />
        {canWrite && (
          <button
            className={`${styles.btn} ${styles.btn_green}`}
            onClick={() => {
              formik.resetForm({ values: EMPTY })
              setModal({ type: "form" })
            }}
          >
            <Plus size={15} /> Add Asset
          </button>
        )}
      </div>

      <StatusTabs
        active={tab}
        onChange={setTab}
        tabs={[
          {
            key: "all",
            label: "All",
            count: counts.all,
            color: "navy",
          },
          {
            key: "in-use",
            label: "In Use",
            count: counts["in-use"],
            color: "green",
          },
          {
            key: "in-repair",
            label: "In Repair",
            count: counts["in-repair"],
            color: "orange",
          },
          {
            key: "available",
            label: "Available",
            count: counts.available,
            color: "blue",
          },
        ]}
      />

      <DataTable columns={columns} rows={filtered} />

      {modal?.type === "form" && (
        <Modal
          title={modal.data ? "Edit Asset" : "Add Asset"}
          icon={Package}
          onClose={() => setModal(null)}
          footer={
            <>
              <button
                type="button"
                className={`${styles.btn} ${styles.btn_gray}`}
                onClick={() => setModal(null)}
                disabled={formik.isSubmitting}
              >
                Cancel
              </button>

              <button
                type="button"
                className={`${styles.btn} ${styles.btn_green}`}
                onClick={formik.handleSubmit}
                disabled={formik.isSubmitting}
              >
                {formik.isSubmitting
                  ? "Saving..."
                  : modal.data
                    ? "Update"
                    : "Add Asset"}
              </button>
            </>
          }
        >
          <div className={`${styles.form_grid}`}>
            <Field
              label="Asset Name"
              required
              full
              hint={
                !modal.data
                  ? "Asset tag (AST-xxxxx) will be auto-generated"
                  : `Tag: ${modal.data.tag}`
              }
            >
              <input
                name="name"
                value={formik.values.name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />

              {formik.touched.name && formik.errors.name && (
                <span className="error-text">{formik.errors.name}</span>
              )}
            </Field>

            <Field label="Category" required>
              <select
                name="category"
                value={formik.values.category}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              >
                {[
                  "Electronics",
                  "Lab Equipment",
                  "Furniture",
                  "Vehicle",
                  "Appliances",
                  "Sports",
                  "Other",
                ].map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>

              {formik.touched.category && formik.errors.category && (
                <span className="error-text">{formik.errors.category}</span>
              )}
            </Field>

            <Field label="Location" required>
              <input
                name="location"
                value={formik.values.location}
                placeholder="e.g. Room 101"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />

              {formik.touched.location && formik.errors.location && (
                <span className="error-text">{formik.errors.location}</span>
              )}
            </Field>

            <Field label="Purchase Date" required>
              <input
                type="date"
                name="purchaseDate"
                value={formik.values.purchaseDate}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />

              {formik.touched.purchaseDate && formik.errors.purchaseDate && (
                <span className="error-text">
                  {formik.errors.purchaseDate}
                </span>
              )}
            </Field>

            <Field label="Cost" required>
              <input
                type="number"
                name="cost"
                min="0"
                step="0.01"
                value={formik.values.cost}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />

              {formik.touched.cost && formik.errors.cost && (
                <span className="error-text">{formik.errors.cost}</span>
              )}
            </Field>

            <Field label="Status" required>
              <select
                name="status"
                value={formik.values.status}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              >
                {[
                  { value: "in-use", label: "In Use" },
                  { value: "in-repair", label: "In Repair" },
                  { value: "available", label: "Available" },
                ].map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>

              {formik.touched.status && formik.errors.status && (
                <span className="error-text">{formik.errors.status}</span>
              )}
            </Field>
          </div>
        </Modal>
      )}

      {modal?.type === "maint" && (
        <Modal
          title={`Log Maintenance — ${modal.data.name}`}
          icon={Wrench}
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
                className={`${styles.btn} ${styles.btn_green}`}
                onClick={addMaintenance}
              >
                Log Maintenance
              </button>
            </>
          }
        >
          <div style={{ display: "grid", gap: 12 }}>
            <Field label="Date">
              <input
                type="date"
                value={maint.date}
                onChange={(e) => setMaint({ ...maint, date: e.target.value })}
              />
            </Field>
            <Field label="Description" required>
              <input
                value={maint.description}
                placeholder="e.g. Lamp replacement"
                onChange={(e) =>
                  setMaint({ ...maint, description: e.target.value })
                }
              />
            </Field>
            <Field label="Cost" hint="Recorded as an expense in Daily Accounts">
              <input
                type="number"
                value={maint.cost}
                onChange={(e) => setMaint({ ...maint, cost: e.target.value })}
              />
            </Field>
          </div>
        </Modal>
      )}

      {modal?.type === "history" && (
        <Modal
          title={`Maintenance History — ${modal.data.name} (${modal.data.tag})`}
          icon={Eye}
          onClose={() => setModal(null)}
        >
          <table className={`${styles.data_table}`}>
            <thead>
              <tr>
                <th>Date</th>
                <th>Description</th>
                <th>Cost</th>
                <th>By</th>
              </tr>
            </thead>
            <tbody>
              {(modal.data.maintenance || []).length === 0 && (
                <tr className={`${styles.empty_row}`}>
                  <td colSpan={4}>No maintenance history</td>
                </tr>
              )}
              {(modal.data.maintenance || []).map((m, i) => (
                <tr key={i}>
                  <td>{m.date}</td>
                  <td>{m.description}</td>
                  <td>
                    {cur}
                    {(m.cost || 0).toLocaleString()}
                  </td>
                  <td>{m.by}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Modal>
      )}

      {confirmDel && (
        <Confirm
          message={`Delete asset "${confirmDel.name}" (${confirmDel.tag})?`}
          onNo={() => setConfirmDel(null)}
          onYes={async () => {
            try {
              await api.delete(`/assets/${confirmDel._id}`)
              notify("Asset deleted")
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
