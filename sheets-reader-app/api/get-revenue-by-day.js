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
    const response = await sheets.spreadsheets.values.batchGet({
      spreadsheetId,
      ranges: ["'Listado General'!A11136:A", "'Listado General'!C11136:C"],
    });

    const dateValues = response.data.valueRanges[0].values;
    const revenueValues = response.data.valueRanges[1].values;

    if (!dateValues || !revenueValues) {
      return res.status(200).json([]);
    }

    const revenueByDay = dateValues.reduce((acc, dateCell, index) => {
      const dateString = dateCell[0];
      const revenueCell = revenueValues[index] ? revenueValues[index][0] : '0';

      if (dateString) {
        const datePart = dateString.split(' ')[0];
        const revenue = parseFloat(String(revenueCell).replace(/[^0-9.-]/g, '')) || 0;
        
        if (datePart) {
          acc[datePart] = (acc[datePart] || 0) + revenue;
        }
      }
      return acc;
    }, {});

    const chartData = Object.entries(revenueByDay).map(([date, revenue]) => ({
      date,
      revenue: parseFloat(revenue.toFixed(2)), // Round to 2 decimal places
    }));

    // Sort data by date
    chartData.sort((a, b) => {
        const dateA = a.date.split('/').reverse().join('-');
        const dateB = b.date.split('/').reverse().join('-');
        return new Date(dateA) - new Date(dateB);
    });

    res.status(200).json(chartData);
  } catch (error) {
    console.error('The API returned an error: ' + error);
    res.status(500).json({ error: 'Failed to fetch data from Google Sheets' });
  }
};
