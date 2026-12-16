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
        "Donation",
        "Utilities",
        "Supplies",
        "Transport",
      ],
      "Invalid category",
    )
    .required("Category is required")
    .test(
      "category-type",
      "Invalid category for selected account type",
      function (category) {
        const { type } = this.parent

        if (category === "Donation") {
          return type === "income"
        }

        if (
          [
            "Utilities",
            "Supplies",
            "Transport",
          ].includes(category)
        ) {
          return type === "expense"
        }

        return true
      },
    ),

  description: Yup.string(),

  itemName: Yup.string()
    .trim()
    .when("category", {
      is: (category) => category === "Supplies",
      then: (schema) => schema.required("Item Name is required"),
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
