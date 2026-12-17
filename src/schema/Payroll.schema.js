import * as Yup from "yup"

export const generateSalarySlipSchema = Yup.object({
  staffId: Yup.string().required("Staff member is required"),

  month: Yup.string()
    .required("Salary month is required")
    .matches(/^\d{4}-\d{2}$/, "Invalid salary month"),

  salary: Yup.number()
    .typeError("Salary must be a number")
    .required("Salary is required")
    .min(0, "Salary cannot be negative"),

  workingDays: Yup.number()
    .typeError("Working days must be a number")
    .required("Working days are required")
    .integer("Working days must be a whole number")
    .min(1, "Working days must be at least 1")
    .max(31, "Working days cannot exceed 31"),

  presentDays: Yup.number()
    .typeError("Present days must be a number")
    .required("Present days are required")
    .integer("Present days must be a whole number")
    .min(0, "Present days cannot be negative")
    .max(31, "Present days cannot exceed 31")
    .test(
      "not-more-than-working-days",
      "Present days cannot exceed working days",
      function (value) {
        const { workingDays } = this.parent

        if (value == null || workingDays == null) return true

        return Number(value) <= Number(workingDays)
      },
    ),
  mode: Yup.string()
    .required("Payment mode is required")
    .oneOf(["cash", "online", "check", "upi", "card"], "Invalid payment mode"),
})
