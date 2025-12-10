const nodemailer = require("nodemailer");
require("dotenv").config();

// Import email templates
const welcomeTemplate = require("./emailTemplates/welcomeTemplate");
const resetPasswordTemplate = require("./emailTemplates/resetPasswordTemplate");
const contactUsTemplate = require("./emailTemplates/contactUsTemplate");
const purchaseTemplate = require("./emailTemplates/purchaseTemplate");

/**
 * Email service to send emails using different templates
 */
class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: "smtp.hostinger.com",
      port: 587,
      secure: false,
      auth: {
        user: process.env.USER_EMAIL || process.env.user_email,
        pass: process.env.PASS_EMAIL || process.env.pass_email,
      },
      pool: true,
      maxConnections: 1,
      maxMessages: 3,
    });

    this.templates = {
      welcome: welcomeTemplate,
      resetPassword: resetPasswordTemplate,
      contactUs: contactUsTemplate,
      purchase: purchaseTemplate,
    };

    this.fromEmail =
      process.env.USER_EMAIL ||
      process.env.user_email ||
      "noreply@undiscoveredrecruits.com";
  }

  /**
   * Send an email using a template
   * @param {string} to - Recipient email address
   * @param {string} subject - Email subject
   * @param {string} templateName - Name of the template to use
   * @param {Object} data - Data to pass to the template
   * @returns {Promise} - Promise that resolves when email is sent
   */
  async sendEmail(to, subject, templateName, data = {}) {
    if (!this.templates[templateName]) {
      throw new Error(`Template "${templateName}" not found`);
    }

    const htmlContent = this.templates[templateName](data);

    const mailOptions = {
      from: this.fromEmail,
      to,
      subject,
      html: htmlContent,
      // Add headers to improve deliverability
      headers: {
        "X-Mailer": "Undiscovered Recruits",
        "X-Priority": "3",
        "X-MSMail-Priority": "Normal",
        Importance: "Normal",
        "X-Report-Abuse":
          "Please report abuse to abuse@undiscoveredrecruits.com",
        "List-Unsubscribe": "<mailto:unsubscribe@undiscoveredrecruits.com>",
        "Return-Path": this.fromEmail,
      },
      // Add message ID for better tracking
      messageId: `${Date.now()}-${Math.random()
        .toString(36)
        .substr(2, 9)}@undiscoveredrecruits.com`,
    };

    return new Promise((resolve, reject) => {
      this.transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
          console.error("Error sending email:", error);
          reject(error);
        } else {
          console.log("Email sent:", info.response);
          resolve(info);
        }
      });
    });
  }

  /**
   * Send a welcome email
   * @param {string} to - Recipient email address
   * @param {Object} data - Data for the welcome template
   * @returns {Promise} - Promise that resolves when email is sent
   */
  async sendWelcomeEmail(to, data) {
    return this.sendEmail(
      to,
      "Welcome to Undiscovered Recruits – Your Path to Basketball Success Starts Here!",
      "welcome",
      data
    );
  }

  /**
   * Send a password reset email
   * @param {string} to - Recipient email address
   * @param {Object} data - Data for the reset password template
   * @returns {Promise} - Promise that resolves when email is sent
   */
  async sendPasswordResetEmail(to, data) {
    return this.sendEmail(
      to,
      "Reset Your Password - Undiscovered Recruits",
      "resetPassword",
      data
    );
  }

  /**
   * Send a contact us email
   * @param {string} to - Recipient email address
   * @param {Object} data - Data for the contact us template
   * @returns {Promise} - Promise that resolves when email is sent
   */
  async sendContactUsEmail(to, data) {
    return this.sendEmail(
      to,
      "Contact Form Submission - Undiscovered Recruits",
      "contactUs",
      data
    );
  }

  /**
   * Send a purchase confirmation email
   * @param {string} to - Recipient email address
   * @param {Object} data - Data for the purchase template
   * @returns {Promise} - Promise that resolves when email is sent
   */
  async sendPurchaseEmail(to, data) {
    return this.sendEmail(
      to,
      "Thank You for Your Purchase! Here Are Your Undiscovered Recruits Details",
      "purchase",
      data
    );
  }
}

// Export a singleton instance
module.exports = new EmailService();
