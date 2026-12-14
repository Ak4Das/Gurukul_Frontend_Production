import { useEffect, useMemo, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { Wallet, Plus, Eye, Printer, Undo2, Trash2, Mail } from "lucide-react"
import { api, errMsg } from "../api"
import { useApp } from "../context/AppContext"
import { useLookups } from "../hooks/useLookups"
import {
  DataTable,
  StatusTabs,
  Field,
  Modal,
  Badge,
  InfoCard,
} from "../components/ui"
import styles from "../style/Fees.module.css"
import { useFormik } from "formik"
import { validationSchema } from "../schema/Fees.schema"

export default function Fees() {
  const { notify, settings, user } = useApp()
  const { students } = useLookups(["students"])
  // Primary state holding the array of feeReceipts retrieved from the backend API.
  const [rows, setRows] = useState([])
  // Controls UI tab filtering ("all", "paid", "refunded")
  const [tab, setTab] = useState("all")
  // controlling overlay modals on fees page
  const [modal, setModal] = useState(null)
  const [params] = useSearchParams()
  const cur = settings.currency || "₹"
  // Hold response data coming from `/fees/compute/${studentId}` api
  const [computed, setComputed] = useState(null)

  const load = () => api.get("/fees").then(({ data }) => setRows(data))
  useEffect(() => {
    load()
  }, [])

  useEffect(() => {
    if (params.get("add")) {
      onOpen()
    }
    const t = params.get("tab")
    if (t) {
      setTab(t)
    }
  }, [params])

  const counts = useMemo(
    () => ({
      all: rows.length,
      paid: rows.filter((r) => r.status === "paid").length,
      refunded: rows.filter((r) => r.status === "refunded").length,
    }),
    [rows],
  )

  const totalCollected = rows
    .filter((r) => r.status !== "refunded")
    .reduce((s, r) => s + (r.amountPaid || 0), 0)

  const filtered = tab === "all" ? rows : rows.filter((r) => r.status === tab)

  const subTotal = useMemo(() => {
    if (!computed?.items) return 0

    return computed?.items.reduce(
      (sum, item) => sum + Number(item.amount || 0),
      0,
    )
  })

  const formik = useFormik({
    initialValues: {
      studentId: "",
      lateFee: 0,
      discount: 0,
      mode: "cash",
      remarks: "",
    },

    validationSchema: validationSchema(subTotal),

    onSubmit: async (values) => {
      try {
        const { data } = await api.post("/fees", {
          studentId: values.studentId,
          lateFee: Number(values.lateFee),
          discount: Number(values.discount),
          mode: values.mode,
          remarks: values.remarks.trim(),
        })

        notify(`Payment recorded — ${data.receiptNo}`)

        setModal({
          type: "receipt",
          data,
        })

        await load()
      } catch (e) {
        notify(errMsg(e), "error")
      }
    },
  })

  useEffect(() => {
    const studentId = formik.values.studentId

    if (!studentId) {
      setComputed(null)
      return
    }

    api
      .get(`/fees/compute/${studentId}`)
      .then(({ data }) => {
        setComputed(data)
      })
      .catch((e) => {
        setComputed(null)
        notify(errMsg(e), "error")
      })
  }, [formik.values.studentId])

  // to open record fee payment form
  const onOpen = () => {
    formik.resetForm({
      values: {
        studentId: "",
        lateFee: 0,
        discount: 0,
        mode: "cash",
        remarks: "",
      },
    })

    setComputed(null)
    setModal({ type: "pay" })
  }

  const lateFee = Number(formik.values.lateFee) || 0
  const discount = Number(formik.values.discount) || 0

  const amountDue = subTotal + lateFee - discount

  const refund = async (r) => {
    try {
      await api.post(`/fees/${r._id}/refund`, {})
      notify("Receipt marked as refunded")
      load()
    } catch (e) {
      notify(errMsg(e), "error")
    }
  }

  const columns = [
    {
      key: "receiptNo",
      label: "Receipt #",
      render: (r) => (
        <span
          className={`${styles.mono} ${styles.link_like}`}
          onClick={() => setModal({ type: "receipt", data: r })}
        >
          {r.receiptNo}
        </span>
      ),
    },
    { key: "date", label: "Date" },
    {
      key: "studentName",
      label: "Student",
      render: (r) => (
        <div>
          <b>{r.studentName}</b>
          <div className={`${styles.small} ${styles.muted}`}>
            {r.admissionNo}
          </div>
        </div>
      ),
    },
    { key: "className", label: "Class" },
    {
      key: "amountDue",
      label: "Due",
      value: (r) => r.amountDue,
      render: (r) => `${cur}${(r.amountDue || 0).toLocaleString()}`,
    },
    {
      key: "amountPaid",
      label: "Paid",
      value: (r) => r.amountPaid,
      render: (r) => (
        <b className={`${styles.txt_green}`}>
          {cur}
          {(r.amountPaid || 0).toLocaleString()}
        </b>
      ),
    },
    {
      key: "balance",
      label: "Balance",
      value: (r) => r.balance,
      render: (r) => (
        <span className={r.balance > 0 ? `${styles.txt_red}` : ""}>
          {cur}
          {(r.balance || 0).toLocaleString()}
        </span>
      ),
    },
    {
      key: "mode",
      label: "Mode",
      render: (r) => <Badge value={r.mode} color="bg-gray" />,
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
            title="View receipt"
            onClick={() => setModal({ type: "receipt", data: r })}
          >
            <Eye size={15} />
          </button>
          {["admin", "clerk"].includes(user?.role) &&
            r.status !== "refunded" && (
              <button
                className={`${styles.act_orange}`}
                title="Refund"
                onClick={() => refund(r)}
              >
                <Undo2 size={15} />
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
          <Wallet size={20} /> Fees Collection
        </h2>
        <div className={`${styles.spacer}`} />
        <button
          className={`${styles.btn} ${styles.btn_green}`}
          onClick={onOpen}
        >
          <Plus size={15} /> Record Payment
        </button>
      </div>

      <div className={`${styles.kpi_grid}`}>
        <InfoCard
          color="green"
          icon={Wallet}
          value={`${cur}${totalCollected.toLocaleString()}`}
          label="Total Collected"
        />
        <InfoCard
          color="navy"
          icon={Wallet}
          value={rows.length}
          label="Total Receipts"
        />
      </div>

      <StatusTabs
        active={tab}
        onChange={setTab}
        tabs={[
          { key: "all", label: "All", count: counts.all, color: "navy" },
          { key: "paid", label: "Paid", count: counts.paid, color: "green" },
          {
            key: "refunded",
            label: "Refunded",
            count: counts.refunded,
            color: "gray",
          },
        ]}
      />

      <DataTable columns={columns} rows={filtered} />

      {/* Record payment */}
      {modal?.type === "pay" && (
        <Modal
          title="Record Fee Payment"
          icon={Wallet}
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
                type="button"
                className={`${styles.btn} ${styles.btn_green}`}
                disabled={
                  !computed ||
                  computed?.status === "paid" ||
                  formik.isSubmitting
                }
                onClick={formik.handleSubmit}
              >
                {formik.isSubmitting ? "Recording..." : "Record Payment"}
              </button>
            </>
          }
        >
          <div
            className={`${styles.form_grid}`}
            style={{ gridTemplateColumns: "1fr" }}
          >
            <Field label="Student" required full>
              <select
                name="studentId"
                value={formik.values.studentId}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              >
                <option value="">Select student…</option>

                {students
                  .filter((s) => s.status === "active")
                  .map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.firstName} {s.lastName} — {s.admissionNo}
                    </option>
                  ))}
              </select>

              {formik.touched.studentId && formik.errors.studentId && (
                <div className={styles.error_text}>{formik.errors.studentId}</div>
              )}
            </Field>
            {computed ? (
              computed.status === "unpaid" ? (
                <>
                  <div className={`${styles.form_section}`}>
                    Fee Items ({computed.className})
                  </div>
                  <div className={`${styles.full}`}>
                    {computed.items.map((i) => {
                      return (
                        <label
                          key={i.structureId}
                          style={{
                            display: "flex",
                            gap: 9,
                            alignItems: "center",
                            padding: "6px 2px",
                            fontSize: 13.5,
                          }}
                        >
                          <input type="checkbox" checked={true} readOnly />
                          <b>{i.name}</b>
                          <Badge value={i.frequency} color="bg-gray" />
                          <span style={{ marginLeft: "auto" }}>
                            {cur}
                            {i.amount.toLocaleString()}
                          </span>
                        </label>
                      )
                    })}
                  </div>
                  <Field label="Late Fee">
                    <input
                      type="number"
                      min="0"
                      name="lateFee"
                      value={formik.values.lateFee}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                    />

                    {formik.touched.lateFee && formik.errors.lateFee && (
                      <div className={styles.error_text}>
                        {formik.errors.lateFee}
                      </div>
                    )}
                  </Field>
                  <Field label="Discount">
                    <input
                      type="number"
                      min="0"
                      name="discount"
                      value={formik.values.discount}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                    />

                    {formik.touched.discount && formik.errors.discount && (
                      <div className={styles.error_text}>
                        {formik.errors.discount}
                      </div>
                    )}
                  </Field>
                  <div
                    className={`${styles.full}`}
                    style={{
                      background: "var(--bg)",
                      borderRadius: 8,
                      padding: "10px 14px",
                      fontSize: 14,
                    }}
                  >
                    Sub-total:{" "}
                    <b>
                      {cur}
                      {subTotal.toLocaleString()}
                    </b>
                    &nbsp;+ Late fee:{" "}
                    <b>
                      {cur}
                      {lateFee}
                    </b>
                    &nbsp;− Discount:{" "}
                    <b>
                      {cur}
                      {discount}
                    </b>
                    &nbsp;= Amount Due:{" "}
                    <b
                      style={{
                        color: "var(--primary)",
                        fontSize: 16,
                      }}
                    >
                      {cur}
                      {amountDue.toLocaleString()}
                    </b>
                  </div>
                  <Field label="Amount Paid">
                    <input
                      type="number"
                      value={Math.max(amountDue, 0)}
                      readOnly
                    />
                  </Field>
                  <Field label="Payment Mode">
                    <select
                      name="mode"
                      value={formik.values.mode}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                    >
                      <option value="cash">Cash</option>
                      <option value="online">Online</option>
                      <option value="check">Check</option>
                      <option value="upi">UPI</option>
                      <option value="card">Card</option>
                    </select>

                    {formik.touched.mode && formik.errors.mode && (
                      <div className={styles.error_text}>{formik.errors.mode}</div>
                    )}
                  </Field>
                  <Field label="Remarks">
                    <input
                      name="remarks"
                      value={formik.values.remarks}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                    />

                    {formik.touched.remarks && formik.errors.remarks && (
                      <div className={styles.error_text}>
                        {formik.errors.remarks}
                      </div>
                    )}
                  </Field>
                </>
              ) : (
                <p>
                  No fee due for {computed.student.name} (Admission No:{" "}
                  {computed.student.admissionNo})
                </p>
              )
            ) : (
              ""
            )}
          </div>
        </Modal>
      )}

      {/* Receipt */}
      {modal?.type === "receipt" && (
        <Modal
          title="Fee Receipt"
          icon={Wallet}
          size="lg"
          onClose={() => setModal(null)}
        >
          <div id="receipt-print">
            <div className={`${styles.receipt}`}>
              <h1>{settings.schoolName || "School Name"}</h1>
              <div className={`${styles.small} ${styles.muted}`}>
                {settings.address}
              </div>
              <div className={`${styles.band}`}>FEE PAYMENT RECEIPT</div>
              <table>
                <tbody>
                  <tr>
                    <td>
                      <b>Receipt No:</b> {modal.data.receiptNo}
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <b>Date:</b> {modal.data.date}
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <b>Student:</b> {modal.data.studentName}
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <b>Adm No:</b> {modal.data.admissionNo}
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <b>Class:</b> {modal.data.className}
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <b>Year:</b> {modal.data.academicYear}
                    </td>
                  </tr>
                </tbody>
              </table>
              <table className={`${styles.lines}`} style={{ marginTop: 14 }}>
                <thead>
                  <tr>
                    <th>Description</th>
                    <th style={{ textAlign: "right" }}>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {(modal.data.items || []).map((i, idx) => (
                    <tr key={idx}>
                      <td>{i.description}</td>
                      <td style={{ textAlign: "right" }}>
                        {(i.amount || 0).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                  {modal.data.lateFee > 0 && (
                    <tr>
                      <td>Late fee</td>
                      <td style={{ textAlign: "right", color: "#dc2626" }}>
                        + {modal.data.lateFee.toLocaleString()}
                      </td>
                    </tr>
                  )}
                  {modal.data.discount > 0 && (
                    <tr>
                      <td>Discount</td>
                      <td style={{ textAlign: "right", color: "#16a34a" }}>
                        − {modal.data.discount.toLocaleString()}
                      </td>
                    </tr>
                  )}
                  <tr>
                    <td style={{ textAlign: "right" }}>
                      <b>Payment Amount</b>
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <b>{(modal.data.amountPaid || 0).toLocaleString()}</b>
                    </td>
                  </tr>
                  <tr>
                    <td style={{ textAlign: "right" }}>
                      <b>BALANCE DUE</b>
                    </td>
                    <td
                      style={{
                        textAlign: "right",
                        color: modal.data.balance > 0 ? "#dc2626" : "#16a34a",
                      }}
                    >
                      <b>{(modal.data.balance || 0).toLocaleString()}</b>
                    </td>
                  </tr>
                </tbody>
              </table>
              <table style={{ marginTop: 14 }}>
                <tbody>
                  <tr>
                    <td>
                      <b>Mode:</b> {String(modal.data.mode || "").toUpperCase()}
                    </td>
                    <td>
                      <b>Status:</b>{" "}
                      <span
                        style={{
                          color:
                            modal.data.status === "paid"
                              ? "#16a34a"
                              : "#d97706",
                          fontWeight: 700,
                        }}
                      >
                        {String(modal.data.status || "").toUpperCase()}
                      </span>
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <b>Collected by:</b> {modal.data.collectedBy}
                    </td>
                  </tr>
                </tbody>
              </table>
              {modal.data.remarks && (
                <p style={{ marginTop: 10 }}>
                  <b>Remarks:</b> {modal.data.remarks}
                </p>
              )}
              <div className={`${styles.sig_row}`}>
                <span>Cashier</span>
                <span>Accountant</span>
                <span>Principal</span>
              </div>
              <p
                className={`${styles.small} ${styles.muted}`}
                style={{ textAlign: "center", marginTop: 18 }}
              >
                This is a system-generated receipt — Generated on{" "}
                {new Date().toLocaleDateString()}
              </p>
            </div>
          </div>
        </Modal>
      )}
    </>
  )
}
