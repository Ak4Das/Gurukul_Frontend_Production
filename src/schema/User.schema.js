import * as Yup from "yup"

export const userValidationSchema = Yup.object({
  username: Yup.string().trim().required("Username is required"),

  fullName: Yup.string().trim().required("Full name is required"),

  email: Yup.string()
    .trim()
    .email("Invalid email address")
    .required("Email is required"),

  mobile: Yup.string().trim().required("Mobile number is required"),

  password: Yup.string(),

  role: Yup.string()
    .oneOf(["admin", "clerk", "teacher", "supervisor"], "Invalid role")
    .required("Role is required"),

  gender: Yup.string()
    .oneOf(["Male", "Female", "Other"], "Invalid status")
    .default("Male"),

  status: Yup.string()
    .oneOf(["active", "suspended", "inactive"], "Invalid status")
    .default("active"),

  dob: Yup.string()
    .matches(
      /^\d{4}-\d{2}-\d{2}$/,
      "Date of birth must be in YYYY-MM-DD format",
    )
    .required("DOB is required"),

  qualification: Yup.string().required("qualification is required"),

  specialization: Yup.string().required("specialization is required"),

  address: Yup.string().required("address is required"),

  joined: Yup.string().required("Join date is required"),
})
