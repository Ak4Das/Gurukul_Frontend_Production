import * as Yup from "yup"

export const inventoryValidationSchema = Yup.object({
  name: Yup.string().trim().required("Item name is required"),

  category: Yup.string()
    .oneOf(
      ["Stationery", "Office", "Housekeeping", "Sports", "Lab", "Other"],
      "Invalid category",
    )
    .required("Category is required"),

  unit: Yup.string()
    .oneOf(
      ["pieces", "pack", "box", "kg", "litre", "ream", "set"],
      "Invalid unit type",
    )
    .required("Unit type is required"),

  openingStock: Yup.number()
    .typeError("Opening stock must be a number")
    .min(0, "Opening stock cannot be negative")
    .required("Opening stock is required"),

  reorderLevel: Yup.number()
    .typeError("Reorder level must be a number")
    .min(0, "Reorder level cannot be negative")
    .required("Reorder level is required"),
})

export const stockMovementValidationSchema = Yup.object({
  type: Yup.string()
    .oneOf(["in", "issue", "adjust"], "Invalid movement type")
    .required("Movement type is required"),

  quantity: Yup.number()
    .typeError("Quantity must be a number")
    .required("Quantity is required")
    .integer("Quantity must be a whole number")
    .min(1, "Quantity must be greater than 0"),

  note: Yup.string().trim().max(250, "Note cannot exceed 250 characters"),

  issuedTo: Yup.string()
    .trim()
    .max(100, "Issued To cannot exceed 100 characters")
    .when("type", {
      is: "issue",
      then: (schema) =>
        schema.required("Issued To is required when issuing stock"),
      otherwise: (schema) => schema.notRequired(),
    }),
})
