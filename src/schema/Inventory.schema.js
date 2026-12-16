import * as Yup from "yup"

export const inventoryValidationSchema = Yup.object({
  name: Yup.string()
    .trim()
    .required("Item name is required"),

  category: Yup.string()
    .oneOf(
      [
        "Stationery",
        "Office",
        "Housekeeping",
        "Sports",
        "Lab",
        "Other",
      ],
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