import * as Yup from "yup"

export const getUserValidationSchema  = (isEdit) =>
  Yup.object({
    username: Yup.string().trim().required("Username is required"),

    fullName: Yup.string()
      .trim()
      .matches(/^[A-Z]/, "First letter must be capital")
      .required("Full name is required"),

    email: Yup.string()
      .trim()
      .email("Invalid email address")
      .required("Email is required"),

    mobile: Yup.string()
      .trim()
      .matches(
        /^\+\d{1,3}(?: \d+)+$/,
        "Mobile number must be '+<country code> <mobile number>' format",
      )
      .required("Mobile number is required"),

    password: isEdit
      ? Yup.string()
          .trim()
          .min(6, "Password must be at least 6 characters")
          .notRequired()
      : Yup.string()
          .trim()
          .required("Password is required")
          .min(6, "Password must be at least 6 characters"),

    role: Yup.string()
      .oneOf(["admin", "clerk", "teacher", "supervisor"], "Invalid role")
      .required("Role is required"),

    gender: Yup.string()
      .oneOf(["Male", "Female", "Other"], "Invalid status")
      .required("Gender is required"),

    status: Yup.string()
      .oneOf(["active", "suspended", "inactive"], "Invalid status")
      .required("Status is required"),

    dob: Yup.string()
      .matches(
        /^\d{4}-\d{2}-\d{2}$/,
        "Date of birth must be in YYYY-MM-DD format",
      )
      .required("DOB is required"),

    qualification: Yup.string().trim().required("qualification is required"),

    specialization: Yup.string().trim().required("specialization is required"),

    address: Yup.string().trim().required("address is required"),
  })
