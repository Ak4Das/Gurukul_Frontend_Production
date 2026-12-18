import { Link } from "react-router-dom"

import {
  GraduationCap,
  Users,
  Wallet,
  ClipboardList,
  UserCheck,
  ShieldCheck,
  CalendarRange,
  BadgeIndianRupee,
  Boxes,
  ArrowRight,
  CheckCircle2,
  BarChart3,
  School,
  BookOpen,
} from "lucide-react"

import { useApp } from "../../context/AppContext"
import styles from "../../style/Home.module.css"

const FEATURES = [
  {
    icon: GraduationCap,
    title: "Admissions & Students",
    desc: "Manage registrations, admissions, student profiles and enrollments from one place.",
  },
  {
    icon: UserCheck,
    title: "Attendance",
    desc: "Record daily attendance, use bulk actions and generate student attendance reports.",
  },
  {
    icon: ClipboardList,
    title: "Exams & Results",
    desc: "Handle marks, grading, result publishing, toppers and printable report cards.",
  },
  {
    icon: Wallet,
    title: "Fees & Finance",
    desc: "Compute student dues, record payments and track outstanding fees with ease.",
  },
  {
    icon: BadgeIndianRupee,
    title: "Payroll",
    desc: "Generate monthly salary slips, record payments and maintain salary records.",
  },
  {
    icon: CalendarRange,
    title: "Timetable",
    desc: "Plan weekly class periods and organize your school's academic schedule.",
  },
  {
    icon: Boxes,
    title: "Assets & Inventory",
    desc: "Track assets, maintenance expenses, stock levels and reorder requirements.",
  },
  {
    icon: ShieldCheck,
    title: "Role-Based Access",
    desc: "Give administrators, teachers, students and parents secure role-specific access.",
  },
  {
    icon: Users,
    title: "Parent Portal",
    desc: "Parents can view children, attendance, results, fees and important notices.",
  },
]

export default function Home() {
  const { settings, user } = useApp()

  const schoolName = settings.schoolName || "Gurukul"

  return (
    <div className={styles.home}>
      {/* HERO Section */}
      <section className={styles.hero}>
        <div className={styles.heroGlowOne} />
        <div className={styles.heroGlowTwo} />

        <div className={styles.heroContainer}>
          {/* Left Content */}
          <div className={styles.heroContent}>
            <div className={styles.eyebrow}>
              <span className={styles.eyebrowDot} />
              Modern School Management Platform
            </div>

            <h1 className={styles.heroTitle}>
              Everything your school needs,
              <span> in one place.</span>
            </h1>

            <p className={styles.heroDescription}>
              {schoolName} can manage admissions, students, attendance,
              examinations, fees, payroll, communication and much more from one
              powerful platform.
            </p>

            <div className={styles.ctaRow}>
              <Link to={user ? "/" : "/login"} className={styles.primaryButton}>
                {user ? "Open Portal" : "Login to Portal"}
                <ArrowRight size={18} />
              </Link>

              <Link to="/about-us" className={styles.secondaryButton}>
                Explore Platform
              </Link>
            </div>

            <div className={styles.trustRow}>
              <div className={styles.trustItem}>
                <CheckCircle2 size={17} />
                <span>Easy to use</span>
              </div>

              <div className={styles.trustItem}>
                <CheckCircle2 size={17} />
                <span>Role-based</span>
              </div>

              <div className={styles.trustItem}>
                <CheckCircle2 size={17} />
                <span>Paperless</span>
              </div>
            </div>
          </div>

          {/* Dashboard Preview */}
          <div className={styles.heroVisual}>
            <div className={styles.dashboardCard}>
              <div className={styles.dashboardTop}>
                <div>
                  <span className={styles.dashboardGreeting}>
                    School Overview
                  </span>

                  <h3>{schoolName}</h3>
                </div>

                <div className={styles.dashboardIcon}>
                  <School size={20} />
                </div>
              </div>

              <div className={styles.dashboardStats}>
                <div className={styles.dashboardStat}>
                  <div className={`${styles.statIcon} ${styles.statIconBlue}`}>
                    <Users size={18} />
                  </div>

                  <div>
                    <strong>2,480</strong>
                    <span>Students</span>
                  </div>
                </div>

                <div className={styles.dashboardStat}>
                  <div className={`${styles.statIcon} ${styles.statIconGreen}`}>
                    <UserCheck size={18} />
                  </div>

                  <div>
                    <strong>94.8%</strong>
                    <span>Attendance</span>
                  </div>
                </div>

                <div className={styles.dashboardStat}>
                  <div
                    className={`${styles.statIcon} ${styles.statIconOrange}`}
                  >
                    <Wallet size={18} />
                  </div>

                  <div>
                    <strong>₹8.4L</strong>
                    <span>Fee Collection</span>
                  </div>
                </div>

                <div className={styles.dashboardStat}>
                  <div
                    className={`${styles.statIcon} ${styles.statIconPurple}`}
                  >
                    <ClipboardList size={18} />
                  </div>

                  <div>
                    <strong>18</strong>
                    <span>Exams</span>
                  </div>
                </div>
              </div>

              <div className={styles.chartBox}>
                <div className={styles.chartHeader}>
                  <div>
                    <span>Student Attendance</span>
                    <strong>94.8%</strong>
                  </div>

                  <BarChart3 size={20} />
                </div>

                <div className={styles.fakeChart}>
                  <div className={styles.chartLine}>
                    <span style={{ height: "46%" }} />
                    <span style={{ height: "62%" }} />
                    <span style={{ height: "54%" }} />
                    <span style={{ height: "78%" }} />
                    <span style={{ height: "69%" }} />
                    <span style={{ height: "88%" }} />
                    <span style={{ height: "82%" }} />
                    <span style={{ height: "94%" }} />
                  </div>
                </div>
              </div>

              <div className={styles.activityBox}>
                <div className={styles.activityHeader}>
                  <span>Recent Activity</span>
                  <span className={styles.viewAll}>View all</span>
                </div>

                <div className={styles.activityItem}>
                  <div className={styles.activityAvatar}>
                    <BookOpen size={15} />
                  </div>

                  <div>
                    <strong>Mathematics Exam</strong>
                    <span>Class X · Marks submitted</span>
                  </div>

                  <CheckCircle2 size={17} className={styles.activityCheck} />
                </div>
              </div>
            </div>

            <div className={styles.floatingCard}>
              <div className={styles.floatingIcon}>
                <CheckCircle2 size={19} />
              </div>

              <div>
                <strong>All systems running</strong>
                <span>School operations are up to date</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* INTRO */}
      <section className={styles.introSection}>
        <div className={styles.sectionBadge}>POWERFUL & SIMPLE</div>

        <h2>
          One platform for your
          <span> entire school.</span>
        </h2>

        <p>
          Stop managing school operations across spreadsheets, registers and
          disconnected tools. Bring everything together in one organized
          platform.
        </p>
      </section>

      {/* FEATURES */}
      <section className={styles.featuresSection}>
        <div className={styles.featuresGrid}>
          {FEATURES.map((feature) => {
            const Icon = feature.icon

            return (
              <div key={feature.title} className={styles.featureCard}>
                <div className={styles.featureIcon}>
                  <Icon size={22} strokeWidth={2} />
                </div>

                <h3>{feature.title}</h3>

                <p>{feature.desc}</p>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
