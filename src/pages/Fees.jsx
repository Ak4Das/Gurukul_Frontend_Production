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
  Confirm,
  InfoCard,
} from "../components/ui"
import styles from "../style/Fees.module.css"

export default function Fees() {
  const { notify, settings, user } = useApp()
  const { students } = useLookups(["students"])
  const [rows, setRows] = useState([])
  const [tab, setTab] = useState("all")
  const [modal, setModal] = useState(null)
  const [confirmDel, setConfirmDel] = useState(null)
  const [params] = useSearchParams()
  const cur = settings.currency || "₹"

  // payment form state
  const [studentId, setStudentId] = useState("")
  const [computed, setComputed] = useState(null)
  const [pay, setPay] = useState({
    items: [],
    lateFee: 0,
    discount: 0,
    amountPaid: 0,
    mode: "cash",
    remarks: "",
    date: new Date().toISOString().slice(0, 10),
  })

  const load = () => api.get("/fees").then(({ data }) => setRows(data))
  useEffect(() => {
    load()
  }, [])
  useEffect(() => {
    if (params.get("add")) openAdd()
    const t = params.get("tab")
    if (t) setTab(t)
  }, [params])

  useEffect(() => {
    if (!studentId) {
      setComputed(null)
      return
    }
    api.get(`/fees/compute/${studentId}`).then(({ data }) => {
      setComputed(data)
      setPay((p) => ({
        ...p,
        items: data.items
          .filter((i) => i.frequency === "monthly")
          .map((i) => ({ description: i.name, amount: i.amount })),
      }))
    })
  }, [studentId])

  const counts = useMemo(
    () => ({
      all: rows.length,
      paid: rows.filter((r) => r.status === "paid").length,
      partial: rows.filter((r) => r.status === "partial").length,
      unpaid: rows.filter((r) => r.status === "unpaid").length,
      refunded: rows.filter((r) => r.status === "refunded").length,
    }),
    [rows],
  )

  const totalCollected = rows
    .filter((r) => r.status !== "refunded")
    .reduce((s, r) => s + (r.amountPaid || 0), 0)
  const totalOutstanding = rows
    .filter((r) => ["partial", "unpaid"].includes(r.status))
    .reduce((s, r) => s + (r.balance || 0), 0)

  const filtered = tab === "all" ? rows : rows.filter((r) => r.status === tab)

  const subTotal = pay.items.reduce((s, i) => s + (Number(i.amount) || 0), 0)
  const amountDue =
    subTotal + (Number(pay.lateFee) || 0) - (Number(pay.discount) || 0)

  const openAdd = () => {
    setStudentId("")
    setComputed(null)
    setPay({
      items: [],
      lateFee: 0,
      discount: 0,
      amountPaid: 0,
      mode: "cash",
      remarks: "",
      date: new Date().toISOString().slice(0, 10),
    })
    setModal({ type: "pay" })
  }

  const record = async () => {
    try {
      const { data } = await api.post("/fees", { studentId, ...pay })
      notify(`Payment recorded — ${data.receiptNo}`)
      setModal({ type: "receipt", data })
      load()
    } catch (e) {
      notify(errMsg(e), "error")
    }
  }

  const refund = async (r) => {
    try {
      await api.post(`/fees/${r._id}/refund`, {})
      notify("Receipt marked as refunded")
      load()
    } catch (e) {
      notify(errMsg(e), "error")
    }
  }

  const printReceipt = () => {
    const area = document.getElementById("receipt-print")
    const w = window.open("", "_blank")
    w.document.write(`<html><head><title>Fee Receipt</title><style>
      body{font-family:Segoe UI,sans-serif;padding:30px;color:#1e293b;font-size:13px}
      .receipt h1{font-size:22px;margin-bottom:4px}
      .band{background:#0f2248;color:#fff;text-align:center;font-weight:700;letter-spacing:2px;padding:7px;margin:12px 0;font-size:13px}
      table{width:100%;border-collapse:collapse;font-size:13px}
      table.lines th{background:#0f2248;color:#fff;text-align:left;padding:7px 10px}
      table.lines td{border-bottom:1px solid #e2e8f0;padding:7px 10px}
      .sig-row{display:flex;justify-content:space-between;margin-top:55px;font-size:12px}
      .sig-row span{border-top:1px solid #94a3b8;padding:5px 26px 0}
      td{padding:3px 6px}
    </style></head><body>${area.innerHTML}</body></html>`)
    w.document.close()
    setTimeout(() => w.print(), 300)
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
          <button
            className={`${styles.act_navy}`}
            title="Print"
            onClick={() =>
              setModal({ type: "receipt", data: r, autoPrint: true })
            }
          >
            <Printer size={15} />
          </button>
          <button
            className={`${styles.act_green}`}
            title="Email receipt"
            onClick={() => notify(`Receipt ${r.receiptNo} emailed (demo)`)}
          >
            <Mail size={15} />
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
          <Wallet size={20} /> Fees Collection
        </h2>
        <div className={`${styles.spacer}`} />
        <button
          className={`${styles.btn} ${styles.btn_green}`}
          onClick={openAdd}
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
          color="red"
          icon={Wallet}
          value={`${cur}${totalOutstanding.toLocaleString()}`}
          label="Outstanding"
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
            key: "partial",
            label: "Partial",
            count: counts.partial,
            color: "orange",
          },
          {
            key: "unpaid",
            label: "Unpaid",
            count: counts.unpaid,
            color: "red",
          },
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
                className={`${styles.btn} ${styles.btn_green}`}
                disabled={!studentId || pay.items.length === 0}
                onClick={record}
              >
                Record Payment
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
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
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
            </Field>
            {computed && (
              <>
                <div className={`${styles.form_section}`}>
                  Fee Items ({computed.className})
                </div>
                <div className={`${styles.full}`}>
                  {computed.items.map((i) => {
                    const on = pay.items.some((x) => x.description === i.name)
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
                        <input
                          type="checkbox"
                          checked={on}
                          onChange={(e) => {
                            setPay((p) => ({
                              ...p,
                              items: e.target.checked
                                ? [
                                    ...p.items,
                                    { description: i.name, amount: i.amount },
                                  ]
                                : p.items.filter(
                                    (x) => x.description !== i.name,
                                  ),
                            }))
                          }}
                        />
                        <b>{i.name}</b>{" "}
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
                    value={pay.lateFee}
                    onChange={(e) =>
                      setPay({ ...pay, lateFee: e.target.value })
                    }
                  />
                </Field>
                <Field label="Discount">
                  <input
                    type="number"
                    value={pay.discount}
                    onChange={(e) =>
                      setPay({ ...pay, discount: e.target.value })
                    }
                  />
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
                  </b>{" "}
                  &nbsp;+ Late fee:{" "}
                  <b>
                    {cur}
                    {Number(pay.lateFee) || 0}
                  </b>{" "}
                  &nbsp;− Discount:{" "}
                  <b>
                    {cur}
                    {Number(pay.discount) || 0}
                  </b>
                  &nbsp;= Amount Due:{" "}
                  <b style={{ color: "var(--primary)", fontSize: 16 }}>
                    {cur}
                    {amountDue.toLocaleString()}
                  </b>
                </div>
                <Field label="Amount Paid" required>
                  <input
                    type="number"
                    value={pay.amountPaid}
                    onChange={(e) =>
                      setPay({ ...pay, amountPaid: e.target.value })
                    }
                  />
                </Field>
                <Field label="Payment Mode">
                  <select
                    value={pay.mode}
                    onChange={(e) => setPay({ ...pay, mode: e.target.value })}
                  >
                    {["cash", "online", "check", "upi", "card"].map((m) => (
                      <option key={m}>{m}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Date">
                  <input
                    type="date"
                    value={pay.date}
                    onChange={(e) => setPay({ ...pay, date: e.target.value })}
                  />
                </Field>
                <Field label="Remarks">
                  <input
                    value={pay.remarks}
                    onChange={(e) =>
                      setPay({ ...pay, remarks: e.target.value })
                    }
                  />
                </Field>
              </>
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
          <button
            className={`${styles.btn} ${styles.btn_navy} ${styles.mb} ${styles.no_print}`}
            onClick={printReceipt}
          >
            <Printer size={15} /> Print A4
          </button>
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
                      <b>AMOUNT PAID</b>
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

      {confirmDel && (
        <Confirm
          message={`Delete receipt ${confirmDel.receiptNo}?`}
          onNo={() => setConfirmDel(null)}
          onYes={async () => {
            try {
              await api.delete(`/fees/${confirmDel._id}`)
              notify("Receipt deleted")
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
