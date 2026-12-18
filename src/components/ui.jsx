import { useMemo, useState } from "react"
import {
  X,
  Search,
  Filter as FilterIcon,
  KeyRound,
  Copy,
  ArrowUpDown,
  MoveUp,
  MoveDown,
} from "lucide-react"
import { badgeColors } from "../utils/badgeColors"

//! Info card component
export function InfoCard({
  color = "navy",
  icon: Icon,
  value,
  label,
  onAction,
  actionLabel,
  onClick,
}) {
  return (
    <div
      className={`kpi-card kpi-${color}`}
      onClick={onClick}
      style={onClick ? { cursor: "pointer" } : undefined}
    >
      {Icon && (
        <div className="kpi-icon">
          <Icon size={22} />
        </div>
      )}
      <div>
        <div className="kpi-value">{value}</div>
        <div className="kpi-label">{label}</div>
      </div>
      {onAction && (
        <button
          className="kpi-action"
          onClick={(e) => {
            e.stopPropagation()
            onAction()
          }}
        >
          {actionLabel || "+ Add"}
        </button>
      )}
    </div>
  )
}

//! Status tabs component
export function StatusTabs({ tabs, active, onChange }) {
  return (
    <div className="status-tabs">
      {tabs.map((t) => (
        <button
          key={t.key}
          className={`status-tab st-${t.color} ${active === t.key ? "selected" : ""}`}
          onClick={() => onChange(t.key)}
        >
          {t.label} {t.count != null && `(${t.count})`}
        </button>
      ))}
    </div>
  )
}

//! Badge
export function Badge({ value, color }) {
  if (value == null || value === "") return <span className="muted">—</span>
  const cls = color || badgeColors[String(value).toLowerCase()] || "bg-gray"
  return (
    <span className={`badge ${cls}`}>
      {String(value).replace(/-/g, " ").toUpperCase()}
    </span>
  )
}

//! Modal
export function Modal({ title, icon: Icon, onClose, children, footer, size }) {
  return (
    <div
      className="modal-overlay"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()} // e.currentTarget is the element on which onMouseDown event listener is attached
    >
      <div
        className={`modal ${size === "lg" ? "modal-lg" : size === "sm" ? "modal-sm" : ""}`}
      >
        <div className="modal-head">
          {Icon && <Icon size={17} />} {title}
          <button className="x" onClick={onClose}>
            <X size={17} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  )
}

//! Field
export function Field({ label, required, children, full, hint }) {
  return (
    <div className={`field ${full ? "full" : ""}`}>
      <label>
        {label} {required && <span style={{ color: "var(--danger)" }}>*</span>}
      </label>
      {children}
      {hint && <span className="small muted">{hint}</span>}
    </div>
  )
}

//! Filter bar
export function FilterBar({ children, onClear }) {
  return (
    <div className="filter-card">
      <div className="filter-head">
        <FilterIcon size={15} /> Filters
        {onClear && (
          <button className="clear-btn" onClick={onClear}>
            Clear Filters
          </button>
        )}
      </div>
      <div className="filter-grid">{children}</div>
    </div>
  )
}

function plainValue(col, row) {
  const value = col.value ? col.value(row) : row[col.key]
  return value == null ? "" : value
}

