const AWS = require('aws-sdk');

AWS.config.update({
  region: process.env.AWS_REGION, // or your region
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
});

const ses = new AWS.SES({ apiVersion: '2010-12-01' });

module.exports = ses;
