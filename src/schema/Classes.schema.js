import * as Yup from "yup"

export const classValidationSchema = Yup.object({
  name: Yup.string()
    .trim()
    .matches(/^[A-Z]/, "First letter must be capital")
    .required("Class name is required")
    .max(50, "Class name cannot exceed 50 characters"),

  section: Yup.string()
    .oneOf(["A", "B", "C", "D", "E"], "Invalid section")
    .required("Section is required"),

  academicYear: Yup.string()
    .trim()
    .matches(/^\d{4}-\d{4}$/, "Academic year must be like 2026-2027")
    .required("Academic year is required")
    .test(
      "valid-academic-year",
      "Second year must be exactly one year after first year",
      (value) => {
        if (!value) return true

        const [start, end] = value.split("-").map(Number)

        return end === start + 1
      },
    ),

  capacity: Yup.number()
    .typeError("Capacity must be a number")
    .integer("Capacity must be a whole number")
    .min(1, "Capacity must be at least 1")
    .required("Capacity is required"),

  room: Yup.string()
    .trim()
    .matches(/^Room [1-9]\d*$/, "Room number must be in 'Room 101' this format")
    .required("Room number is required"),

  status: Yup.string()
    .oneOf(["active", "archived"], "Invalid status")
    .required("Status is required"),
})
