const { google } = require('googleapis');
const path = require('path');

let credentials;
let credentialError = null;

try {
  const credentialsPath = path.join(__dirname, 'credentials.json');
  credentials = require(credentialsPath);
} catch (error) {
  credentialError = error;
}

module.exports = async (req, res) => {
  if (credentialError) {
    console.error('CRITICAL: Failed to load or parse credentials.json.', credentialError);
    return res.status(500).json({ 
      error: 'Server configuration error: Failed to load credentials.',
      details: {
        message: credentialError.message,
        stack: credentialError.stack
      }
    });
  }

  try {
    const auth = new google.auth.GoogleAuth({
      credentials,
      scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
    });

    const sheets = google.sheets({ version: 'v4', auth });

    const spreadsheetId = '1NZZoMBH4tU4l-uTNW4P1zHtpenRLvNDLLLLKlx8YCyk';
    const range = "'Listado General'!A11136:A";

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range,
    });

    const numRows = response.data.values ? response.data.values.length : 0;

    res.status(200).json({ rowCount: numRows });
  } catch (error) {
    console.error('The API returned an error during execution: ', error);
    res.status(500).json({ 
      error: 'Failed to fetch data from Google Sheets', 
      details: {
        message: error.message,
        stack: error.stack,
        code: error.code
      } 
    });
  }
};
