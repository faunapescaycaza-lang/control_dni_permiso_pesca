const { google } = require('googleapis');
const path = require('path');

const credentialsPath = path.join(__dirname, 'credentials.json');
const credentials = require(credentialsPath);

// Function to parse the revenue string into a number
function parseRevenue(value) {
    if (!value) return 0;
    let numberString = String(value).replace(/[^0-9,.]/g, '');
    const lastDotIndex = numberString.lastIndexOf('.');
    const lastCommaIndex = numberString.lastIndexOf(',');
    if (lastDotIndex > lastCommaIndex && numberString.length - lastDotIndex - 1 === 2) {
        numberString = numberString.replace(/,/g, '');
    } else {
        numberString = numberString.replace(/\./g, '').replace(',', '.');
    }
    const number = parseFloat(numberString);
    return isNaN(number) ? 0 : number;
}

module.exports = async (req, res) => {
  try {
    const auth = new google.auth.GoogleAuth({
      credentials,
      scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
    });

    const sheets = google.sheets({ version: 'v4', auth });

    const spreadsheetId = '1NZZoMBH4tU4l-uTNW4P1zHtpenRLvNDLLLLKlx8YCyk';
    const range = "'Listado General'!A11136:R"; // Read from start row to column R

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range,
    });

    const allRows = response.data.values;
    if (!allRows || allRows.length === 0) {
      return res.status(200).json([]);
    }

    // Filter out empty rows and take the last 5
    const nonEmptyRows = allRows.filter(row => row.some(cell => cell !== ''));
    const lastFiveRows = nonEmptyRows.slice(-5);

    // Map to a more friendly object structure
    // Assuming A = Date (0), C = Revenue (2), R = Region (17)
    const formattedRecords = lastFiveRows.map(row => ({
      colA: row[0] || 'N/A',
      colB: row[1] || 'N/A',
      colE: row[4] || 'N/A',
      colF: row[5] || 'N/A',
      colQ: row[16] || 'N/A',
    })).reverse(); // Reverse to show the latest first

    res.status(200).json(formattedRecords);
  } catch (error) {
    console.error('The API returned an error: ' + error);
    res.status(500).json({ error: 'Failed to fetch data from Google Sheets' });
  }
};
