/**
 * Contact Us email template
 * @param {Object} data - Data to be used in the template
 * @param {string} data.name - Name of the person who submitted the contact form
 * @param {string} data.message - Message from the contact form
 * @param {string} data.verificationLink - Email verification link (optional)
 * @returns {string} HTML content for the email
 */
module.exports = (data) => {
  const { name, message, verificationLink } = data;

  return `
<!DOCTYPE html>
<html>
<head>
<style>
  body {
    font-family: Arial, sans-serif;
    background-color: #f4f4f4;
    margin: 0;
    padding: 20px;
  }
  .container {
    max-width: 600px;
    margin: auto;
    background: white;
    padding: 20px;
    border-radius: 8px;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.05);
  }
  .header {
    color: #333;
    text-align: center;
  }
  .content {
    background-color: #f9f9f9;
    border-left: 4px solid #007BFF;
    margin: 20px 0;
    padding: 20px;
    border-radius: 4px;
  }
  .message {
    margin: 20px 0;
    padding: 15px;
    background-color: #f0f0f0;
    border-radius: 5px;
  }
  .button-container {
    text-align: center;
    margin-top: 20px;
  }
  .button {
    display: inline-block;
    padding: 10px 20px;
    font-size: 16px;
    color: #ffffff;
    background-color: #ED2023;
    text-decoration: none;
    border-radius: 8px;
    box-shadow: rgba(0, 0, 0, 0.35) 0px 0px 5px;
  }
  .footer {
    margin-top: 20px;
    text-align: center;
    color: #666;
    font-size: 12px;
  }
</style>
</head>
<body>

<div class="container">
  <div class="header">
    <h2>Contact Form Submission</h2>
  </div>
  <div class="content">
    <p>Message from: <strong>${name}</strong></p>
    <div class="message">
      <p>${message}</p>
    </div>
  </div>
  ${
    verificationLink
      ? `
  <div class="button-container">
    <p>Please verify your email address to complete your request:</p>
    <a href="${verificationLink}" class="button">Verify Email</a>
  </div>
  `
      : ""
  }
  <div class="footer">
    <p>Thank you for contacting us. We'll get back to you as soon as possible.</p>
    <p>&copy; ${new Date().getFullYear()} Undiscovered. All rights reserved.</p>
  </div>
</div>

</body>
</html>
  `;
};
