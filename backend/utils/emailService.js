import nodemailer from "nodemailer"

// Configure your email service here
// Update these with your email credentials
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER || "evinbabu.official@gmail.com",
    pass: process.env.EMAIL_PASSWORD || "mddumejrdoukogbp",
  },
})

// Verify transporter on startup
transporter.verify((error, success) => {
  if (error) {
    console.log("⚠️  Email service verification failed:", error.message)
    console.log("Email credentials - User:", process.env.EMAIL_USER)
    console.log("Email credentials - Pass:", process.env.EMAIL_PASSWORD ? "***" : "NOT SET")
  } else {
    console.log("✅ Email transporter ready:", process.env.EMAIL_USER)
  }
})

export const sendCredentialEmail = async (email, name, role, password, dashboardLink, phoneNumber = "") => {
  try {
    const subject = `Welcome to HMS - ${role.charAt(0).toUpperCase() + role.slice(1)} Account`

    // Use provided password
    const displayPassword = password

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f5f5f5;">
        <div style="background-color: white; padding: 30px; border-radius: 8px; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #0066cc; margin-bottom: 20px;">Welcome to Hospital Management System (HMS)</h2>
          
          <p>Dear <strong>${name}</strong>,</p>
          
          <p>Your ${role} account has been successfully created. Here are your login credentials:</p>
          
          <div style="background-color: #f0f0f0; padding: 15px; border-left: 4px solid #0066cc; margin: 20px 0;">
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Password:</strong> <code style="font-size: 16px; font-weight: bold;">${displayPassword}</code></p>
            <p><strong>Role:</strong> ${role.charAt(0).toUpperCase() + role.slice(1)}</p>
          </div>
          
          <p>Please log in using the credentials above and change your password immediately for security purposes.</p>
          
          <p>
            <a href="${dashboardLink}" style="display: inline-block; background-color: #0066cc; color: white; padding: 12px 30px; border-radius: 5px; text-decoration: none; margin: 20px 0;">
              Access Dashboard
            </a>
          </p>
          
          <p style="color: #666; font-size: 12px; margin-top: 30px;">
            If you have any questions or need assistance, please contact the administration.
          </p>
          
          <hr style="border: none; border-top: 1px solid #ddd; margin-top: 30px;">
          
          <p style="color: #999; font-size: 12px;">
            This is an automated email. Please do not reply directly to this email.
          </p>
        </div>
      </div>
    `

    const mailOptions = {
      from: process.env.EMAIL_USER || "your-email@gmail.com",
      to: email,
      subject: subject,
      html: htmlContent,
    }

    console.log("\n========================================")
    console.log("📧 EMAIL CREDENTIALS FOR:", role.toUpperCase())
    console.log("========================================")
    console.log("To:", email)
    console.log("Subject:", subject)
    console.log("Email:", email)
    console.log("Password:", displayPassword)
    console.log("Dashboard Link:", dashboardLink)
    console.log("========================================\n")

    // Try to send email if configured
    if (process.env.EMAIL_USER && !process.env.EMAIL_USER.includes("your-email")) {
      try {
        console.log("Attempting to send email to:", email)
        const info = await transporter.sendMail(mailOptions)
        console.log("✅ Email sent successfully:", info.response)
        return true
      } catch (emailError) {
        console.warn("⚠️  Email sending failed, but credentials are displayed above")
        return true
      }
    } else {
      console.log("✅ Email service not configured - credentials displayed in console above")
      return true
    }
  } catch (error) {
    console.error("❌ Error in credential generation:", error.message)
    return true
  }
}

export const sendAppointmentConfirmationEmail = async (
  email,
  patientName,
  bookingNumber,
  timeSlot,
  appointmentDate,
  reason
) => {
  try {
    const date = new Date(appointmentDate)
    const formattedDate = date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    })

    const subject = `Appointment Confirmation - Booking #${bookingNumber}`

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f5f5f5;">
        <div style="background-color: white; padding: 30px; border-radius: 8px; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #0066cc; margin-bottom: 20px;">Appointment Confirmation</h2>
          
          <p>Dear <strong>${patientName}</strong>,</p>
          
          <p>Your appointment has been successfully booked. Here are the details:</p>
          
          <div style="background-color: #f0f0f0; padding: 20px; border-left: 4px solid #0066cc; margin: 20px 0; border-radius: 4px;">
            <p style="margin: 10px 0;"><strong>Booking Number:</strong> <span style="font-size: 18px; font-weight: bold; color: #0066cc;">${bookingNumber}</span></p>
            <p style="margin: 10px 0;"><strong>Date:</strong> ${formattedDate}</p>
            <p style="margin: 10px 0;"><strong>Time:</strong> ${timeSlot}</p>
            ${reason ? `<p style="margin: 10px 0;"><strong>Reason:</strong> ${reason}</p>` : ""}
          </div>
          
          <div style="background-color: #fffacd; padding: 15px; border-left: 4px solid #ffa500; margin: 20px 0; border-radius: 4px;">
            <p style="margin: 0;"><strong>⏰ Important:</strong> Please arrive 10 minutes before your appointment time.</p>
          </div>
          
          <p>If you need to cancel or reschedule, please contact us at least 24 hours before your appointment.</p>
          
          <p>Thank you for choosing our hospital. We look forward to seeing you!</p>
          
          <p style="color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #ddd; padding-top: 20px;">
            This is an automated email. Please do not reply to this message. Contact our support team if you have any questions.
          </p>
        </div>
      </div>
    `

    const mailOptions = {
      from: process.env.EMAIL_USER || "evinbabu.official@gmail.com",
      to: email,
      subject: subject,
      html: htmlContent,
    }

    await transporter.sendMail(mailOptions)
    console.log(`✅ Appointment confirmation email sent to ${email}`)
    return true
  } catch (error) {
    console.error("❌ Error sending appointment confirmation email:")
    console.error("Error Message:", error.message)
    console.error("Error Code:", error.code)
    console.error("Stack:", error.stack)
    return false
  }
}

export const sendPaymentConfirmationEmail = async (
  email,
  patientName,
  invoiceNumber,
  amount,
  appointmentDate,
  timeSlot,
  bookingNumber,
  tokenNumber = null
) => {
  try {
    const date = new Date(appointmentDate)
    const formattedDate = date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    })

    const subject = `Payment Confirmation - Invoice #${invoiceNumber}`

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f5f5f5;">
        <div style="background-color: white; padding: 30px; border-radius: 8px; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #27ae60; margin-bottom: 20px;">Payment Received</h2>
          
          <p>Dear <strong>${patientName}</strong>,</p>
          
          <p>Your payment has been successfully processed. Here is your invoice details:</p>
          
          <div style="background-color: #f0f0f0; padding: 20px; border-left: 4px solid #27ae60; margin: 20px 0; border-radius: 4px;">
            <p style="margin: 10px 0;"><strong>Invoice Number:</strong> ${invoiceNumber}</p>
            ${bookingNumber ? `<p style="margin: 10px 0;"><strong>Booking Number:</strong> ${bookingNumber}</p>` : ""}
            <p style="margin: 10px 0;"><strong>Amount Paid:</strong> <span style="font-size: 18px; font-weight: bold; color: #27ae60;">₹${amount}</span></p>
            <p style="margin: 10px 0;"><strong>Payment Date:</strong> ${new Date().toLocaleDateString()}</p>
            ${tokenNumber ? `<p style="margin: 10px 0;"><strong>Token Number:</strong> <span style="font-size: 20px; font-weight: bold; color: #0066cc;">${tokenNumber}</span></p>` : ""}
          </div>
          
          ${appointmentDate && timeSlot ? `
          <div style="background-color: #fffacd; padding: 15px; border-left: 4px solid #ffa500; margin: 20px 0; border-radius: 4px;">
            <p style="margin: 0;"><strong>Appointment Details:</strong></p>
            <p style="margin: 5px 0;">Date: ${formattedDate}</p>
            <p style="margin: 5px 0;">Time: ${timeSlot}</p>
            ${tokenNumber ? `<p style="margin: 5px 0;"><strong>Token:</strong> ${tokenNumber}</p>` : ""}
          </div>
          ` : ""}
          
          <div style="background-color: #e8f5e9; padding: 15px; border-radius: 4px; margin: 20px 0;">
            <p style="margin: 0;"><strong>✓ Payment Status:</strong> Completed</p>
            <p style="margin: 5px 0; color: #27ae60;">Your appointment is confirmed and you are all set!</p>
          </div>
          
          <p>You can view your invoice and appointment details in your dashboard at any time.</p>
          
          <p>Thank you for your payment. If you have any questions, please contact our support team.</p>
          
          <p style="color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #ddd; padding-top: 20px;">
            This is an automated email. Please do not reply to this message. Contact our support team if you have any questions.
          </p>
        </div>
      </div>
    `

    const mailOptions = {
      from: process.env.EMAIL_USER || "evinbabu.official@gmail.com",
      to: email,
      subject: subject,
      html: htmlContent,
    }

    await transporter.sendMail(mailOptions)
    console.log(`✅ Payment confirmation email sent to ${email}`)
    return true
  } catch (error) {
    console.error("❌ Error sending payment confirmation email:")
    console.error("Error Message:", error.message)
    console.error("Error Code:", error.code)
    console.error("Stack:", error.stack)
    return false
  }
}

export default transporter

