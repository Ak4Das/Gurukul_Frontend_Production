import * as Yup from "yup"

export const activityValidationSchema = Yup.object({
  title: Yup.string().trim().required("Activity title is required"),

  type: Yup.string()
    .trim()
    .oneOf(
      ["Sports", "Cultural", "Academic", "Community", "Club"],
      "Invalid type",
    )
    .required("Activity type is required"),

  date: Yup.string()
    .matches(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format")
    .default(new Date().toISOString().slice(0, 10)),

  classIds: Yup.array()
    .of(Yup.string().required("Class ID is required")) // Validate each element in array according to specified yup schema
    .min(1, "At least one class is required")
    .required("Class IDs are required"), // checks value of field is array or not

  inCharge: Yup.string().trim().required("In-charge name is required"),

  status: Yup.string()
    .oneOf(
      ["scheduled", "in_progress", "completed", "cancelled"],
      "Invalid status",
    )
    .required("Status is required"),

  description: Yup.string().trim().default(""),
})
