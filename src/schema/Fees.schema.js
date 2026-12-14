import * as Yup from "yup"

export const validationSchema = (subTotal) =>
  Yup.object({
    studentId: Yup.string().required("Student is required"),

    lateFee: Yup.number()
      .typeError("Late fee must be a number")
      .min(0, "Late fee cannot be negative")
      .required("Late fee is required"),

    discount: Yup.number()
      .typeError("Discount must be a number")
      .min(0, "Discount cannot be negative")
      .test(
        "discount-limit",
        "Discount cannot exceed the amount due",
        function (value) {
          const lateFee = Number(this.parent.lateFee || 0)
          const discount = Number(value || 0)

          return discount <= subTotal + lateFee
        },
      )
      .required("Discount is required"),

    mode: Yup.string().required("Payment mode is required"),

    remarks: Yup.string()
      .trim()
      .max(500, "Remarks cannot exceed 500 characters"),
  })
