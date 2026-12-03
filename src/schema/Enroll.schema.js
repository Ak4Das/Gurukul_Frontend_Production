import * as Yup from "yup"

export const enrollSchema = Yup.object({
  classId: Yup.string().required("Class is required"),

  rollNo: Yup.string()
    .trim()
    .matches(/^\d+$/, "Roll number must contain only numbers")
    .nullable(),

  admissionDate: Yup.date().typeError("Admission date must be a valid date"),

  studentPassword: Yup.string().trim(),

  parentPassword: Yup.string().trim(),

  transportRequired: Yup.string().oneOf(
    ["yes", "no"],
    "Invalid transport option",
  ),

  transportRoute: Yup.string()
    .trim()
    .when("transportRequired", {
      is: "Yes",
      then: (schema) => schema.required("Transport route is required"),
      otherwise: (schema) => schema.notRequired(),
    }),
})
