import { useState } from "react"
import {
  MapPin,
  Phone,
  Mail,
  Globe,
  Clock,
  Send,
  CheckCircle2,
} from "lucide-react"
import { useApp } from "../../context/AppContext"
import { Field } from "../../components/ui"
import styles from "../../style/Contact.module.css"

export default function Contact() {
  const { settings, notify } = useApp()
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  })
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)

  const submit = async (e) => {
    e.preventDefault()

    if (sending) return

    setSending(true)

    try {
      const response = await fetch("https://formspree.io/f/mjygvbnd", {
        method: "POST",
        headers: {
          "Content-Type": "application/json", // Sending data is JSON
          Accept: "application/json", // Response data must be JSON
        },
        body: JSON.stringify(form),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data?.errors?.[0]?.message ||
            "Failed to send message. Please try again.",
        )
      }

      setSent(true)

      notify("Message sent! Our office will get back to you soon.")
    } catch (error) {
      console.error("Formspree submission error:", error)

      notify(error.message || "Unable to send your message. Please try again.")
    } finally {
      setSending(false)
    }
  }

  const info = [
    {
      icon: MapPin,
      label: "Address",
      value: settings.address || "123 Education Street, Knowledge City",
    },
    {
      icon: Phone,
      label: "Phone",
      value: settings.phone || "+91 98765 43210",
    },
    {
      icon: Mail,
      label: "Email",
      value: settings.email || "info@gurukul.edu",
    },
    {
      icon: Globe,
      label: "Website",
      value: settings.website || "www.gurukul.edu",
    },
    {
      icon: Clock,
      label: "Office Hours",
      value: "Mon – Sat, 8:00 AM – 4:00 PM",
    },
  ]

  return (
    <div className={styles.page}>
      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.heroGlow}></div>

        <div className={styles.heroContent}>
          <span className={styles.eyebrow}>
            <span className={styles.eyebrowDot}></span>
            We are here to help
          </span>

          <h1 className={styles.heroTitle}>
            Let's Start a<span> Conversation</span>
          </h1>

          <p className={styles.heroText}>
            Have questions about admissions, fees, academics or anything else?
            Reach out to us and our school office will be happy to assist you.
          </p>
        </div>
      </section>

      {/* Contact Content */}
      <section className={styles.section}>
        <div className={styles.contactGrid}>
          {/* Contact Information */}
          <div className={styles.infoCard}>
            <div className={styles.infoHeader}>
              <span className={styles.sectionLabel}>CONTACT INFORMATION</span>

              <h2>Get in Touch</h2>

              <p>
                Whether you are a parent, student or prospective family, our
                team is ready to help.
              </p>
            </div>

            <div className={styles.infoList}>
              {info.map((item) => {
                const Icon = item.icon

                return (
                  <div className={styles.infoItem} key={item.label}>
                    <div className={styles.iconBox}>
                      <Icon size={19} strokeWidth={1.8} />
                    </div>

                    <div className={styles.infoContent}>
                      <span>{item.label}</span>
                      <strong>{item.value}</strong>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Form */}
          <div className={styles.formCard}>
            {!sent ? (
              <>
                <div className={styles.formHeader}>
                  <div>
                    <span className={styles.sectionLabel}>SEND AN ENQUIRY</span>

                    <h2>Send a Message</h2>
                  </div>

                </div>

                <p className={styles.formDescription}>
                  Fill in the details below and we'll get back to you as soon as
                  possible.
                </p>

                <form onSubmit={submit} className={styles.form}>
                  <div className={styles.formGrid}>
                    <Field label="Your Name" required>
                      <input
                        className={styles.input}
                        type="text"
                        name="name"
                        required
                        value={form.name}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            name: e.target.value,
                          })
                        }
                        placeholder="Enter your name"
                      />
                    </Field>

                    <Field label="Email Address" required>
                      <input
                        className={styles.input}
                        type="email"
                        name="email"
                        required
                        value={form.email}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            email: e.target.value,
                          })
                        }
                        placeholder="you@example.com"
                      />
                    </Field>
                  </div>

                  <Field label="Subject">
                    <input
                      className={styles.input}
                      type="text"
                      name="subject"
                      value={form.subject}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          subject: e.target.value,
                        })
                      }
                      placeholder="e.g. Admission enquiry for Class 1"
                    />
                  </Field>

                  <Field label="Message" required>
                    <textarea
                      className={`${styles.input} ${styles.textarea}`}
                      name="message"
                      required
                      rows={6}
                      value={form.message}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          message: e.target.value,
                        })
                      }
                      placeholder="How can we help you?"
                    />
                  </Field>

                  <button
                    type="submit"
                    className={styles.submitButton}
                    disabled={sending}
                  >
                    {sending ? (
                      <>
                        <span className={styles.spinner}></span>
                        Sending...
                      </>
                    ) : (
                      <>
                        Send Message
                        <Send size={16} />
                      </>
                    )}
                  </button>

                  <p className={styles.formNote}>
                    Your information is only used to respond to your enquiry.
                  </p>
                </form>
              </>
            ) : (
              <div className={styles.success}>
                <div className={styles.successIcon}>
                  <CheckCircle2 size={42} />
                </div>

                <span className={styles.sectionLabel}>MESSAGE RECEIVED</span>

                <h2>Thank you, {form.name || "friend"}!</h2>

                <p>
                  Your message has been successfully received. Our school office
                  will reply to <strong>{form.email || "your email"}</strong>{" "}
                  shortly.
                </p>

                <button
                  type="button"
                  className={styles.newMessageButton}
                  onClick={() => {
                    setForm({
                      name: "",
                      email: "",
                      subject: "",
                      message: "",
                    })

                    setSent(false)
                  }}
                >
                  Send Another Message
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
