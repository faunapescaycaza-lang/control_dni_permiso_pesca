const { google } = require('googleapis');
const path = require('path');

// The credentials are now expected to be in the same directory as the function
const credentialsPath = path.join(__dirname, 'credentials.json');
const credentials = require(credentialsPath);

module.exports = async (req, res) => {
  try {
    const auth = new google.auth.GoogleAuth({
      credentials,
      scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
    });

    const sheets = google.sheets({ version: 'v4', auth });

    const spreadsheetId = '1NZZoMBH4tU4l-uTNW4P1zHtpenRLvNDLLLLKlx8YCyk';
    const range = "'Listado General'!A11136:A"; // We only need one column to count rows

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range,
    });

    const numRows = response.data.values ? response.data.values.length : 0;

    res.status(200).json({ rowCount: numRows });
  } catch (error) {
    console.error('The API returned an error: ' + error);
    res.status(500).json({ error: 'Failed to fetch data from Google Sheets' });
  }
};
