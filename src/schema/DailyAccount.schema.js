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

  receiptNumber: Yup.string()
    .trim()
    .when("category", {
      is: (category) => category === "Fees",
      then: (schema) => schema.required("Receipt Number is required"),
      otherwise: (schema) => schema.notRequired(),
    }),

  itemName: Yup.string()
    .trim()
    .when("category", {
      is: (category) => category === "Supplies",
      then: (schema) => schema.required("Item Name is required"),
      otherwise: (schema) => schema.notRequired(),
    })
    .default("A4 Paper"),

  assetName: Yup.string()
    .trim()
    .when("category", {
      is: (category) => category === "Maintenance",
      then: (schema) => schema.required("Asset Name is required"),
      otherwise: (schema) => schema.notRequired(),
    })
    .default("School Bus — KA01 AB 1234"),

  slipNumber: Yup.string()
    .trim()
    .when("category", {
      is: (category) => category === "Salary",
      then: (schema) => schema.required("Slip number is required"),
      otherwise: (schema) => schema.notRequired(),
    }),

  amount: Yup.number()
    .typeError("Amount must be a number")
    .required("Amount is required")
    .min(0, "Amount cannot be negative"),

  mode: Yup.string()
    .oneOf(["cash", "online", "check", "upi", "card"], "Invalid payment mode")
    .default("cash"),

  recordedBy: Yup.string().required("Recorded by is required"),
})
