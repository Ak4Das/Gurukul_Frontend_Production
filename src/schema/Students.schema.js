import * as Yup from "yup"

export const studentSchema = Yup.object({
  firstName: Yup.string()
    .trim()
    .matches(/^[A-Z]/, "First letter must be capital")
    .required("First name is required")
    .min(2, "First name must be at least 2 characters")
    .max(50, "First name must be at most 50 characters"),

  lastName: Yup.string()
    .trim()
    .matches(/^[A-Z]/, "First letter must be capital")
    .min(2, "Last name must be at least 2 characters")
    .max(50, "Last name must be at most 50 characters"),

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

  languages: Yup.string()
    .trim()
    .matches(/^[A-Z]/, "First letter must be capital")
    .required("Language is required"),

  address: Yup.string()
    .trim()
    .required("Address is required")
    .max(300, "Address must be at most 300 characters"),

  classId: Yup.string().required("Class is required"),

  curriculum: Yup.string()
    .oneOf(["CBSE"], "Invalid curriculum")
    .required("Curriculum is required"),

  academicYear: Yup.string()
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

  admissionDate: Yup.string()
    .required("Admission date is required")
    .matches(
      /^\d{4}-\d{2}-\d{2}$/,
      "Admission date must be in YYYY-MM-DD format",
    )
    .test("not-future", "Admission date cannot be in the future", (value) => {
      if (!value) return true
      return value <= new Date().toISOString().slice(0, 10)
    }),

  status: Yup.string()
    .oneOf(
      ["active", "inactive", "transferred", "passed-out", "suspended"],
      "Invalid status",
    )
    .required("Status is required"),

  transportRequired: Yup.string()
    .oneOf(["yes", "no"], "Invalid transport option")
    .required("Select whether you need transport or not"),

  transportRoute: Yup.string()
    .trim()
    .when("transportRequired", {
      is: "yes",
      then: (schema) => schema.required("Transport route is required"),
      otherwise: (schema) => schema.notRequired(),
    }),

  allergies: Yup.string().trim().max(100, "Allergies information is too long"),

  medicalNotes: Yup.string().trim().max(500, "Medical notes are too long"),

  parentName: Yup.string()
    .trim()
    .matches(/^[A-Z]/, "First letter must be capital"),

  parentRelation: Yup.string().when("parentName", {
    is: (value) => value?.trim(),
    then: (schema) =>
      schema
        .required("Parent relation is required")
        .oneOf(["Father", "Mother", "Guardian"], "Invalid parent relation"),
    otherwise: (schema) => schema.notRequired(),
  }),

  parentMobile: Yup.string()
    .trim()
    .when("parentName", {
      is: (value) => value?.trim(),
      then: (schema) =>
        schema
          .required("Parent mobile number is required")
          .matches(
            /^\+\d{1,3}(?: \d+)+$/,
            "Mobile number must be '+<country code> <mobile number>' format",
          ),
      otherwise: (schema) => schema.notRequired(),
    }),

  parentEmail: Yup.string().trim().email("Please enter a valid email"),

  parentOccupation: Yup.string()
    .trim()
    .when("parentName", {
      is: (value) => value?.trim(),
      then: (schema) => schema.required("Parent occupation is required"),
      otherwise: (schema) => schema.notRequired(),
    }),

  loginPassword: Yup.string().min(
    6,
    "Login password must be at least 6 characters",
  ),

  parentPassword: Yup.string().min(6, "Password must be at least 6 characters"),
})
