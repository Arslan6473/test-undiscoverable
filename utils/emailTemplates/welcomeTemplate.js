/**
 * Welcome email template
 * @param {Object} data - Data to be used in the template
 * @param {string} data.userName - User's name
 * @param {string} data.verificationLink - Verification link for the user
 * @param {string} data.supportEmail - Support email address
 * @returns {string} HTML content for the email
 */
module.exports = (data) => {
  const {
    userName = "there",
    verificationLink,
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
  ul {
    padding-left: 20px;
  }
  li {
    margin-bottom: 10px;
  }
</style>
</head>
<body>

<div class="container">
  <div class="header">
    <h1>Welcome to Undiscovered Recruits!</h1>
  </div>
  
  <div class="content">
    <p>Hi ${userName},</p>
    
    <p>Welcome to Undiscovered Recruits! We're excited to have you on board.</p>
    
    <p>Whether you're a coach looking to discover top talent or a player eager to showcase your skills,
    you've just taken a big step toward unlocking new opportunities in the basketball world.</p>
    
    <p>Here's a quick overview of what you can do next:</p>
    
    <div class="section">
      <div class="section-title">1. Set Up Your Profile:</div>
      <p>Create a compelling profile that highlights your strengths. Coaches, you can add your school
      info, and players, make sure to include your stats and upload your highlight videos.</p>
    </div>
    
    <div class="section">
      <div class="section-title">2. Explore the Platform:</div>
      <p>Navigate through the app to see what's available. Coaches can search for players using specific
      filters, while players can browse and follow potential schools and coaches.</p>
    </div>
    
    <div class="section">
      <div class="section-title">3. Share Your Profile:</div>
      <p>Players, promote your profile by sharing it on social media and directly with college coaches.
      The more visibility you create, the better your chances of getting discovered.</p>
    </div>
    
    <div class="section">
      <div class="section-title">4. Upgrade Your Experience:</div>
      <p>Consider our premium membership options to unlock additional features, such as unlimited
      highlight reels and personalized scouting reports. Make the most of what Undiscovered Recruits
      has to offer.</p>
    </div>
    
    <p>We're here to help you get discovered and take your game to the next level. If you have any
    questions, feel free to reach out to our support team at <a href="mailto:${supportEmail}">${supportEmail}</a>.</p>
    
    <p>Let's get started!</p>
    
    ${
      verificationLink
        ? `
    <div class="button-container">
      <a href="${verificationLink}" class="button" style="color: #FFFFFF;">Verify Your Account</a>
    </div>
    `
        : ""
    }
    
    <div class="signature">Get Discovered with Undiscovered Recruits,</div>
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
