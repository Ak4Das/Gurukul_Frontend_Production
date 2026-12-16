import * as Yup from "yup"

export const assetValidationSchema = Yup.object({
  name: Yup.string()
    .trim()
    .required("Asset name is required")
    .max(100, "Asset name must not exceed 100 characters"),

  category: Yup.string()
    .oneOf(
      [
        "Electronics",
        "Lab Equipment",
        "Furniture",
        "Vehicle",
        "Appliances",
        "Sports",
        "Other",
      ],
      "Invalid asset category",
    )
    .required("Category is required"),

  location: Yup.string()
    .trim()
    .max(100, "Location must not exceed 100 characters")
    .required("Location is required"),

  purchaseDate: Yup.string()
    .matches(
      /^\d{4}-\d{2}-\d{2}$/,
      "Purchase date must be in YYYY-MM-DD format",
    )
    .required("Purchase date is required"),

  cost: Yup.number()
    .typeError("Cost must be a valid number")
    .min(0, "Cost cannot be negative")
    .required("Cost is required"),

  status: Yup.string()
    .oneOf(
      ["in-use", "in-repair", "decommissioned", "available"],
      "Invalid asset status",
    )
    .required("Status is required"),
})
