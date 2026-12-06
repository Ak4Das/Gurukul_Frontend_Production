import * as Yup from "yup"

export const dailyAccountValidationSchema = Yup.object({
  date: Yup.string()
    .required("Date is required")
    .matches(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),

  type: Yup.string()
    .oneOf(["income", "expense"], "Invalid account type")
    .required("Type is required"),

  category: Yup.string()
    .oneOf(
      [
        "Fees",
        "Donation",
        "Utilities",
        "Supplies",
        "Maintenance",
        "Salary",
        "Transport",
        "Other",
      ],
      "Invalid category",
    )
    .default("Other"),

  description: Yup.string().default(""),

  amount: Yup.number()
    .typeError("Amount must be a number")
    .required("Amount is required")
    .min(0, "Amount cannot be negative"),

  mode: Yup.string()
    .oneOf(["cash", "online", "check", "upi", "card"], "Invalid payment mode")
    .default("cash"),

  recordedBy: Yup.string().required("Recorded by is required"),
})
