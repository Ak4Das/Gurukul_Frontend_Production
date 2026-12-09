import { useEffect, useMemo, useState } from "react"
import { Plus, Pencil, Trash2, Eye } from "lucide-react"
import { api, errMsg } from "../api"
import { useApp } from "../context/AppContext"
import { DataTable, StatusTabs, Field, Modal, Badge, Confirm } from "./ui"
import { useFormik } from "formik"

export default function CrudPage({ cfg, lookups = {} }) {
  const { notify, user } = useApp()
  // Primary state holding the array of admission entities retrieved from the backend API.
  const [rows, setRows] = useState([])
  // Controls UI tab filtering ("all", "registered", "admitted", "rejected")
  const [tab, setTab] = useState("all")
  // controlling overlay modals on Admission page
  const [modal, setModal] = useState(null)
  //! const [form, setForm] = useState({})
  // Control mount or unmount confirm component
  const [confirmDel, setConfirmDel] = useState(null)
  // Check user is authorize or not to perform write operations
  const canWrite = !cfg.writeRoles || cfg.writeRoles.includes(user?.role)

  const load = () =>
    api
      .get(cfg.endpoint)
      .then(({ data }) => setRows(data))
      .catch((e) => notify(errMsg(e), "error"))

  useEffect(() => {
    load()
  }, [])

  const filtered = useMemo(() => {
    if (tab === "all" || !cfg.tabs) {
      return rows
    }
    const t = cfg.tabs.find((x) => x.key === tab)
    return t?.match && rows.filter(t.match)
  }, [rows, tab, cfg])

  const initialValues = useMemo(() => {
    const initialFormData = {}
    for (const field of cfg.fields) {
      // if field.default is neither null nor undefined then only use field.default otherwise use right side expression
      initialFormData[field.name] =
        field.default ?? (field.type === "checkbox" ? "no" : "")
    }
    return initialFormData
  }, [cfg])

  const formik = useFormik({
    initialValues: initialValues,
    validationSchema: cfg.validationSchema,
    enableReinitialize: true,
    onSubmit: async (values, action) => {
      try {
        values.postedBy = user.fullName
        if (modal.data?._id) {
          await api.put(`${cfg.endpoint}/${modal.data._id}`, values)
        } else {
          await api.post(cfg.endpoint, values)
        }
        notify("Saved successfully")
        setModal(null)
        load()
        action.resetForm()
      } catch (e) {
        notify(errMsg(e), "error")
      }
    },
  })

  const { values, errors, touched, handleBlur, handleChange, handleSubmit } =
    formik

  // console.log(values)

  //! const save = async () => {
  //!   try {
  //!     if (modal.data?._id)
  //!       await api.put(`${cfg.endpoint}/${modal.data._id}`, form)
  //!     else await api.post(cfg.endpoint, form)
  //!     notify("Saved successfully")
  //!     setModal(null)
  //!     load()
  //!   } catch (e) {
  //!     notify(errMsg(e), "error")
  //!   }
  //! }

  const columns = [...cfg.columns]
  columns.push({
    label: "Actions",
    sortable: false,
    render: (r) => (
      <div className="row-actions">
        {cfg.viewFields && (
          <button
            className="act-view"
            title="View"
            onClick={() => setModal({ type: "view", data: r })}
          >
            <Eye size={15} />
          </button>
        )}
        {canWrite && (
          <button
            className="act-edit"
            title="Edit"
            onClick={() => {
              formik.setValues({ ...initialValues, ...r })
              setModal({ type: "form", data: r })
            }}
          >
            <Pencil size={15} />
          </button>
        )}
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

  const Icon = cfg.icon

  const tabsData = cfg.tabs?.map((tab) => ({
    ...tab,
    count: (tab.match && rows.filter(tab.match)).length,
  }))

  return (
    <>
      <div className="page-head">
        <h2>
          {Icon && <Icon size={20} />} {cfg.title}
        </h2>
        <div className="spacer" />
        {canWrite && (
          <button
            className="btn btn-green"
            onClick={() => {
              formik.setValues(initialValues)
              setModal({ type: "form" })
            }}
          >
            <Plus size={15} /> {cfg.addLabel || "Add"}
          </button>
        )}
      </div>

      {cfg.tabs && (
        <StatusTabs
          active={tab}
          onChange={setTab}
          tabs={[
            { key: "all", label: "All", count: rows.length, color: "navy" },
            ...tabsData,
          ]}
        />
      )}

      <DataTable columns={columns} rows={filtered} />

      {modal?.type === "form" && (
        <Modal
          title={`${modal.data ? "Edit" : "Add"} — ${cfg.title}`}
          icon={Icon}
          onClose={() => setModal(null)}
          size={cfg.fields.length > 8 ? "lg" : undefined}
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
            {cfg.fields.map((f) => {
              //! const set = (v) => setForm((prev) => ({ ...prev, [f.name]: v }))
              const options =
                typeof f.options === "function" ? f.options(lookups) : f.options
              return (
                <Field
                  key={f.name}
                  label={f.label}
                  required={f.required}
                  full={f.full}
                >
                  <>
                    {f.type === "select" ? (
                      <select
                        name={f.name}
                        //! value={form[f.name] ?? ""}
                        value={values[f.name]}
                        //! onChange={(e) => set(e.target.value)}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      >
                        {(options || []).map((o) =>
                          typeof o === "object" ? (
                            <option key={o.value} value={o.value}>
                              {o.label}
                            </option>
                          ) : (
                            <option key={o} value={o}>
                              {o}
                            </option>
                          ),
                        )}
                      </select>
                    ) : f.type === "textarea" ? (
                      <textarea
                        rows={3}
                        name={f.name}
                        //! value={form[f.name] ?? ""}
                        value={values[f.name]}
                        //! onChange={(e) => set(e.target.value)}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      />
                    ) : f.type === "checkbox" ? (
                      <select
                        name={f.name}
                        //! value={form[f.name] ? "yes" : "no"}
                        value={values[f.name]}
                        //! onChange={(e) => set(e.target.value === "yes")}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      >
                        <option value="no">No</option>
                        <option value="yes">Yes</option>
                      </select>
                    ) : f.type === "multiSelect" ? (
                      <select
                        name={f.name}
                        value={values[f.name]}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        multiple
                      >
                        {(options || []).map((o) =>
                          typeof o === "object" ? (
                            <option key={o.value} value={o.value}>
                              {o.label}
                            </option>
                          ) : (
                            <option key={o} value={o}>
                              {o}
                            </option>
                          ),
                        )}
                      </select>
                    ) : (
                      <input
                        type={f.type || "text"}
                        name={f.name}
                        //! value={form[f.name] ?? ""}
                        value={values[f.name]}
                        //! onChange={(e) =>
                        //!   set(
                        //!     f.type === "number"
                        //!      ? e.target.valueAsNumber || e.target.value
                        //!       : e.target.value,
                        //!   )
                        //! }
                        onChange={handleChange}
                        onBlur={handleBlur}
                        placeholder={f.placeholder}
                      />
                    )}
                    {errors[f.name] && touched[f.name] ? (
                      <p className="error-text">{errors[f.name]}</p>
                    ) : null}
                  </>
                </Field>
              )
            })}
          </div>
        </Modal>
      )}

      {modal?.type === "view" && cfg.viewFields && (
        <Modal title={cfg.title} icon={Icon} onClose={() => setModal(null)}>
          <div className="form-grid">
            {cfg.viewFields(modal.data, lookups).map(([k, v]) => (
              <div
                key={k}
                className={`field ${String(v).length > 60 ? "full" : ""}`}
              >
                <label>{k}</label>
                <div style={{ fontWeight: 600 }}>{v || "—"}</div>
              </div>
            ))}
          </div>
        </Modal>
      )}

      {confirmDel && (
        <Confirm
          message="Delete this record permanently?"
          onNo={() => setConfirmDel(null)}
          onYes={async () => {
            try {
              await api.delete(`${cfg.endpoint}/${confirmDel._id}`)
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
