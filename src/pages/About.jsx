import { Info, Database, Server, Monitor, ShieldCheck } from "lucide-react"
import { useEffect, useState } from "react"
import { api } from "../api"
import styles from "../style/About.module.css"

export default function About() {
  const [health, setHealth] = useState(null)
  useEffect(() => {
    api
      .get("/health")
      .then(({ data }) => setHealth(data))
      .catch(() => {})
  }, [])

  return (
    <>
      <div className={`${styles.page_head}`}>
        <h2>
          <Info size={20} /> About App
        </h2>
      </div>
      <div className={`${styles.grid_2}`}>
        <div className={`${styles.card} ${styles.card_pad}`}>
          <div className={`${styles.card_title}`}>
            <Monitor size={15} /> School Management System
          </div>
          <p className={`${styles.small}`}>
            A complete school management solution covering admissions, students,
            classes, parents, attendance, exams & results, hall tickets, fees &
            finance, assets & inventory, communication, discipline, helpdesk and
            more — with role-based access for Admin, Clerk, Supervisor, Teacher,
            Student and Parent.
          </p>
          <table className={`${styles.data_table} ${styles.mt}`}>
            <tbody>
              <tr>
                <td>
                  <b>Version</b>
                </td>
                <td>1.0.0</td>
              </tr>
              <tr>
                <td>
                  <b>Frontend</b>
                </td>
                <td>React (Vite), Chart.js</td>
              </tr>
              <tr>
                <td>
                  <b>Backend</b>
                </td>
                <td>Node.js + Express</td>
              </tr>
              <tr>
                <td>
                  <b>Database</b>
                </td>
                <td>
                  {health
                    ? health.driver === "file"
                      ? "File-based JSON store"
                      : "MongoDB Atlas"
                    : "…"}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className={`${styles.card} ${styles.card_pad}`}>
          <div className={`${styles.card_title}`}>
            <Database size={15} /> Database Modes
          </div>
          <p className={`${styles.small}`}>
            <ShieldCheck size={13} style={{ verticalAlign: "-2px" }} />{" "}
            <b>Current driver:</b>{" "}
            {health?.driver === "mongo"
              ? "MongoDB (cloud.mongodb.com)"
              : "File-based (zero setup)"}
          </p>
          <p className={`${styles.small} ${styles.mt}`}>
            To switch to MongoDB Atlas, edit{" "}
            <span className={`${styles.mono}`}>server/.env</span>:
          </p>
          <pre
            className={`${styles.mono} ${styles.small}`}
            style={{
              background: "var(--bg)",
              padding: 12,
              borderRadius: 8,
              marginTop: 8,
            }}
          >
            {`DB_DRIVER=mongo
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net
MONGO_DB_NAME=school_management`}
          </pre>
          <p className={`${styles.small} ${styles.mt}`}>
            Then restart the server and run{" "}
            <span className={`${styles.mono}`}>npm run seed</span> once to
            populate demo data. Switch back anytime with{" "}
            <span className={`${styles.mono}`}>DB_DRIVER=file</span>.
          </p>
        </div>
      </div>
    </>
  )
}
