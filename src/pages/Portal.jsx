import { useEffect, useState } from "react"
import {
  LayoutDashboard,
  CalendarCheck,
  Award,
  Wallet,
  Megaphone,
  GraduationCap,
} from "lucide-react"
import { api, errMsg } from "../api"
import { useApp } from "../context/AppContext"
import { InfoCard, Badge } from "../components/ui"
import styles from "../style/Portal.module.css"

function SnapshotView({ snap, cur, isParent }) {
  const att = snap.attendance.summary
  const attTotal = Object.values(att).reduce((s, n) => s + n, 0) || 1
  const presentPct = Math.round(
    ((att.present + att.late + att.halfday) / attTotal) * 100,
  )

  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div className={`${styles.kpi_grid}`}>
        <InfoCard
          color="navy"
          icon={GraduationCap}
          value={snap.className}
          label="Class"
        />
        <InfoCard
          color="green"
          icon={CalendarCheck}
          value={`${presentPct}%`}
          label="Attendance"
        />
        <InfoCard
          color="purple"
          icon={Award}
          value={snap.results.length}
          label="Published Results"
        />
        <InfoCard
          color={snap.fees.balance > 0 ? "red" : "teal"}
          icon={Wallet}
          value={`${cur}${snap.fees.balance.toLocaleString()}`}
          label="Fee Balance"
        />
      </div>

      <div className={`${styles.grid_2}`}>
        <div className={`${styles.card} ${styles.card_pad}`}>
          <div className={`${styles.card_title}`}>
            <CalendarCheck size={15} /> Recent Attendance
          </div>
          <div
            style={{
              display: "flex",
              gap: 6,
              flexWrap: "wrap",
              marginBottom: 10,
            }}
          >
            {Object.entries(att).map(([k, v]) => (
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
          <table className={`${styles.data_table}`}>
            <thead>
              <tr>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {snap.attendance.recent.slice(0, 8).map((r, i) => (
                <tr key={i}>
                  <td>{r.date}</td>
                  <td>
                    <Badge value={r.status} />
                  </td>
                </tr>
              ))}
              {snap.attendance.recent.length === 0 && (
                <tr className={`${styles.empty_row}`}>
                  <td colSpan={2}>No attendance yet</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className={`${styles.card} ${styles.card_pad}`}>
          <div className={`${styles.card_title}`}>
            <Award size={15} /> Exam Results (Published)
          </div>
          <table className={`${styles.data_table}`}>
            <thead>
              <tr>
                <th>Exam</th>
                <th>Subject</th>
                <th>Marks</th>
                <th>Grade</th>
              </tr>
            </thead>
            <tbody>
              {snap.results.map((r, i) => (
                <tr key={i}>
                  <td>{r.examName}</td>
                  <td>{r.subject}</td>
                  <td>
                    <b>{r.marks}</b> / {r.maxMarks}
                  </td>
                  <td>
                    <Badge
                      value={r.grade}
                      color={r.grade === "F" ? "bg-red" : "bg-green"}
                    />
                  </td>
                </tr>
              ))}
              {snap.results.length === 0 && (
                <tr className={`${styles.empty_row}`}>
                  <td colSpan={4}>Results not published yet</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className={`${styles.card} ${styles.card_pad}`}>
        <div className={`${styles.card_title}`}>
          <Wallet size={15} /> Fee Receipts
        </div>
        <table className={`${styles.data_table}`}>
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
            {snap.fees.receipts.map((r) => (
              <tr key={r._id}>
                <td className={`${styles.mono}`}>{r.receiptNo}</td>
                <td>{r.date}</td>
                <td>
                  {cur}
                  {(r.amountDue || 0).toLocaleString()}
                </td>
                <td>
                  {cur}
                  {(r.amountPaid || 0).toLocaleString()}
                </td>
                <td className={r.balance > 0 ? `${styles.txt_red}` : "txt_green"}>
                  {cur}
                  {(r.balance || 0).toLocaleString()}
                </td>
                <td>
                  <Badge value={r.status} />
                </td>
              </tr>
            ))}
            {snap.fees.receipts.length === 0 && (
              <tr className={`${styles.empty_row}`}>
                <td colSpan={6}>No receipts yet</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default function Portal() {
  const { user, settings, notify } = useApp()
  const [data, setData] = useState(null)
  const [notices, setNotices] = useState([])
  const [childIdx, setChildIdx] = useState(0)
  const cur = settings.currency || "₹"

  useEffect(() => {
    const url = user.role === "parent" ? "/portal/parent" : "/portal/student"
    api
      .get(url)
      .then(({ data }) => setData(data))
      .catch((e) => notify(errMsg(e), "error"))
    api
      .get("/portal/notices")
      .then(({ data }) => setNotices(data))
      .catch(() => {})
  }, [user.role])

  if (!data) return <div className={`${styles.card} ${styles.card_pad}`}>Loading your dashboard…</div>

  const snap = user.role === "parent" ? data.children[childIdx] : data

  return (
    <>
      <div className={`${styles.page_head}`}>
        <h2>
          <LayoutDashboard size={20} /> My Dashboard
        </h2>
        <div className={`${styles.spacer}`} />
        {user.role === "parent" && data.children.length > 1 && (
          <select
            value={childIdx}
            onChange={(e) => setChildIdx(+e.target.value)}
            style={{
              border: "1px solid var(--border)",
              borderRadius: 6,
              padding: "7px 10px",
            }}
          >
            {data.children.map((c, i) => (
              <option key={i} value={i}>
                {c.student.firstName} {c.student.lastName} — {c.className}
              </option>
            ))}
          </select>
        )}
      </div>

      {user.role === "parent" && (
        <p className={`${styles.small} ${styles.muted} ${styles.mb}`}>
          Viewing{" "}
          <b>
            {snap?.student.firstName} {snap?.student.lastName}
          </b>{" "}
          ({snap?.student.admissionNo}).
          {data.children.length > 1 &&
            " Use the selector above to switch between your children."}
        </p>
      )}

      {snap ? (
        <SnapshotView snap={snap} cur={cur} isParent={user.role === "parent"} />
      ) : (
        <div className={`${styles.card} ${styles.card_pad} ${styles.muted}`}>
          No linked student records found.
        </div>
      )}

      {notices.length > 0 && (
        <div className={`${styles.card} ${styles.card_pad} ${styles.mt}`}>
          <div className={`${styles.card_title}`}>
            <Megaphone size={15} /> School Notices
          </div>
          {notices.slice(0, 5).map((n) => (
            <div
              key={n._id}
              style={{
                borderBottom: "1px solid var(--border)",
                padding: "9px 0",
              }}
            >
              <b>{n.title}</b> <Badge value={n.audience} color="bg-blue" />{" "}
              <span className={`${styles.small} ${styles.muted}`}>{n.date}</span>
              <div className={`${styles.small} ${styles.muted}`} style={{ marginTop: 3 }}>
                {n.body}
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  )
}
