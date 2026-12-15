import { useEffect, useMemo, useState } from "react"
import { Plus, Pencil, Trash2, Eye, Receipt } from "lucide-react"
import { api, errMsg } from "../api"
import { useApp } from "../context/AppContext"
import {
  DataTable,
  StatusTabs,
  Field,
  Badge,
  Modal,
  Confirm,
} from "../components/ui"
import { useFormik } from "formik"
import { useLookups } from "../hooks/useLookups"
import { feeStructureValidationSchema } from "../schema/FeeSturcture.schema"

const STAFF = ["admin", "clerk", "supervisor"]

export default function FeeStructure() {
  const { notify, user, settings } = useApp()
  // Primary state holding the array of admission entities retrieved from the backend API.
  const [rows, setRows] = useState([])
  // Controls UI tab filtering ("all", "active", "inactive")
  const [tab, setTab] = useState("all")
  // controlling overlay modals on Admission page
  const [modal, setModal] = useState(null)
  // Control mount or unmount confirm component
  const [confirmDel, setConfirmDel] = useState(null)
  // Check user is authorize or not to perform write operations
  const canWrite = STAFF.includes(user?.role)
  const lookups = useLookups(["classes"])
  const cur = settings.currency || "₹"

  function getClassName(classId) {
    const c = (lookups.classes || []).find((cls) => cls._id === classId)
    return `${c.name}${c.section} (${c.academicYear})`
  }

  const viewFields = (r) =>
    r.classIds.map((obj) => [getClassName(obj.classId), `${cur}${obj.amount}`])

  const load = () =>
    api
      .get("/fee-structures")
      .then(({ data }) => setRows(data))
      .catch((e) => notify(errMsg(e), "error"))

  useEffect(() => {
    load()
  }, [])

  const counts = useMemo(() => {
    const count = { all: rows.length }
    for (const status of ["active", "inactive"]) {
      count[status] = rows.filter((r) => r.status === status).length
    }
    return count
  }, [rows])

  const initialValues = {
    name: "",
    category: "tuition",
    frequency: "monthly",
    status: "active",
    classIds: (lookups.classes || []).map((cls) => ({
      classId: cls._id,
      amount: 0,
    })),
  }

  const formik = useFormik({
    initialValues: initialValues,
    validationSchema: feeStructureValidationSchema,
    enableReinitialize: true,
    onSubmit: async (values, action) => {
      try {
        if (modal.data?._id) {
          await api.put(`/fee-structures/${modal.data._id}`, values)
        } else {
          await api.post("/fee-structures", values)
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

  const {
    values,
    errors,
    touched,
    handleBlur,
    handleChange,
    setFieldValue,
    setFieldTouched,
    handleSubmit,
  } = formik

  const closeFormModal = () => {
    formik.resetForm({
      values: initialValues,
    })

    setModal(null)
  }

  const columns = [
    { key: "name", label: "Fee Name", render: (r) => <b>{r.name}</b> },
    {
      key: "category",
      label: "Category",
      render: (r) => <Badge value={r.category} color="bg-blue" />,
    },
    {
      key: "frequency",
      label: "Frequency",
      render: (r) => <Badge value={r.frequency} color="bg-purple" />,
    },
    {
      key: "status",
      label: "Status",
      render: (r) => <Badge value={r.status} />,
    },
    {
      label: "Actions",
      sortable: false,
      render: (r) => (
        <div className="row-actions">
          <button
            className="act-view"
            title="View"
            onClick={() => setModal({ type: "view", data: r })}
          >
            <Eye size={15} />
          </button>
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
    },
  ]

  const filteredRows =
    tab === "all" ? rows : rows.filter((r) => r.status === tab)

  return (
    <>
      <div className="page-head">
        <h2>{Receipt && <Receipt size={20} />} Fee Structure</h2>
        <div className="spacer" />
        {canWrite && (
          <button
            className="btn btn-green"
            onClick={() => {
              formik.resetForm({
                values: initialValues,
              })

              setModal({ type: "form" })
            }}
          >
            <Plus size={15} /> Add Fee
          </button>
        )}
      </div>

      <StatusTabs
        active={tab}
        onChange={setTab}
        tabs={[
          { key: "all", label: "All", count: rows.length, color: "navy" },
          {
            key: "active",
            label: "Active",
            color: "green",
            count: counts.active,
          },
          {
            key: "inactive",
            label: "Inactive",
            color: "gray",
            count: counts.inactive,
          },
          ,
        ]}
      />

      <DataTable columns={columns} rows={filteredRows} />

      {modal?.type === "form" && (
        <Modal
          title={`${modal.data ? "Edit" : "Add"} — Fee Structure`}
          icon={Receipt}
          onClose={closeFormModal}
          size="lg"
          footer={
            <>
              <button className="btn btn-gray" onClick={closeFormModal}>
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
            <Field key="name" label="Fee Name" required={true}>
              <input
                type="text"
                name="name"
                value={values.name}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {errors.name && touched.name ? (
                <p className="error-text">{errors.name}</p>
              ) : null}
            </Field>
            <Field key="category" label="Category" required={true}>
              <select
                name="category"
                value={values.category}
                onChange={handleChange}
                onBlur={handleBlur}
              >
                <option>tuition</option>
                <option>transport</option>
                <option>exam</option>
                <option>admission</option>
                <option>lab</option>
                <option>activity</option>
                <option>other</option>
              </select>
              {errors.category && touched.category ? (
                <p className="error-text">{errors.category}</p>
              ) : null}
            </Field>
            <Field key="frequency" label="Frequency">
              <select
                name="frequency"
                value={values.frequency}
                onChange={handleChange}
                onBlur={handleBlur}
              >
                <option>monthly</option>
                <option>annually</option>
              </select>
              {errors.frequency && touched.frequency ? (
                <p className="error-text">{errors.frequency}</p>
              ) : null}
            </Field>
            <Field key="status" label="Status">
              <select
                name="status"
                value={values.status}
                onChange={handleChange}
                onBlur={handleBlur}
              >
                <option>active</option>
                <option>inactive</option>
              </select>
              {errors.status && touched.status ? (
                <p className="error-text">{errors.status}</p>
              ) : null}
            </Field>
            <Field full={true}>
              <p style={{ textTransform: "uppercase" }}>
                <b>Set fee for every classes</b>
              </p>
              {errors.classIds && typeof errors.classIds === "string" ? (
                <p className="error-text">{errors.classIds}</p>
              ) : null}
            </Field>
            {values.classIds.length === 0 ? (
              <Field full>
                <p className="error-text">
                  No classes are available. Please create a class first.
                </p>
              </Field>
            ) : (
              values.classIds.map((obj, index) => {
                const { classId, amount } = obj
                return (
                  <Field key={classId} label={getClassName(classId)}>
                    <input
                      name={`classIds.${index}.amount`}
                      type="number"
                      min="0"
                      value={amount}
                      onChange={(e) => {
                        const amount =
                          e.target.value === "" ? 0 : Number(e.target.value)

                        setFieldValue(
                          "classIds",
                          values.classIds.map((item) =>
                            item.classId === classId
                              ? { ...item, amount }
                              : item,
                          ),
                        )
                      }}
                      onBlur={() =>
                        setFieldTouched(`classIds.${index}.amount`, true)
                      }
                    />
                    {errors.classIds?.[index]?.amount &&
                    touched.classIds?.[index]?.amount ? (
                      <p className="error-text">
                        {errors.classIds[index].amount}
                      </p>
                    ) : null}
                  </Field>
                )
              })
            )}
          </div>
        </Modal>
      )}

      {modal?.type === "view" && (
        <Modal
          title="Fee Structure"
          icon={Receipt}
          onClose={() => setModal(null)}
        >
          <div className="form-grid">
            {viewFields(modal.data, lookups).map(([k, v]) => (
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
              await api.delete(`/fee-structures/${confirmDel._id}`)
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
