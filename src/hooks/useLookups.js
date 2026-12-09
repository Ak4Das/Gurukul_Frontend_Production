import { useEffect, useState, useCallback } from "react"
import { api } from "../api"

// A function in react which use react hooks and name of that function starts with 'use' and it return reusable logic/state but doesn't return JSX then that function is called custom hook in React
// Loads commonly needed reference data (classes, subjects, teachers, students, parents)
export function useLookups(keys = ["classes"]) {
  const [data, setData] = useState({
    classes: [],
    subjects: [],
    teachers: [],
    students: [],
    parents: [],
    inventory:[],
    assets:[]
  })
  const [loading, setLoading] = useState(true)

  const reload = useCallback(async () => {
    setLoading(true)
    const out = {}
    await Promise.all(
      keys.map(async (key) => {
        try {
          const url = `/${key}`
          const { data } = await api.get(url)
          out[key] = data
        } catch {
          out[key] = []
        }
      }),
    )
    setData((prev) => ({ ...prev, ...out }))
    setLoading(false)
  }, [JSON.stringify(keys)])

  useEffect(() => {
    reload()
  }, [reload])
  return { ...data, loading, reload }
}

export const className = (classes, id) => {
  const c = classes.find((cls) => cls._id === id)
  return c ? `${c.name} ${c.section} (${c.academicYear})` : "—"
}

export const studentName = (students, id) => {
  const s = students.find((student) => student._id === id)
  return s ? `${s.firstName} ${s.lastName || ""}`.trim() : "—"
}
