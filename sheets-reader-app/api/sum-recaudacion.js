const { google } = require('googleapis');
const path = require('path');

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
    const range = "'Listado General'!C11136:C"; // Column V for "total_producto"

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range,
    });

    const values = response.data.values;
    if (!values) {
      return res.status(200).json({ totalSum: 0 });
    }

    const totalSum = values
      .flat() // Flatten the array of arrays
      .reduce((sum, value) => {
        // Assuming the value is a number or a string that can be parsed to a number.
        // We skip the header row by checking if it's a valid number.
        const number = parseFloat(String(value).replace(/[^0-9.-]/g, ''));
        return sum + (isNaN(number) ? 0 : number);
      }, 0);

    res.status(200).json({ totalSum: totalSum });
  } catch (error) {
    console.error('The API returned an error: ' + error);
    res.status(500).json({ error: 'Failed to fetch data from Google Sheets' });
  }
};
