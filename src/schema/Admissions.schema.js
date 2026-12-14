import * as Yup from "yup"

export const admissionSchema = Yup.object({
  firstName: Yup.string()
    .trim()
    .matches(/^[A-Z]/, "First letter must be capital")
    .required("First name is required")
    .min(2, "First name must be at least 2 characters")
    .max(50, "First name cannot exceed 50 characters"),

  lastName: Yup.string()
    .trim()
    .matches(/^[A-Z]/, "First letter must be capital")
    .min(2, "Last name must be at least 2 characters")
    .max(50, "Last name cannot exceed 50 characters"),

  gender: Yup.string()
    .oneOf(["Male", "Female", "Other"], "Invalid gender")
    .required("Gender is required"),

  dob: Yup.string()
    .required("Date of birth is required")
    .matches(
      /^\d{4}-\d{2}-\d{2}$/,
      "Date of birth must be in YYYY-MM-DD format",
    )
    .test("not-future", "Date of birth cannot be in the future", (value) => {
      if (!value) return true
      return value <= new Date().toISOString().slice(0, 10)
    }),

  nationality: Yup.string()
    .trim()
    .matches(/^[A-Z]/, "First letter must be capital")
    .required("Nationality is required"),

  curriculum: Yup.string()
    .oneOf(["CBSE"], "Invalid curriculum")
    .required("Curriculum is required"),

  classAppliedFor: Yup.string()
    .trim()
    .required("Class applied for is required"),

  academicYear: Yup.string()
    .trim()
    .required("Academic year is required")
    .matches(/^\d{4}-\d{4}$/, "Academic year must be like 2026-2027")
    .test(
      "valid-academic-year",
      "Second year must be exactly one year after first year",
      (value) => {
        if (!value) return true

        const [start, end] = value.split("-").map(Number)

        return end === start + 1
      },
    ),

  address: Yup.string().trim().required("Address is required"),

  allergies: Yup.string().trim(),

  medicalNotes: Yup.string().trim(),

  parentName: Yup.string()
    .trim()
    .matches(/^[A-Z]/, "First letter must be capital")
    .min(2, "Parent name must be at least 2 characters")
    .max(100, "Parent name cannot exceed 100 characters")
    .required("Guardian name is required"),

  parentRelation: Yup.string()
    .oneOf(["Father", "Mother", "Guardian"], "Invalid parent relation")
    .required("Guardian relation is required"),

  parentMobile: Yup.string()
    .trim()
    .matches(
      /^\+\d{1,3}(?: \d+)+$/,
      "Mobile number must be '+<country code> <mobile number>' format",
    )
    .required("Guardian mobile number is required"),

  parentEmail: Yup.string().trim().email("Invalid email address"),

  parentOccupation: Yup.string()
    .trim()
    .matches(/^[A-Z]/, "First letter must be capital")
    .required("Guardian Occupation is required"),
})
