import * as Yup from "yup"

export const admissionSchema = Yup.object({
  firstName: Yup.string()
    .trim()
    .required("First name is required")
    .min(2, "First name must be at least 2 characters")
    .max(50, "First name cannot exceed 50 characters"),

  lastName: Yup.string()
    .trim()
    .min(2, "Last name must be at least 2 characters")
    .max(50, "Last name cannot exceed 50 characters"),

  gender: Yup.string()
    .oneOf(["Male", "Female", "Other"], "Invalid gender")
    .required("Gender is required"),

  dob: Yup.date()
    .typeError("Date of birth must be a valid date")
    .max(new Date(), "Date of birth cannot be in the future")
    .required("Dob is required"),

  nationality: Yup.string().trim().default("Indian"),

  curriculum: Yup.string()
    .oneOf(["CBSE"], "Invalid curriculum")
    .default("CBSE"),

  classAppliedFor: Yup.string()
    .trim()
    .required("Class applied for is required"),

  academicYear: Yup.string()
    .required("Academic year is required")
    .matches(/^\d{4}-\d{4}$/, "Academic year must be like 2024-2025"),

  address: Yup.string().trim().required("Address is required"),

  parentName: Yup.string()
    .trim()
    .min(2, "Parent name must be at least 2 characters")
    .max(100, "Parent name cannot exceed 100 characters"),

  parentRelation: Yup.string().oneOf(
    ["Father", "Mother", "Guardian"],
    "Invalid parent relation",
  ),

  parentMobile: Yup.string().matches(
    /^\+91\s\d{5}\s\d{5}$/,
    "Mobile number must be like +91 93000 00001",
  ),

  parentEmail: Yup.string().trim().email("Invalid email address"),

  parentOccupation: Yup.string().trim(),
})
