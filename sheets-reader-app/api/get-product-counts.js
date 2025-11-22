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
    const range = "'Listado General'!Q11136:Q"; // Column Q for 'nombre_producto'

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range,
    });

    const values = response.data.values;
    if (!values) {
      return res.status(200).json([]);
    }

    const productCounts = values
      .flat()
      .reduce((acc, productName) => {
        if (productName) {
          acc[productName] = (acc[productName] || 0) + 1;
        }
        return acc;
      }, {});

    const chartData = Object.entries(productCounts).map(([name, count]) => ({
      name,
      count,
    }));

    // Optional: Sort by count descending
    chartData.sort((a, b) => b.count - a.count);

    res.status(200).json(chartData);
  } catch (error) {
    console.error('The API returned an error: ' + error);
    res.status(500).json({ error: 'Failed to fetch data from Google Sheets' });
  }
};
