import * as Yup from "yup"

export const classValidationSchema = Yup.object({
  name: Yup.string()
    .trim()
    .required("Class name is required")
    .max(50, "Class name cannot exceed 50 characters"),

  section: Yup.string()
    .oneOf(["A", "B", "C", "D", "E"], "Invalid section")
    .required("Section is required"),

  academicYear: Yup.string()
    .trim()
    .required("Academic year is required")
    .matches(/^\d{4}-\d{4}$/, "Academic year must be in YYYY-YY format"),

  capacity: Yup.number()
    .typeError("Capacity must be a number")
    .integer("Capacity must be a whole number")
    .min(1, "Capacity must be at least 1")
    .required("Capacity is required"),

  room: Yup.string()
    .trim()
    .matches(
      /^Room [1-9]\d*$/,
      "Room number must be in 'Room 101' this format",
    ).required("Room number is required"),

  status: Yup.string()
    .oneOf(["active", "archived"], "Invalid status")
    .required("Status is required"),
})
