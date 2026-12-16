import { useEffect, useMemo, useState } from "react"
import { Landmark, Plus, Pencil, Trash2, Eye } from "lucide-react"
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
import { useFormik } from "formik"
import { dailyAccountValidationSchema } from "../schema/DailyAccount.schema"
import { useLookups } from "../hooks/useLookups"

const STAFF = ["admin", "clerk", "supervisor"]

export function DailyAccounts() {
  const lookups = useLookups(["inventory", "assets"])
  const { notify, user, settings } = useApp()
  const cur = settings.currency || "₹"
  // Primary state holding Daily Account records retrieved from backend.
  const [rows, setRows] = useState([])
  // Controls active tab.
  const [tab, setTab] = useState("all")
  // Controls form/view modal.
  const [modal, setModal] = useState(null)
  // Controls delete confirmation.
  const [confirmDel, setConfirmDel] = useState(null)
  // Check whether current user is authorized to perform write operations.
  const canWrite = STAFF.includes(user?.role)

  // Daily Accounts tabs.
  const tabs = [
    {
      key: "income",
      label: "Income",
      color: "green",
      match: (r) => r.type === "income",
    },
    {
      key: "expense",
      label: "Expense",
      color: "red",
      match: (r) => r.type === "expense",
    },
  ]

  // Daily Accounts table columns.
  const baseColumns = [
    {
      key: "date",
      label: "Date",
    },
    {
      key: "type",
      label: "Type",
      render: (r) => <Badge value={r.type} />,
    },
    {
      key: "category",
      label: "Category",
      render: (r) => <Badge value={r.category} color="bg-gray" />,
    },
    {
      key: "description",
      label: "Description",
    },
    {
      key: "amount",
      label: "Amount",
      value: (r) => r.amount,
      render: (r) => (
        <b className={r.type === "income" ? "txt-green" : "txt-red"}>
          {r.type === "income" ? "+" : "−"}
          {cur}
          {(r.amount || 0).toLocaleString()}
        </b>
      ),
    },
    {
      key: "mode",
      label: "Mode",
      render: (r) => <Badge value={r.mode} color="bg-gray" />,
    },
    {
      key: "recordedBy",
      label: "Recorded By",
    },
  ]

  // Load Daily Account records.
  const load = () => {
    api
      .get("/daily-accounts")
      .then(({ data }) => setRows(data))
      .catch((e) => notify(errMsg(e), "error"))
  }

  useEffect(() => {
    load()
  }, [])

  // Filter rows according to selected tab.
  const filtered = useMemo(() => {
    if (tab === "all") {
      return rows
    }

    const selectedTab = tabs.find((item) => item.key === tab)

    return selectedTab?.match ? rows.filter(selectedTab.match) : rows
  }, [rows, tab])

  // Initial form values.
  const initialValues = useMemo(
    () => ({
      date: new Date().toISOString().slice(0, 10),
      type: "",
      category: "",
      amount: "",
      mode: "cash",
      receiptNumber: "",
      itemName: "",
      slipNumber: "",
      description: "",
    }),
    [],
  )

  // Formik.
  const formik = useFormik({
    initialValues,
    validationSchema: dailyAccountValidationSchema,
    enableReinitialize: true,

    onSubmit: async (values, action) => {
      try {
        const payload = {
          ...values,
          postedBy: user.fullName,
        }

        if (modal?.data?._id) {
          await api.put(`/daily-accounts/${modal.data._id}`, payload)
        } else {
          await api.post("/daily-accounts", payload)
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

  // Actions column.
  const columns = [...baseColumns]

  columns.push({
    label: "Actions",
    sortable: false,
    render: (r) => (
      <div className="row-actions">
        {/* Edit */}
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

        {/* Delete */}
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

  // Tab data with record counts.
  const tabsData = tabs.map((item) => ({
    ...item,
    count: item.match ? rows.filter(item.match).length : 0,
  }))

  return (
    <>
      {/* Page Header */}
      <div className="page-head">
        <h2>
          <Landmark size={20} /> Daily Accounts
        </h2>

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
            <Plus size={15} /> Add Entry
          </button>
        )}
      </div>

      {/* Tabs */}
      <StatusTabs
        active={tab}
        onChange={setTab}
        tabs={[
          {
            key: "all",
            label: "All",
            count: rows.length,
            color: "navy",
          },
          ...tabsData,
        ]}
      />

      {/* Data Table */}
      <DataTable columns={columns} rows={filtered} />

      {/* Add / Edit Modal */}
      {modal?.type === "form" && (
        <Modal
          title={`${modal.data ? "Edit" : "Add"} — Daily Accounts`}
          icon={Landmark}
          onClose={() => setModal(null)}
          size="lg"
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
            {/* Date */}
            <Field label="Date">
              <>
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
              </>
            </Field>

            {/* Type */}
            <Field label="Type" required>
              <>
                <select
                  name="type"
                  value={values.type}
                  onChange={handleChange}
                  onBlur={handleBlur}
                >
                  <option value="">Select</option>
                  <option value="income">income</option>
                  <option value="expense">expense</option>
                </select>

                {errors.type && touched.type ? (
                  <p className="error-text">{errors.type}</p>
                ) : null}
              </>
            </Field>

            {/* Category */}
            <Field label="Category" required>
              <>
                <select
                  name="category"
                  value={values.category}
                  onChange={handleChange}
                  onBlur={handleBlur}
                >
                  <option value="">Select</option>
                  <option value="Fees">Fees</option>
                  <option value="Donation">Donation</option>
                  <option value="Utilities">Utilities</option>
                  <option value="Supplies">Supplies</option>
                  <option value="Salary">Salary</option>
                  <option value="Transport">Transport</option>
                </select>

                {errors.category && touched.category ? (
                  <p className="error-text">{errors.category}</p>
                ) : null}
              </>
            </Field>

            {/* Amount */}
            <Field label="Amount" required>
              <>
                <input
                  type="number"
                  name="amount"
                  value={values.amount}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />

                {errors.amount && touched.amount ? (
                  <p className="error-text">{errors.amount}</p>
                ) : null}
              </>
            </Field>

            {/* Mode */}
            <Field label="Mode">
              <>
                <select
                  name="mode"
                  value={values.mode}
                  onChange={handleChange}
                  onBlur={handleBlur}
                >
                  <option value="">Select</option>
                  <option value="cash">cash</option>
                  <option value="online">online</option>
                  <option value="check">check</option>
                  <option value="upi">upi</option>
                  <option value="card">card</option>
                </select>

                {errors.mode && touched.mode ? (
                  <p className="error-text">{errors.mode}</p>
                ) : null}
              </>
            </Field>

            {/* Receipt Number */}
            <Field label="Receipt Number (For fees only)">
              <>
                <input
                  type="text"
                  name="receiptNumber"
                  value={values.receiptNumber}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />

                {errors.receiptNumber && touched.receiptNumber ? (
                  <p className="error-text">{errors.receiptNumber}</p>
                ) : null}
              </>
            </Field>

            {/* Item Name */}
            <Field label="Item Name (For supplies only)">
              <>
                <select
                  name="itemName"
                  value={values.itemName}
                  onChange={handleChange}
                  onBlur={handleBlur}
                >
                  <option value="">Select</option>

                  {lookups.inventory.map((item) => (
                    <option key={item._id || item.name} value={item.name}>
                      {item.name}
                    </option>
                  ))}
                </select>

                {errors.itemName && touched.itemName ? (
                  <p className="error-text">{errors.itemName}</p>
                ) : null}
              </>
            </Field>

            {/* Slip Number */}
            <Field label="Slip Number (For salary only)">
              <>
                <input
                  type="text"
                  name="slipNumber"
                  value={values.slipNumber}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />

                {errors.slipNumber && touched.slipNumber ? (
                  <p className="error-text">{errors.slipNumber}</p>
                ) : null}
              </>
            </Field>

            {/* Description */}
            <Field label="Description" full>
              <>
                <textarea
                  rows={3}
                  name="description"
                  value={values.description}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />

                {errors.description && touched.description ? (
                  <p className="error-text">{errors.description}</p>
                ) : null}
              </>
            </Field>
          </div>
        </Modal>
      )}

      {/* Delete Confirmation */}
      {confirmDel && (
        <Confirm
          message="Delete this record permanently?"
          onNo={() => setConfirmDel(null)}
          onYes={async () => {
            try {
              await api.delete(`/daily-accounts/${confirmDel._id}`)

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
