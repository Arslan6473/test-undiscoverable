/**
 * Password reset email template
 * @param {Object} data - Data to be used in the template
 * @param {string} data.firstName - User's first name
 * @param {string} data.resetLink - Password reset link
 * @param {string} data.supportEmail - Support email address
 * @returns {string} HTML content for the email
 */
module.exports = (data) => {
  const {
    firstName = "there",
    resetLink,
    supportEmail = "support@undiscoveredrecruits.com",
  } = data;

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
    color: #333;
    line-height: 1.6;
  }
  .container {
    max-width: 600px;
    margin: auto;
    background: white;
    padding: 30px;
    border-radius: 8px;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.05);
  }
  .header {
    text-align: center;
    padding-bottom: 20px;
    border-bottom: 1px solid #eee;
  }
  .logo {
    max-width: 200px;
    margin-bottom: 15px;
  }
  h1 {
    color: #ED2023;
    margin: 0;
    font-size: 24px;
  }
  .content {
    padding: 20px 0;
  }
  .section {
    margin-bottom: 20px;
  }
  .section-title {
    font-weight: bold;
    color: #ED2023;
    margin-bottom: 5px;
    font-size: 16px;
  }
  .button-container {
    text-align: center;
    margin: 30px 0;
  }
  .button {
    display: inline-block;
    padding: 12px 24px;
    font-size: 16px;
    color: #FFFFFF;
    background-color: #ED2023;
    text-decoration: none;
    border-radius: 8px;
    font-weight: bold;
    box-shadow: rgba(0, 0, 0, 0.2) 0px 2px 4px;
  }
  .footer {
    margin-top: 30px;
    text-align: center;
    color: #666;
    font-size: 14px;
    padding-top: 20px;
    border-top: 1px solid #eee;
  }
  .signature {
    font-style: italic;
    margin: 20px 0;
  }
  .note {
    background-color: #f9f9f9;
    padding: 15px;
    border-radius: 5px;
    margin-top: 20px;
    font-style: italic;
  }
</style>
</head>
<body>

<div class="container">
  <div class="header">
    <h1>Password Reset Request</h1>
  </div>
  
  <div class="content">
    <p>Hi ${firstName},</p>
    
    <p>We received a request to reset your password for Undiscovered Recruits. If you requested this
    change, please click the button below to create a new password:</p>
    
    <div class="button-container">
      <a href="${resetLink}" class="button" style="color: #FFFFFF;">Reset My Password</a>
    </div>
    
    <p>If you didn't request a password reset, please ignore this email or contact our support team at 
    <a href="mailto:${supportEmail}">${supportEmail}</a> if you have any concerns.</p>
    
    <p>Thank you for being part of our community!</p>
    
    <div class="signature">Best,</div>
    <div class="signature">The Undiscovered Recruits Team</div>
    
    <div class="note">
      <p><strong>P.S.</strong> After resetting your password, consider updating your profile or exploring new features to
      make the most of your account.</p>
    </div>
  </div>
  
  <div class="footer">
    <p>&copy; ${new Date().getFullYear()} Undiscovered Recruits. All rights reserved.</p>
  </div>
</div>

</body>
</html>
  `;
};
