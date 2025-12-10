/**
 * Purchase confirmation email template
 * @param {Object} data - Data to be used in the template
 * @param {string} data.firstName - User's first name
 * @param {string} data.packageName - Name of the purchased package
 * @param {string} data.amount - Purchase amount
 * @param {string} data.transactionId - Transaction ID
 * @param {string} data.supportEmail - Support email address
 * @returns {string} HTML content for the email
 */
module.exports = (data) => {
  const {
    firstName = "there",
    packageName = "Premium",
    amount = "$0.00",
    transactionId = "N/A",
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
  .purchase-summary {
    background-color: #f9f9f9;
    padding: 20px;
    border-radius: 8px;
    margin: 20px 0;
  }
  .purchase-item {
    display: flex;
    justify-content: space-between;
    padding: 8px 0;
    border-bottom: 1px solid #eee;
  }
  .purchase-item:last-child {
    border-bottom: none;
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
  ul {
    padding-left: 20px;
    list-style-type: none;
  }
  li {
    margin-bottom: 10px;
    position: relative;
    padding-left: 25px;
  }
  li:before {
    content: "●";
    position: absolute;
    left: 0;
    color: #ED2023;
  }
</style>
</head>
<body>

<div class="container">
  <div class="header">
    <h1>Thank You for Your Purchase!</h1>
  </div>
  
  <div class="content">
    <p>Hi ${firstName},</p>
    
    <p>Thank you for your purchase with Undiscovered Recruits! We're excited to help you elevate
    your basketball recruitment journey.</p>
    
    <div class="section">
      <div class="section-title">Purchase Summary:</div>
      <div class="purchase-summary">
        <div class="purchase-item">
          <strong>Package:</strong>
          <span>${packageName}</span>
        </div>
        <div class="purchase-item">
          <strong>Amount:</strong>
          <span>${amount}</span>
        </div>
        <div class="purchase-item">
          <strong>Transaction ID:</strong>
          <span>${transactionId}</span>
        </div>
      </div>
    </div>
    
    <div class="section">
      <div class="section-title">What's Next?</div>
      <ul>
        <li>Access your new features through your account dashboard.</li>
        <li>Explore how to best use your new tools and features for optimal results.</li>
      </ul>
    </div>
    
    <p>For any questions or support, please reach out to us at <a href="mailto:${supportEmail}">${supportEmail}</a>.</p>
    
    <p>Thank you for choosing Undiscovered Recruits!</p>
    
    <div class="button-container">
      <a href="https://undiscoveredhoops.com/dashboard" class="button" style="color: #FFFFFF;">Go to Dashboard</a>
    </div>
    
    <div class="signature">Best regards,</div>
    <div class="signature">The Undiscovered Recruits Team</div>
  </div>
  
  <div class="footer">
    <p>&copy; ${new Date().getFullYear()} Undiscovered Recruits. All rights reserved.</p>
  </div>
</div>

</body>
</html>
  `;
};
 