import * as Yup from "yup"

export const feeStructureValidationSchema = Yup.object({
  name: Yup.string().trim().required("Fee structure name is required"),

  category: Yup.string()
    .oneOf(
      ["tuition", "transport", "exam", "admission", "lab", "activity", "other"],
      "Invalid fee category",
    )
    .required("Fee category is required"),

  frequency: Yup.string()
    .oneOf(
      ["one time", "monthly", "quarterly", "annually"],
      "Invalid frequency",
    )
    .default("monthly"),

  classIds: Yup.array()
    .of(
      Yup.object({
        classId: Yup.string().required("Class ID is required"),
        amount: Yup.number()
          .typeError("Amount must be a number")
          .integer("Amount must be a whole number")
          .min(0, "Amount cannot be negative")
          .required("Amount is required"),
      }),
    ) // Validate each element in array according to specified yup schema
    .min(1, "At least one class is required")
    .test("unique-classIds", "Each class can only be added once", (items) => {
      if (!items) return true

      const ids = items.map((item) => item.classId)

      return new Set(ids).size === ids.length
    })
    .required("Class IDs are required"), // checks value of field is array or not

  status: Yup.string()
    .oneOf(["active", "inactive"], "Invalid status")
    .default("active"),
})
