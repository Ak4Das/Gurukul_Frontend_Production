import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import {
  GraduationCap,
  UserCog,
  School,
  BookOpen,
  UsersRound,
  Wallet,
  AlertTriangle,
  UserCheck,
  ClipboardList,
  ShieldAlert,
  Cake,
  UserPlus,
  Receipt,
  Award,
  LifeBuoy,
  MessageSquareWarning,
  NotebookPen,
  CalendarRange,
  Megaphone,
  Send,
} from "lucide-react"
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
} from "chart.js"
import { Bar, Line, Doughnut, Pie } from "react-chartjs-2"
import { api } from "../api"
import { useApp } from "../context/AppContext"
import { InfoCard, Badge } from "../components/ui"
import styles from "../style/Dashboard.module.css"

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
)

const dayLabel = (d) =>
  new Date(d).toLocaleDateString(undefined, { weekday: "short" })
const legendOpts = {
  position: "bottom",
  labels: { boxWidth: 12, font: { size: 11 } },
}

/* ---------------- Greeting bar with live clock ---------------- */
function GreetBar({ subtitle }) {
  const { user } = useApp()
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  const h = now.getHours()
  const greeting =
    h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"
  return (
    <div className={`${styles.greet_bar}`}>
      <div>
        <h3>
          {greeting}, {user?.fullName} 👋
        </h3>
        <div className={`${styles.sub}`}>{subtitle}</div>
      </div>
      <div className={`${styles.clock}`}>
        <div className={`${styles.time}`}>
          {now.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          })}
        </div>
        <div className={`${styles.date}`}>
          {now.toLocaleDateString(undefined, {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </div>
      </div>
    </div>
  )
}

/* ---------------- Birthday widget ---------------- */
function Birthdays({ birthdays }) {
  if (!birthdays?.length) return null
  return (
    <div className={`${styles.bday_card}`}>
      <div className={`${styles.card_title}`} style={{ color: "#fff" }}>
        <Cake size={16} /> Upcoming Birthdays 🎂
      </div>
      {birthdays.slice(0, 5).map((b, i) => (
        <div key={i} className={`${styles.row}`}>
          <Cake size={14} />
          <b>{b.name}</b>
          <span style={{ marginLeft: "auto", fontSize: 12 }}>
            {b.inDays === 0
              ? "Today!"
              : b.inDays === 1
                ? "Tomorrow"
                : `in ${b.inDays} days`}{" "}
            · turns {b.turns}
          </span>
        </div>
      ))}
    </div>
  )
}

/* ---------------- Admin dashboard (full command center) ---------------- */
function AdminDashboard({ stats, week, cur, navigate }) {
  return (
    <>
      <GreetBar subtitle="Here's the complete picture of your school today — you have full administrative control." />
      <div className={`${styles.kpi_grid}`}>
        <InfoCard
          color="navy"
          icon={GraduationCap}
          value={stats.activeStudents}
          label="Active Students"
          onAction={() => navigate("/admissions?add=1")}
          actionLabel="+ Add Student"
        />
        <InfoCard
          color="green"
          icon={UserCog}
          value={stats.teachers}
          label="Teachers"
          onAction={() => navigate("/users?add=teacher")}
          actionLabel="+ Add Teacher"
        />
        <InfoCard
          color="teal"
          icon={School}
          value={stats.classes}
          label="Classes"
          onAction={() => navigate("/classes?add=1")}
          actionLabel="+ Add Class"
        />
        <InfoCard
          color="purple"
          icon={BookOpen}
          value={stats.subjects}
          label="Subjects"
          onAction={() => navigate("/subjects?add=1")}
          actionLabel="+ Add Subject"
        />
        <InfoCard
          color="pink"
          icon={UsersRound}
          value={stats.parents}
          label="Parents"
          onClick={() => navigate("/parents")}
        />
        <InfoCard
          color="green"
          icon={Wallet}
          value={`${cur}${stats.todaysCollection.toLocaleString()}`}
          label="Today's Collection"
          onClick={() => navigate("/fees")}
        />
        <InfoCard
          color="red"
          icon={AlertTriangle}
          value={`${cur}${stats.outstanding.toLocaleString()}`}
          label="Outstanding Balance"
          onClick={() => navigate("/fees?tab=partial")}
        />
        <InfoCard
          color="orange"
          icon={UserCheck}
          value={`${stats.attendanceToday.present}/${stats.attendanceToday.marked}`}
          label="Today's Attendance"
          onClick={() => navigate("/attendance")}
        />
        <InfoCard
          color="teal"
          icon={ClipboardList}
          value={stats.activeExams}
          label="Active Exams"
          onClick={() => navigate("/exams")}
        />
        <InfoCard
          color="red"
          icon={ShieldAlert}
          value={stats.openIncidents}
          label="Open Incidents"
          onClick={() => navigate("/discipline")}
        />
      </div>

      {stats.sheetsAwaitingPublish > 0 && (
        <div
          className={`${styles.card} ${styles.card_pad} ${styles.mb}`}
          style={{
            borderLeft: "4px solid var(--warning)",
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <Megaphone size={18} style={{ color: "var(--warning)" }} />
          <span>
            <b>{stats.sheetsAwaitingPublish} mark sheet(s)</b> submitted by
            teachers are waiting for your publish approval.
          </span>
          <button
            className={`${styles.btn} ${styles.btn_sm} ${styles.btn_orange}`}
            style={{ marginLeft: "auto" }}
            onClick={() => navigate("/exams")}
          >
            Review & Publish
          </button>
        </div>
      )}

      <div className={`${styles.chart_grid}`}>
        <div className={`${styles.chart_box}`}>
          <div className={`${styles.card_title}`}>Attendance — Last 7 Days</div>
          <Bar
            data={{
              labels: week.map((w) => dayLabel(w.date)),
              datasets: [
                {
                  label: "Present",
                  data: week.map((w) => w.present),
                  backgroundColor: "#16a34a",
                  stack: "s",
                },
                {
                  label: "Late",
                  data: week.map((w) => w.late),
                  backgroundColor: "#f59e0b",
                  stack: "s",
                },
                {
                  label: "Half-day",
                  data: week.map((w) => w.halfday),
                  backgroundColor: "#2563eb",
                  stack: "s",
                },
                {
                  label: "Leave",
                  data: week.map((w) => w.leave),
                  backgroundColor: "#7c3aed",
                  stack: "s",
                },
                {
                  label: "Absent",
                  data: week.map((w) => w.absent),
                  backgroundColor: "#ef4444",
                  stack: "s",
                },
              ],
            }}
            options={{
              responsive: true,
              plugins: { legend: legendOpts },
              scales: { x: { stacked: true }, y: { stacked: true } },
            }}
          />
        </div>
        <div className={`${styles.chart_box}`}>
          <div className={`${styles.card_title}`}>
            Fee Collection — Last 7 Days
          </div>
          <Line
            data={{
              labels: stats.feeTrend.map((f) => dayLabel(f.date)),
              datasets: [
                {
                  label: `Collection (${cur})`,
                  data: stats.feeTrend.map((f) => f.amount),
                  borderColor: "#16a34a",
                  backgroundColor: "rgba(22,163,74,.15)",
                  fill: true,
                  tension: 0.35,
                },
              ],
            }}
            options={{
              responsive: true,
              plugins: { legend: { display: false } },
            }}
          />
        </div>
        <div className={`${styles.chart_box}`}>
          <div className={`${styles.card_title}`}>Student Gender Mix</div>
          <div style={{ maxWidth: 230, margin: "0 auto" }}>
            <Doughnut
              data={{
                labels: Object.keys(stats.genderMix).map(
                  (g) => g[0].toUpperCase() + g.slice(1),
                ),
                datasets: [
                  {
                    data: Object.values(stats.genderMix),
                    backgroundColor: ["#0f2248", "#ec4899", "#94a3b8"],
                  },
                ],
              }}
              options={{ plugins: { legend: legendOpts } }}
            />
          </div>
        </div>
        <Birthdays birthdays={stats.birthdays} />
        <div className={`${styles.chart_box}`}>
          <div className={`${styles.card_title}`}>Discipline Severity</div>
          <div style={{ maxWidth: 230, margin: "0 auto" }}>
            <Pie
              data={{
                labels: Object.keys(stats.severity).map(
                  (g) => g[0].toUpperCase() + g.slice(1),
                ),
                datasets: [
                  {
                    data: Object.values(stats.severity),
                    backgroundColor: ["#f59e0b", "#ef4444", "#2563eb"],
                  },
                ],
              }}
              options={{ plugins: { legend: legendOpts } }}
            />
          </div>
        </div>
      </div>
    </>
  )
}

/* ---------------- Clerk dashboard (front office: admissions + fees) ---------------- */
function ClerkDashboard({ stats, cur, navigate }) {
  const [receipts, setReceipts] = useState([])
  const [admissions, setAdmissions] = useState([])
  useEffect(() => {
    api.get("/fees").then(({ data }) => setReceipts(data.slice(0, 6)))
    api
      .get("/admissions", { params: { status: "registered" } })
      .then(({ data }) => setAdmissions(data.slice(0, 5)))
  }, [])

  return (
    <>
      <GreetBar subtitle="Front-office view — admissions, fee collection and receipts at your fingertips." />
      <div className={`${styles.kpi_grid}`}>
        <InfoCard
          color="green"
          icon={Wallet}
          value={`${cur}${stats.todaysCollection.toLocaleString()}`}
          label="Today's Collection"
          onAction={() => navigate("/fees?add=1")}
          actionLabel="+ Record Payment"
        />
        <InfoCard
          color="red"
          icon={AlertTriangle}
          value={`${cur}${stats.outstanding.toLocaleString()}`}
          label="Outstanding Dues"
          onClick={() => navigate("/fees?tab=partial")}
        />
        <InfoCard
          color="teal"
          icon={Receipt}
          value={stats.receiptsToday}
          label="Receipts Today"
          onClick={() => navigate("/fees")}
        />
        <InfoCard
          color="orange"
          icon={UserPlus}
          value={stats.pendingAdmissions}
          label="Pending Admissions"
          onAction={() => navigate("/admissions?add=1")}
          actionLabel="+ New Registration"
        />
        <InfoCard
          color="navy"
          icon={GraduationCap}
          value={stats.activeStudents}
          label="Active Students"
          onClick={() => navigate("/students")}
        />
      </div>

      <div className={`${styles.grid_2}`}>
        <div className={`${styles.card} ${styles.card_pad}`}>
          <div className={`${styles.card_title}`}>
            <Receipt size={15} /> Latest Receipts
          </div>
          <table className={`${styles.data_table}`}>
            <thead>
              <tr>
                <th>Receipt</th>
                <th>Student</th>
                <th>Paid</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {receipts.map((r) => (
                <tr
                  key={r._id}
                  style={{ cursor: "pointer" }}
                  onClick={() => navigate("/fees")}
                >
                  <td className={`${styles.mono} ${styles.small}`}>
                    {r.receiptNo}
                  </td>
                  <td>{r.studentName}</td>
                  <td>
                    <b>
                      {cur}
                      {(r.amountPaid || 0).toLocaleString()}
                    </b>
                  </td>
                  <td>
                    <Badge value={r.status} />
                  </td>
                </tr>
              ))}
              {receipts.length === 0 && (
                <tr className={`${styles.empty_row}`}>
                  <td colSpan={4}>No receipts yet</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div style={{ display: "grid", gap: 14, alignContent: "start" }}>
          <div className={`${styles.card} ${styles.card_pad}`}>
            <div className={`${styles.card_title}`}>
              <UserPlus size={15} /> Waiting for Enrollment
            </div>
            {admissions.map((a) => (
              <div
                key={a._id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "8px 0",
                  borderBottom: "1px solid var(--border)",
                }}
              >
                <span className={`${styles.badge} ${styles.bg_blue}`}>
                  {a.regNo}
                </span>
                <b>
                  {a.firstName} {a.lastName}
                </b>
                <span className={`${styles.small} ${styles.muted}`}>
                  {a.classAppliedFor}
                </span>
                <button
                  className={`${styles.btn} ${styles.btn_xs} ${styles.btn_green}`}
                  style={{ marginLeft: "auto" }}
                  onClick={() => navigate("/admissions")}
                >
                  Enroll
                </button>
              </div>
            ))}
            {admissions.length === 0 && (
              <p className={`${styles.muted} ${styles.small}`}>
                No pending registrations 🎉
              </p>
            )}
          </div>
          <Birthdays birthdays={stats.birthdays} />
        </div>
      </div>
    </>
  )
}

/* ---------------- Supervisor dashboard (operations: attendance + discipline) ---------------- */
function SupervisorDashboard({ stats, week, navigate }) {
  const [incidents, setIncidents] = useState([])
  useEffect(() => {
    api
      .get("/discipline", { params: { status: "open" } })
      .then(({ data }) => setIncidents(data.slice(0, 6)))
  }, [])

  return (
    <>
      <GreetBar subtitle="Operations view — attendance, discipline and school day management." />
      <div className={`${styles.kpi_grid}`}>
        <InfoCard
          color="orange"
          icon={UserCheck}
          value={`${stats.attendanceToday.present}/${stats.attendanceToday.marked}`}
          label="Today's Attendance"
          onAction={() => navigate("/attendance")}
          actionLabel="Mark Now"
        />
        <InfoCard
          color="red"
          icon={ShieldAlert}
          value={stats.openIncidents}
          label="Open Incidents"
          onClick={() => navigate("/discipline")}
        />
        <InfoCard
          color="purple"
          icon={MessageSquareWarning}
          value={stats.openComplaints}
          label="Open Complaints"
          onClick={() => navigate("/complaints")}
        />
        <InfoCard
          color="teal"
          icon={LifeBuoy}
          value={stats.openTickets}
          label="Helpdesk Tickets"
          onClick={() => navigate("/helpdesk")}
        />
        <InfoCard
          color="navy"
          icon={ClipboardList}
          value={stats.activeExams}
          label="Active Exams"
          onClick={() => navigate("/exams")}
        />
      </div>

      <div className={`${styles.grid_2}`}>
        <div className={`${styles.chart_box}`}>
          <div className={`${styles.card_title}`}>Attendance — Last 7 Days</div>
          <Bar
            data={{
              labels: week.map((w) => dayLabel(w.date)),
              datasets: [
                {
                  label: "Present",
                  data: week.map((w) => w.present),
                  backgroundColor: "#16a34a",
                  stack: "s",
                },
                {
                  label: "Absent",
                  data: week.map((w) => w.absent),
                  backgroundColor: "#ef4444",
                  stack: "s",
                },
                {
                  label: "Late",
                  data: week.map((w) => w.late),
                  backgroundColor: "#f59e0b",
                  stack: "s",
                },
              ],
            }}
            options={{
              responsive: true,
              plugins: { legend: legendOpts },
              scales: { x: { stacked: true }, y: { stacked: true } },
            }}
          />
        </div>
        <div className={`${styles.card} ${styles.card_pad}`}>
          <div className={`${styles.card_title}`}>
            <ShieldAlert size={15} /> Open Discipline Cases
          </div>
          {incidents.map((d) => (
            <div
              key={d._id}
              style={{
                padding: "8px 0",
                borderBottom: "1px solid var(--border)",
              }}
            >
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <Badge value={d.severity} />
                <b>{d.studentName}</b>
                <span
                  className={`${styles.small} ${styles.muted}`}
                  style={{ marginLeft: "auto" }}
                >
                  {d.date}
                </span>
              </div>
              <div
                className={`${styles.muted} ${styles.small}`}
                style={{ marginTop: 3 }}
              >
                {d.incident}
              </div>
            </div>
          ))}
          {incidents.length === 0 && (
            <p className={`${styles.muted} ${styles.small}`}>
              No open incidents 🎉
            </p>
          )}
          <button
            className={`${styles.btn} ${styles.btn_sm} ${styles.btn_navy} ${styles.mt}`}
            onClick={() => navigate("/discipline")}
          >
            Open Discipline Register
          </button>
        </div>
      </div>
    </>
  )
}

/* ---------------- Teacher dashboard (my day: periods + classes) ---------------- */
function TeacherDashboard({ navigate }) {
  const [data, setData] = useState(null)
  useEffect(() => {
    api.get("/dashboard/teacher").then(({ data }) => setData(data))
  }, [])
  if (!data)
    return (
      <div className={`${styles.card} ${styles.card_pad}`}>
        Loading your day…
      </div>
    )

  return (
    <>
      <GreetBar
        subtitle={
          data.classTeacherOf
            ? `You are the class teacher of ${data.classTeacherOf}. Here's your day at a glance.`
            : "Here's your teaching day at a glance."
        }
      />
      <div className={`${styles.kpi_grid}`}>
        <InfoCard
          color="navy"
          icon={School}
          value={data.stats.classes}
          label="My Classes"
        />
        <InfoCard
          color="purple"
          icon={BookOpen}
          value={data.stats.subjects}
          label="My Subjects"
        />
        <InfoCard
          color="teal"
          icon={GraduationCap}
          value={data.stats.students}
          label="My Students"
        />
        <InfoCard
          color="orange"
          icon={Award}
          value={data.stats.draftSheets}
          label="Draft Mark Sheets"
          onAction={() => navigate("/marks")}
          actionLabel="Enter Marks"
        />
        <InfoCard
          color="green"
          icon={UserCheck}
          value="Mark"
          label="Today's Attendance"
          onAction={() => navigate("/attendance")}
          actionLabel="Open Register"
        />
      </div>

      <div className={`${styles.grid_2}`}>
        <div className={`${styles.card} ${styles.card_pad}`}>
          <div className={`${styles.card_title}`}>
            <CalendarRange size={15} /> My Periods Today ({data.dayName})
          </div>
          <table className={`${styles.data_table}`}>
            <thead>
              <tr>
                <th>Period</th>
                <th>Time</th>
                <th>Class</th>
                <th>Subject</th>
              </tr>
            </thead>
            <tbody>
              {data.todaysPeriods.map((p, i) => (
                <tr key={i}>
                  <td>
                    <Badge value={`P${p.period}`} color="bg-navy" />
                  </td>
                  <td>
                    {p.start} – {p.end}
                  </td>
                  <td>{p.className}</td>
                  <td>
                    <b>{p.subjectName}</b>
                  </td>
                </tr>
              ))}
              {data.todaysPeriods.length === 0 && (
                <tr className={`${styles.empty_row}`}>
                  <td colSpan={4}>No periods today — enjoy! 🎉</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div style={{ display: "grid", gap: 14, alignContent: "start" }}>
          <div className={`${styles.card} ${styles.card_pad}`}>
            <div className={`${styles.card_title}`}>
              <BookOpen size={15} /> My Class & Subject Assignments
            </div>
            {data.assignments.map((a) => (
              <div
                key={a._id}
                style={{
                  display: "flex",
                  gap: 8,
                  alignItems: "center",
                  padding: "7px 0",
                  borderBottom: "1px solid var(--border)",
                }}
              >
                <Badge value={a.subjectName} color="bg-purple" />
                <span>{a.className}</span>
                <span
                  className={`${styles.muted} ${styles.small}`}
                  style={{ marginLeft: "auto" }}
                >
                  {a.studentCount} students
                </span>
              </div>
            ))}
            {data.assignments.length === 0 && (
              <p className={`${styles.muted} ${styles.small}`}>
                No assignments yet — ask admin to assign classes.
              </p>
            )}
          </div>
          <div className={`${styles.card} ${styles.card_pad}`}>
            <div className={`${styles.card_title}`}>
              <Send size={15} /> Quick Actions
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button
                className={`${styles.btn} ${styles.btn_sm} ${styles.btn_green}`}
                onClick={() => navigate("/attendance")}
              >
                <UserCheck size={14} /> Mark Attendance
              </button>
              <button
                className={`${styles.btn} ${styles.btn_sm} ${styles.btn_navy}`}
                onClick={() => navigate("/marks")}
              >
                <Award size={14} /> Enter Marks
              </button>
              <button
                className={`${styles.btn} ${styles.btn_sm} ${styles.btn_blue}`}
                onClick={() => navigate("/lesson-planning")}
              >
                <NotebookPen size={14} /> Lesson Plan
              </button>
              <button
                className={`${styles.btn} ${styles.btn_sm} ${styles.btn_orange}`}
                onClick={() => navigate("/logbook")}
              >
                <BookOpen size={14} /> Logbook
              </button>
              <button
                className={`${styles.btn} ${styles.btn_sm} ${styles.btn_red}`}
                onClick={() => navigate("/discipline")}
              >
                <ShieldAlert size={14} /> Report Incident
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

/* ---------------- Entry ---------------- */
export default function Dashboard() {
  const { user, settings } = useApp()
  const [stats, setStats] = useState(null)
  const [week, setWeek] = useState([])
  const navigate = useNavigate()
  const cur = settings.currency || "₹"

  useEffect(() => {
    if (user?.role === "teacher") return
    api.get("/dashboard/stats").then(({ data }) => setStats(data))
    api.get("/attendance/summary/week").then(({ data }) => setWeek(data))
  }, [user?.role])

  if (user?.role === "teacher") return <TeacherDashboard navigate={navigate} />
  if (!stats)
    return (
      <div className={`${styles.card} ${styles.card_pad}`}>
        Loading dashboard…
      </div>
    )
  if (user?.role === "clerk")
    return <ClerkDashboard stats={stats} cur={cur} navigate={navigate} />
  if (user?.role === "supervisor")
    return <SupervisorDashboard stats={stats} week={week} navigate={navigate} />
  return (
    <AdminDashboard stats={stats} week={week} cur={cur} navigate={navigate} />
  )
}
