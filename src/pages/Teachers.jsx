import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { UserCog, Plus, Star } from "lucide-react"
import { api } from "../api"
import { useApp } from "../context/AppContext"
import { DataTable, StatusTabs, Badge, InfoCard } from "../components/ui"

export default function Teachers() {
  const { user } = useApp()
  const [rows, setRows] = useState([])
  const [tab, setTab] = useState("all")
  const isAdmin = user?.role === "admin"

  const navigate = useNavigate()

  const load = () => {
    api.get("/teachers").then(({ data }) => setRows(data))
  }

  useEffect(() => {
    load()
  }, [])

  const counts = useMemo(
    () => ({
      all: rows.length,
      active: rows.filter((r) => r.status === "active").length,
      inactive: rows.filter((r) => r.status === "inactive").length,
      suspended: rows.filter((r) => r.status === "suspended").length,
    }),
    [rows],
  )

  const filtered =
    tab === "all" ? rows : rows.filter((r) => r.status === tab)

  const columns = [
    {
      key: "fullName",
      label: "Teacher",
      render: (r) => (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div>
            <b>{r.fullName}</b>
            <div className="small muted">@{r.username}</div>
          </div>
        </div>
      ),
    },

    {
      key: "email",
      label: "Contact",
      render: (r) => (
        <div className="small">
          {r.email}
          <br />
          {r.mobile}
        </div>
      ),
    },

    {
      key: "specialization",
      label: "Specialization",
      render: (r) => (
        <Badge value={r.specialization} color="bg-teal" />
      ),
    },

    {
      key: "status",
      label: "Status",
      render: (r) => <Badge value={r.status} />,
    },
  ]

  return (
    <>
      <div className="page-head">
        <h2>
          <UserCog size={20} /> Teachers Management
        </h2>

        <div className="spacer" />

        {isAdmin && (
          <button
            className="btn btn-green"
            title="Opens the user form with username & password fields"
            onClick={() => navigate("/staffs?add=teacher")}
          >
            <Plus size={15} /> Add Teacher
          </button>
        )}
      </div>

      <div className="kpi-grid">
        <InfoCard
          color="navy"
          icon={UserCog}
          value={counts.all}
          label="Total Teachers"
        />

        <InfoCard
          color="green"
          icon={UserCog}
          value={counts.active}
          label="Active"
        />

        <InfoCard
          color="orange"
          icon={Star}
          value={rows.length}
          label="Class Teachers"
        />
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
            key: "active",
            label: "Active",
            count: counts.active,
            color: "green",
          },
          {
            key: "inactive",
            label: "Inactive",
            count: counts.inactive,
            color: "gray",
          },
          {
            key: "suspended",
            label: "Suspended",
            count: counts.suspended,
            color: "red",
          },
        ]}
      />

      <DataTable columns={columns} rows={filtered} />
    </>
  )
}
