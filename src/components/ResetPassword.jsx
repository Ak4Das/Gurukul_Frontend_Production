import { useState } from "react"
import styles from "../style/ResetPassword.module.css"
import { X } from "lucide-react"
import { api, errMsg } from "../api"
import { useApp } from "../context/AppContext"

export const ResetPassword = ({ staff, onClose }) => {
  const { notify, user } = useApp()
  const [formData, setFormData] = useState({
    oldPassword: "",
    newPassword: "",
  })

  const [loading, setLoading] = useState(false)

  const { oldPassword, newPassword } = formData

  // Validation Rules
  const isOldPasswordFilled = oldPassword.trim().length > 0
  const isNewPasswordMinLength = newPassword.length >= 6
  const arePasswordsDifferent = oldPassword !== newPassword

  // Save button is disabled unless ALL validation criteria pass
  const isFormValid =
    isOldPasswordFilled && isNewPasswordMinLength && arePasswordsDifferent

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!isFormValid) {
      return
    }

    setLoading(true)

    try {
      await api.post(`/users/${staff._id}/reset-password`, {
        oldPassword,
        newPassword,
      })

      setLoading(false)

      notify("Password updated successfully!")

      // Clear input fields on success
      setFormData({ oldPassword: "", newPassword: "" })
    } catch (err) {
      setLoading(false)
      notify(errMsg(err), "error")
    }
  }

  if (staff._id !== user._id) {
    return (
      <div
        className={styles.modelOverlay}
        onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      >
        <div className={styles.card}>
          <p>{`You are not authorized to change password of ${staff.username}`}</p>
          <button className={styles.okBtn} onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    )
  }

  return (
    <div
      className={styles.modelOverlay}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className={styles.card}>
        <div className={styles.titleContainer}>
          <h2 className={styles.title}>Reset Password</h2>
          <span onClick={onClose}>
            <X size={20} />
          </span>
        </div>
        <p className={styles.subtitle}>
          Enter your details below to update your password.
        </p>

        <form onSubmit={handleSubmit}>
          {/* Old Password */}
          <div className={styles.formGroup}>
            <label htmlFor="oldPassword" className={styles.label}>
              Old Password
            </label>
            <input
              type="password"
              id="oldPassword"
              name="oldPassword"
              value={oldPassword}
              onChange={handleChange}
              className={styles.input}
              placeholder="Enter old password"
              required
            />
          </div>

          {/* New Password */}
          <div className={styles.formGroup}>
            <label htmlFor="newPassword" className={styles.label}>
              New Password
            </label>
            <input
              type="password"
              id="newPassword"
              name="newPassword"
              value={newPassword}
              onChange={handleChange}
              className={`${styles.input} ${
                newPassword &&
                (!isNewPasswordMinLength || !arePasswordsDifferent)
                  ? styles.inputError
                  : ""
              }`}
              placeholder="Enter new password (min. 6 characters)"
              required
            />

            {/* Validation Help Texts */}
            {newPassword && !isNewPasswordMinLength && (
              <span className={styles.fieldError}>
                New password must be at least 6 characters long.
              </span>
            )}

            {newPassword && isOldPasswordFilled && !arePasswordsDifferent && (
              <span className={styles.fieldError}>
                New password must be different from the old password.
              </span>
            )}
          </div>

          {/* Save Button */}
          <button
            type="submit"
            className={styles.submitBtn}
            disabled={!isFormValid || loading}
          >
            {loading ? "Saving..." : "Save Password"}
          </button>
        </form>
      </div>
    </div>
  )
}
