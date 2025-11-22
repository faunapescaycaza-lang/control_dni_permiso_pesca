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
    const range = "'Listado General'!A11136:A";

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range,
    });

    const values = response.data.values;
    if (!values) {
      return res.status(200).json([]);
    }

    const countsByDay = values
      .flat()
      .reduce((acc, dateString) => {
        // Assuming format "DD/MM/YYYY HH:MM:SS"
        const datePart = dateString.split(' ')[0];
        if (datePart) {
          acc[datePart] = (acc[datePart] || 0) + 1;
        }
        return acc;
      }, {});

    const chartData = Object.entries(countsByDay).map(([date, count]) => ({
      date,
      count,
    }));
    
    // Sort data by date
    chartData.sort((a, b) => {
        const dateA = a.date.split('/').reverse().join('-');
        const dateB = b.date.split('/').reverse().join('-');
        return new Date(dateA) - new Date(dateB);
    });

    res.status(200).json(chartData);
  } catch (error)
    {
    console.error('The API returned an error: ' + error);
    res.status(500).json({ error: 'Failed to fetch data from Google Sheets' });
  }
};
