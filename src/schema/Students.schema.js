import * as Yup from "yup"

export const studentSchema = Yup.object({
  firstName: Yup.string()
    .trim()
    .required("First name is required")
    .min(2, "First name must be at least 2 characters")
    .max(50, "First name must be at most 50 characters"),

  lastName: Yup.string()
    .trim()
    .min(2, "Last name must be at least 2 characters")
    .max(50, "Last name must be at most 50 characters"),

  gender: Yup.string()
    .oneOf(["male", "female", "other"], "Invalid gender")
    .default("male"),

  dob: Yup.string()
    .required("Date of birth is required")
    .matches(
      /^\d{4}-\d{2}-\d{2}$/,
      "Date of birth must be in YYYY-MM-DD format",
    ),

  nationality: Yup.string().trim().default("Indian"),

  languages: Yup.string().trim().required("Language is required"),

  address: Yup.string()
    .trim()
    .required("Address is required")
    .max(300, "Address must be at most 300 characters"),

  classId: Yup.string().required("Class is required"),

  curriculum: Yup.string()
    .oneOf(["IB PYP", "CBSE", "ICSE", "State Board"], "Invalid curriculum")
    .default("IB PYP"),

  academicYear: Yup.string().default("2026-2027"),

  admissionDate: Yup.string()
    .matches(
      /^\d{4}-\d{2}-\d{2}$/,
      "Admission date must be in YYYY-MM-DD format",
    )
    .default(new Date().toISOString().slice(0, 10)),

  status: Yup.string()
    .oneOf(
      ["active", "inactive", "transferred", "passed-out", "suspended"],
      "Invalid status",
    )
    .default("active"),

  transportRequired: Yup.string()
    .oneOf(["yes", "no"], "Invalid transport option")
    .default("no"),

  transportRoute: Yup.string()
    .trim()
    .when("transportRequired", {
      is: "yes",
      then: (schema) => schema.required("Transport route is required"),
      otherwise: (schema) => schema.notRequired(),
    }),

  allergies: Yup.string().trim().max(100, "Allergies information is too long"),

  medicalNotes: Yup.string().trim().max(500, "Medical notes are too long"),

  parentName: Yup.string().trim(),

  parentRelation: Yup.string().when("parentName", {
    is: (value) => value?.trim(),
    then: (schema) =>
      schema
        .required("Parent relation is required")
        .oneOf(
          ["Father", "Mother", "Guardian", "Other"],
          "Invalid parent relation",
        ),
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
            /^\+91 \d{5} \d{5}$/,
            "Mobile number must be in format +91 92000 00002",
          ),
      otherwise: (schema) => schema.notRequired(),
    }),

  parentEmail: Yup.string()
    .trim()
    .when("parentName", {
      is: (value) => value?.trim(),
      then: (schema) =>
        schema
          .required("Parent email is required")
          .email("Enter a valid email address"),
      otherwise: (schema) => schema.notRequired(),
    }),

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
