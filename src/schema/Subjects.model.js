import * as Yup from "yup"

export const subjectValidationSchema = Yup.object({
  name: Yup.string().trim().required("Subject name is required"),

  code: Yup.string().trim().required("Subject code is required"),

  category: Yup.string()
    .oneOf(
      ["Core", "Elective", "Vocational", "Extracurricular", "General"],
      "Invalid subject category",
    )
    .required("Category is required"),

  maxMarks: Yup.number()
    .typeError("Max marks must be a number")
    .required("Max marks is required")
    .integer("Max marks must be a whole number")
    .min(1, "Max marks must be at least 1"),

  passingMarks: Yup.number()
    .typeError("Passing marks must be a number")
    .required("Passing marks is required")
    .integer("Passing marks must be a whole number")
    .min(0, "Passing marks cannot be negative")
    .test(
      "passing-less-than-max",
      "Passing marks cannot be greater than max marks",
      function (value) {
        const { maxMarks } = this.parent

        if (value == null || maxMarks == null) return true

        return value <= maxMarks
      },
    ),

  classIds: Yup.array()
    .of(Yup.string())
    .min(1, "At least one class is required")
    .required("At least one class is required"),
})