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
    .required("Category is required")
    .test(
      "category-type",
      "Invalid category for selected account type",
      function (category) {
        const { type } = this.parent

        if (category === "Fees" || category === "Donation") {
          return type === "income"
        }

        if (
          [
            "Utilities",
            "Supplies",
            "Maintenance",
            "Salary",
            "Transport",
          ].includes(category)
        ) {
          return type === "expense"
        }

        return true
      },
    ),

  description: Yup.string(),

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
    }),

  assetName: Yup.string()
    .trim()
    .when("category", {
      is: (category) => category === "Maintenance",
      then: (schema) => schema.required("Asset Name is required"),
      otherwise: (schema) => schema.notRequired(),
    }),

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
    .required("Payment mode is required"),
})