//! DataTable
export function DataTable({
  columns,
  rows,
  defaultPageSize = 10,
  footer,

  // Server-side mode
  serverSide = false,
  total = 0,
  page: serverPage = 0,
  pageSize: serverPageSize = defaultPageSize,
  search: serverSearch = "",
  sortBy: serverSortBy = null,
  sortDir: serverSortDir = 1,
  loading = false,
  onSearchChange,
  onPageChange,
  onPageSizeChange,
  onSortChange,
}) {
  // ==========================================
  // Client-side state
  // ==========================================

  const [clientSearch, setClientSearch] = useState("")
  const [clientPageSize, setClientPageSize] = useState(defaultPageSize)
  const [clientPage, setClientPage] = useState(0)
  const [clientSortBy, setClientSortBy] = useState(null)
  const [clientSortDir, setClientSortDir] = useState(1)

  // ==========================================
  // Determine active state
  // ==========================================

  const search = serverSide ? serverSearch : clientSearch

  const pageSize = serverSide ? serverPageSize : clientPageSize

  const page = serverSide ? serverPage : clientPage

  const sortBy = serverSide ? serverSortBy : clientSortBy

  const sortDir = serverSide ? serverSortDir : clientSortDir

  // ==========================================
  // Existing client-side filtering/sorting
  // ==========================================

  const filtered = useMemo(() => {
    if (serverSide) {
      return rows
    }

    let entries = rows

    if (clientSearch) {
      const searchValue = clientSearch.toLowerCase()

      entries = rows.filter((r) =>
        columns.some((c) =>
          String(plainValue(c, r)).toLowerCase().includes(searchValue),
        ),
      )
    }

    if (clientSortBy) {
      const c = columns.find((col) => (col.key || col.label) === clientSortBy)

      entries = [...entries].sort((a, b) => {
        const aValue = plainValue(c, a)
        const bValue = plainValue(c, b)

        const aNum = parseFloat(aValue)
        const bNum = parseFloat(bValue)

        if (!Number.isNaN(aNum) && !Number.isNaN(bNum)) {
          return (aNum - bNum) * clientSortDir
        }

        return String(aValue).localeCompare(String(bValue)) * clientSortDir
      })
    }

    return entries
  }, [rows, columns, clientSearch, clientSortBy, clientSortDir, serverSide])

  // ==========================================
  // Pagination
  // ==========================================

  const pages = serverSide
    ? Math.max(1, Math.ceil(total / pageSize))
    : Math.max(1, Math.ceil(filtered.length / pageSize))

  const slice = serverSide
    ? rows
    : filtered.slice(page * pageSize, page * pageSize + pageSize)

  // ==========================================
  // Search handler
  // ==========================================

  const handleSearchChange = (value) => {
    if (serverSide) {
      onSearchChange?.(value)
      return
    }

    setClientSearch(value)
    setClientPage(0)
  }

  // ==========================================
  // Page size handler
  // ==========================================

  const handlePageSizeChange = (value) => {
    if (serverSide) {
      onPageSizeChange?.(value)
      return
    }

    setClientPageSize(value)
    setClientPage(0)
  }

  // ==========================================
  // Page handler
  // ==========================================

  const handlePageChange = (newPage) => {
    if (serverSide) {
      onPageChange?.(newPage)
      return
    }

    setClientPage(newPage)
  }

  // ==========================================
  // Sort handler
  // ==========================================

  const handleSort = (column) => {
    if (column.sortable === false) {
      return
    }

    const key = column.key || column.label

    let nextDir = 1

    if (sortBy === key) {
      nextDir = -sortDir
    }

    if (serverSide) {
      onSortChange?.(key, nextDir)
      return
    }

    if (clientSortBy === key) {
      setClientSortDir(-clientSortDir)
    } else {
      setClientSortBy(key)
      setClientSortDir(1)
    }
  }

  // ==========================================
  // Visible page numbers
  // ==========================================

  const visiblePages = useMemo(() => {
    const maxButtons = 7

    if (pages <= maxButtons) {
      return Array.from({ length: pages }, (_, i) => i)
    }

    if (!serverSide) {
      return Array.from({ length: maxButtons }, (_, i) => i)
    }

    let start = Math.max(0, page - 3)

    if (start + maxButtons > pages) {
      start = pages - maxButtons
    }

    return Array.from({ length: maxButtons }, (_, i) => start + i)
  }, [pages, page, serverSide])

  // ==========================================
  // Display totals
  // ==========================================

  const displayTotal = serverSide ? total : filtered.length

  const displayStart = displayTotal === 0 ? 0 : page * pageSize + 1

  const displayEnd = serverSide
    ? Math.min(displayTotal, (page + 1) * pageSize)
    : Math.min(filtered.length, (page + 1) * pageSize)

  return (
    <div className="table-card">
      <div className="table-toolbar no-print">
        <span className="small muted">Show</span>

        <select
          value={pageSize}
          onChange={(e) => handlePageSizeChange(Number(e.target.value))}
          style={{
            border: "1px solid var(--border)",
            borderRadius: 6,
            padding: "5px 7px",
          }}
        >
          {[10, 25, 50, 100].map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>

        <span className="small muted">entries</span>

        <div className="spacer" />

        <div className="mini-search">
          <Search size={14} />

          <input
            placeholder="Search..."
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
        </div>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              {columns.map((c) => {
                const key = c.key || c.label

                return (
                  <th
                    key={key}
                    className={c.sortable === false ? "" : "sortable"}
                    onClick={() => handleSort(c)}
                  >
                    <div
                      style={{
                        display: "flex",
                        gap: "5px",
                      }}
                    >
                      <span>{c.label}</span>

                      {sortBy === key ? (
                        sortDir === 1 ? (
                          <MoveUp size={15} className="sort-icon" />
                        ) : (
                          <MoveDown size={15} className="sort-icon" />
                        )
                      ) : c.label !== "Actions" ? (
                        <ArrowUpDown size={15} className="sort-icon" />
                      ) : (
                        ""
                      )}
                    </div>
                  </th>
                )
              })}
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr className="empty-row">
                <td colSpan={columns.length}>Loading...</td>
              </tr>
            ) : slice.length === 0 ? (
              <tr className="empty-row">
                <td colSpan={columns.length}>No records found</td>
              </tr>
            ) : (
              slice.map((r) => (
                <tr key={r._id}>
                  {columns.map((c) => (
                    <td key={c.key || c.label}>
                      {c.render ? c.render(r) : plainValue(c, r)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="table-foot no-print">
        <span>
          Showing {displayStart} to {displayEnd} of {displayTotal} entries
        </span>

        {footer}

        <div className="pages">
          <button
            disabled={page === 0}
            onClick={() => handlePageChange(page - 1)}
          >
            Previous
          </button>

          {visiblePages.map((pageNumber) => (
            <button
              key={pageNumber}
              className={pageNumber === page ? "on" : ""}
              onClick={() => handlePageChange(pageNumber)}
            >
              {pageNumber + 1}
            </button>
          ))}

          <button
            disabled={page === pages - 1}
            onClick={() => handlePageChange(page + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  )
}

//! Login credentials modal
/* Shown once right after a student / parent login account is created,
because passwords are stored hashed and cannot be viewed later. */
export function CredentialsModal({ credentials = {}, name, onClose }) {
  const [copied, setCopied] = useState(false)
  const rows = [
    credentials.studentUsername && {
      role: "Student",
      username: credentials.studentUsername,
      password: credentials.studentPassword,
    },
    credentials.parentUsername && {
      role: "Parent",
      username: credentials.parentUsername,
      password: credentials.parentPassword,
    },
  ].filter((value) => Boolean(value))

  const copyAll = () => {
    const text = rows
      .map(
        (r) => `${r.role} — username: ${r.username} | password: ${r.password}`,
      )
      .join("\n")
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <Modal
      title="Login Credentials Created"
      icon={KeyRound}
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-blue" onClick={copyAll}>
            <Copy size={14} /> {copied ? "Copied!" : "Copy Credentials"}
          </button>
          <button className="btn btn-green" onClick={onClose}>
            Done
          </button>
        </>
      }
    >
      {name && (
        <p style={{ marginBottom: 10 }}>
          Login accounts for <b>{name}</b>:
        </p>
      )}
      <table className="data-table mb">
        <thead>
          <tr>
            <th>Role</th>
            <th>Username</th>
            <th>Password</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr className="empty-row">
              <td colSpan={3}>No new login accounts were created</td>
            </tr>
          )}
          {rows.map((r) => (
            <tr key={r.role}>
              <td>
                <Badge
                  value={r.role}
                  color={r.role === "Student" ? "bg-green" : "bg-pink"}
                />
              </td>
              <td className="mono">
                <b>{r.username}</b>
              </td>
              <td className="mono">
                <b>{r.password}</b>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="small muted">
        Share these with the {rows.length > 1 ? "student and parent" : "user"}{" "}
        now — passwords are stored encrypted and cannot be viewed again. You can
        reset them anytime from Users Management.
      </p>
    </Modal>
  )
}

//! Confirm dialog
export function Confirm({
  title = "Are you sure?",
  message,
  onYes,
  onNo,
  yesLabel = "Yes, Delete",
  danger = true,
}) {
  return (
    <Modal
      title={title}
      onClose={onNo}
      size="sm"
      footer={
        <>
          <button className="btn btn-gray" onClick={onNo}>
            Cancel
          </button>
          <button
            className={`btn ${danger ? "btn-red" : "btn-green"}`}
            onClick={onYes}
          >
            {yesLabel}
          </button>
        </>
      }
    >
      <p>{message}</p>
    </Modal>
  )
}
