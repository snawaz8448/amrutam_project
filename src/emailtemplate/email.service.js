const fs = require('fs');
const path = require('path');
const ejs = require('ejs');
const ses = require('../utils/aws')



/**
 * @param {string} templateName - Name of the EJS file without extension.
 * @param {Object} data - Data to inject into the template.
 * @returns {string} Rendered HTML.
 */
async function renderTemplate(templateName, data) {
  const templatePath = path.join(__dirname, 'templates', `${templateName}.ejs`);
  const template = fs.readFileSync(templatePath, 'utf-8');
  return ejs.render(template, data);
}

/**
 * @param {Object} options
 * @param {string} options.to 
 * @param {string} options.subject 
 * @param {string} options.templateName 
 * @param {Object} options.templateData 
 * 
 */
async function sendEmail({ to, subject, templateName, templateData }) {
  const htmlContent = await renderTemplate(templateName, templateData);

  const params = {
    Source: 'info@Amrutam.com',
    Destination: {
      ToAddresses: [...to],
    },
    Message: {
      Subject: {
        Data: subject,
        Charset: 'UTF-8',
      },
      Body: {
        Html: {
          Data: htmlContent,
          Charset: 'UTF-8',
        },
      },
    },
  };

  try {
    const result = await ses.sendEmail(params).promise();
    console.log('✅ Email sent! Message ID:', result.MessageId);
    return result;
  } catch (error) {
    console.error('❌ Failed to send email:', error);
    throw error;
  }
}

module.exports = { sendEmail };
