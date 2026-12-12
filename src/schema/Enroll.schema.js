import * as Yup from "yup"

export const enrollSchema = Yup.object({
  classId: Yup.string().required("Class is required"),

  admissionDate: Yup.string()
    .required("Admission date is required")
    .matches(
      /^\d{4}-\d{2}-\d{2}$/,
      "Admission date must be in YYYY-MM-DD format",
    )
    .test("not-future", "Admission date cannot be in the future", (value) => {
      if (!value) return true
      return value <= new Date().toISOString().slice(0, 10)
    }),

  studentPassword: Yup.string()
    .trim()
    .min(6, "Student password must be at least 6 characters"),

  parentPassword: Yup.string()
    .trim()
    .min(6, "Parent password must be at least 6 characters"),

  transportRequired: Yup.string()
    .oneOf(["yes", "no"], "Invalid transport option")
    .required("Please select a transport option"),

  transportRoute: Yup.string()
    .trim()
    .when("transportRequired", {
      is: "yes",
      then: (schema) => schema.required("Transport route is required"),
      otherwise: (schema) => schema.notRequired(),
    }),
})
