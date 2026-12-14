import * as Yup from "yup"

export const parentValidationSchema = Yup.object({
  name: Yup.string()
    .trim()
    .matches(/^[A-Z]/, "First letter must be capital")
    .required("Parent name is required"),

  relation: Yup.string()
    .oneOf(["Father", "Mother", "Guardian"], "Invalid relation")
    .required("Relation is required"),

  mobile: Yup.string()
    .trim()
    .required("Mobile number is required")
    .matches(
      /^\+\d{1,3}(?: \d+)+$/,
      "Mobile number must be '<country code> <half mobile number> <second half mobile number>' format",
    ),

  email: Yup.string()
    .trim()
    .test(
      "valid-email",
      "Please enter a valid email address",
      (value) => !value || Yup.string().email().isValidSync(value),
    ),

  occupation: Yup.string().trim().required("Parent occupation is required"),

  address: Yup.string().trim().required("Parent address is required"),

  status: Yup.string()
    .oneOf(["active", "inactive"], "Invalid status")
    .required("Status is required"),
})
