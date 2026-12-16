import { useEffect, useMemo, useState } from "react"
import {
  Boxes,
  Plus,
  Pencil,
  Trash2,
  ArrowDownToLine,
  ArrowUpFromLine,
  SlidersHorizontal,
  History,
} from "lucide-react"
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
import styles from "../style/Inventory.module.css"
import { useFormik } from "formik"
import {
  inventoryValidationSchema,
  stockMovementValidationSchema,
} from "../schema/Inventory.schema"

const EMPTY = {
  name: "",
  category: "Stationery",
  unit: "pieces",
  openingStock: 0,
  reorderLevel: 0,
}

export default function Inventory() {
  const { notify, user } = useApp()
  const [rows, setRows] = useState([])
  const [tab, setTab] = useState("all")
  const [modal, setModal] = useState(null)
  const [movements, setMovements] = useState([])
  const [confirmDel, setConfirmDel] = useState(null)
  const canWrite = ["admin", "clerk", "supervisor"].includes(user?.role)

  const load = () => api.get("/inventory").then(({ data }) => setRows(data))
  useEffect(() => {
    load()
  }, [])

  const isLow = (r) => (r.quantity || 0) <= (r.reorderLevel || 0)
  const counts = useMemo(
    () => ({ all: rows.length, low: rows.filter(isLow).length }),
    [rows],
  )

  const formik = useFormik({
    initialValues: EMPTY,
    validationSchema: inventoryValidationSchema,

    onSubmit: async (values) => {
      try {
        if (modal.data?._id) {
          await api.put(`/inventory/${modal.data._id}`, values)
        } else {
          await api.post("/inventory", values)
        }

        notify(modal.data ? "Item updated" : "Item saved")
        setModal(null)
        formik.resetForm()
        load()
      } catch (e) {
        notify(errMsg(e), "error")
      }
    },
  })

  const moveFormik = useFormik({
    initialValues: {
      type: "in",
      quantity: 1,
      note: "",
      issuedTo: "",
    },
    validationSchema: stockMovementValidationSchema,
    onSubmit: async (values) => {
      try {
        await api.post(`/inventory/${modal.data._id}/move`, values)
        notify(
          values.type === "in"
            ? "Stock added"
            : values.type === "issue"
              ? "Stock issued"
              : "Stock adjusted",
        )
        setModal(null)
        moveFormik.resetForm()
        load()
      } catch (e) {
        notify(errMsg(e), "error")
      }
    },
  })

  const filtered = tab === "all" ? rows : rows.filter(isLow)

  const openHistory = async (r) => {
    const { data } = await api.get(`/inventory/${r._id}/movements`)
    setMovements(data)
    setModal({ type: "history", data: r })
  }

  const openMove = (r, type) => {
    moveFormik.resetForm({
      values: {
        type,
        quantity: 1,
        note: "",
        issuedTo: "",
      },
    })

    setModal({ type: "move", data: r })
  }

  const columns = [
    { key: "name", label: "Item", render: (r) => <b>{r.name}</b> },
    {
      key: "category",
      label: "Category",
      render: (r) => <Badge value={r.category} color="bg-blue" />,
    },
    {
      key: "quantity",
      label: "In Stock",
      render: (r) => (
        <b className={isLow(r) ? `${styles.txt_red}` : ""}>
          {r.quantity} {r.unit}
          {isLow(r) ? " ⚠" : ""}
        </b>
      ),
    },
    {
      key: "reorderLevel",
      label: "Reorder Level",
      render: (r) => `${r.reorderLevel} ${r.unit}`,
    },
    {
      label: "Stock Health",
      sortable: false,
      render: (r) => (
        <Badge
          value={isLow(r) ? "Reorder now" : "OK"}
          color={isLow(r) ? "bg-red" : "bg-green"}
        />
      ),
    },
    {
      label: "Actions",
      sortable: false,
      noExport: true,
      render: (r) => (
        <div className={`${styles.row_actions}`}>
          {canWrite && (
            <>
              <button
                className={`${styles.act_green}`}
                title="Stock In"
                onClick={() => openMove(r, "in")}
              >
                <ArrowDownToLine size={15} />
              </button>
              <button
                className={`${styles.act_orange}`}
                title="Issue"
                onClick={() => openMove(r, "issue")}
              >
                <ArrowUpFromLine size={15} />
              </button>
              <button
                className={`${styles.act_purple}`}
                title="Adjust"
                onClick={() => openMove(r, "adjust")}
              >
                <SlidersHorizontal size={15} />
              </button>
            </>
          )}
          <button
            className={`${styles.act_view}`}
            title="Movement history"
            onClick={() => openHistory(r)}
          >
            <History size={15} />
          </button>
          {canWrite && (
            <button
              className={`${styles.act_edit}`}
              title="Edit"
              onClick={() => {
                formik.setValues({
                  ...EMPTY,
                  ...r,
                })
                formik.setTouched({})
                formik.setErrors({})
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
          <Boxes size={20} /> Stock / Inventory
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
            <Plus size={15} /> Add Item
          </button>
        )}
      </div>

      <StatusTabs
        active={tab}
        onChange={setTab}
        tabs={[
          { key: "all", label: "All Items", count: counts.all, color: "navy" },
          { key: "low", label: "Low Stock", count: counts.low, color: "red" },
        ]}
      />

      <DataTable columns={columns} rows={filtered} />

      {modal?.type === "form" && (
        <Modal
          title={modal.data ? "Edit Item" : "Add Item"}
          icon={Boxes}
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
                onClick={formik.submitForm}
              >
                {modal.data ? "Update" : "Add Item"}
              </button>
            </>
          }
        >
          <div className={`${styles.form_grid}`}>
            <Field label="Item Name" required>
              <input
                name="name"
                value={formik.values.name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />

              {formik.touched.name && formik.errors.name && (
                <span className={styles.error_text}>{formik.errors.name}</span>
              )}
            </Field>
            <Field label="Category">
              <select
                name="category"
                value={formik.values.category}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              >
                {[
                  "Stationery",
                  "Office",
                  "Housekeeping",
                  "Sports",
                  "Lab",
                  "Other",
                ].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              {formik.touched.category && formik.errors.category && (
                <span className={styles.error_text}>
                  {formik.errors.category}
                </span>
              )}
            </Field>
            <Field label="Unit Type">
              <select
                name="unit"
                value={formik.values.unit}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              >
                {["pieces", "pack", "box", "kg", "litre", "ream", "set"].map(
                  (u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ),
                )}
              </select>

              {formik.touched.unit && formik.errors.unit && (
                <span className={styles.error_text}>{formik.errors.unit}</span>
              )}
            </Field>
            {!modal.data && (
              <Field label="Opening Stock">
                <input
                  type="number"
                  name="openingStock"
                  min="0"
                  value={formik.values.openingStock}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />

                {formik.touched.openingStock && formik.errors.openingStock && (
                  <span className={styles.error_text}>
                    {formik.errors.openingStock}
                  </span>
                )}
              </Field>
            )}
            <Field
              label="Reorder Level"
              hint="Alert when stock falls to this level"
            >
              <input
                type="number"
                name="reorderLevel"
                min="0"
                value={formik.values.reorderLevel}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />

              {formik.touched.reorderLevel && formik.errors.reorderLevel && (
                <span className={styles.error_text}>
                  {formik.errors.reorderLevel}
                </span>
              )}
            </Field>
          </div>
        </Modal>
      )}

      {modal?.type === "move" && (
        <Modal
          title={`${
            moveFormik.values.type === "in"
              ? "Stock In"
              : moveFormik.values.type === "issue"
                ? "Issue Stock"
                : "Adjust Stock"
          } — ${modal.data.name}`}
          icon={Boxes}
          size="sm"
          onClose={() => {
            moveFormik.resetForm()
            setModal(null)
          }}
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
                onClick={moveFormik.submitForm}
              >
                Confirm
              </button>
            </>
          }
        >
          <p className={`${styles.small} ${styles.muted} ${styles.mb}`}>
            Current stock:{" "}
            <b>
              {modal.data.quantity} {modal.data.unit}
            </b>
          </p>
          <div style={{ display: "grid", gap: 12 }}>
            <Field
              label={
                moveFormik.values.type === "adjust"
                  ? "Set quantity to"
                  : "Quantity"
              }
              required
            >
              <input
                type="number"
                name="quantity"
                min="1"
                step="1"
                value={moveFormik.values.quantity}
                onChange={moveFormik.handleChange}
                onBlur={moveFormik.handleBlur}
              />

              {moveFormik.touched.quantity && moveFormik.errors.quantity && (
                <span className={styles.error}>
                  {moveFormik.errors.quantity}
                </span>
              )}
            </Field>
            {moveFormik.values.type === "issue" && (
              <Field label="Issued To" required>
                <input
                  name="issuedTo"
                  value={moveFormik.values.issuedTo}
                  placeholder="e.g. Exam Cell"
                  onChange={moveFormik.handleChange}
                  onBlur={moveFormik.handleBlur}
                />

                {moveFormik.touched.issuedTo && moveFormik.errors.issuedTo && (
                  <span className={styles.error}>
                    {moveFormik.errors.issuedTo}
                  </span>
                )}
              </Field>
            )}
            <Field label="Note">
              <input
                name="note"
                value={moveFormik.values.note}
                onChange={moveFormik.handleChange}
                onBlur={moveFormik.handleBlur}
              />

              {moveFormik.touched.note && moveFormik.errors.note && (
                <span className={styles.error}>{moveFormik.errors.note}</span>
              )}
            </Field>
          </div>
        </Modal>
      )}

      {modal?.type === "history" && (
        <Modal
          title={`Movements — ${modal.data.name}`}
          icon={History}
          onClose={() => setModal(null)}
        >
          <table className={`${styles.data_table}`}>
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Qty</th>
                <th>Balance</th>
                <th>Note</th>
                <th>By</th>
              </tr>
            </thead>
            <tbody>
              {movements.length === 0 && (
                <tr className={`${styles.empty_row}`}>
                  <td colSpan={6}>No movements yet</td>
                </tr>
              )}
              {movements.map((m) => (
                <tr key={m._id}>
                  <td>{m.date}</td>
                  <td>
                    <Badge
                      value={m.type}
                      color={
                        {
                          in: "bg-green",
                          issue: "bg-yellow",
                          adjust: "bg-purple",
                        }[m.type]
                      }
                    />
                  </td>
                  <td>{m.quantity}</td>
                  <td>
                    <b>{m.balanceAfter}</b>
                  </td>
                  <td>
                    {m.note}
                    {m.issuedTo ? ` → ${m.issuedTo}` : ""}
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
          message={`Delete item "${confirmDel.name}"?`}
          onNo={() => setConfirmDel(null)}
          onYes={async () => {
            try {
              await api.delete(`/inventory/${confirmDel._id}`)
              notify("Item deleted")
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
