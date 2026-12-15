import * as Yup from "yup"

export const ptmValidationSchema = Yup.object({
  title: Yup.string().trim().required("Title is required"),

  date: Yup.string()
    .required("Date is required")
    .matches(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),

  slots: Yup.string().trim().required("Slots are required"),

  classIds: Yup.array()
    .of(Yup.string().required("Class ID is required")) // Validate each element in array according to specified yup schema
    .min(1, "At least one class is required")
    .required("Class IDs are required"), // checks value of field is array or not

  status: Yup.string()
    .oneOf(["scheduled", "completed", "cancelled"], "Invalid status")
    .required("Status is required"),

  notes: Yup.string().trim().required("Notes are required"),
})
