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
    const range = "'Listado General'!R:R"; // Column R for "Region/es"

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range,
    });

    const values = response.data.values;
    if (!values) {
      return res.status(200).json([]);
    }

    const allowedRegions = new Set([
      'Confluencia',
      'Comarca',
      'Lagos del Sur',
      'Pehuén',
      'Alto Neuquén',
      'Limay',
      'Vaca Muerta'
    ]);

    const regionCounts = values
      .flat()
      .slice(1)
      .reduce((acc, cell) => {
        if (cell && typeof cell === 'string') {
          const regionsInCell = cell.split(',').map(r => r.trim());
          regionsInCell.forEach(region => {
            if (region) {
              const cleanedRegion = region.split('(')[0].trim();
              if (allowedRegions.has(cleanedRegion)) {
                acc[cleanedRegion] = (acc[cleanedRegion] || 0) + 1;
              }
            }
          });
        }
        return acc;
      }, {});

    // Ensure all allowed regions are in the final data, even with a count of 0
    allowedRegions.forEach(region => {
      if (!regionCounts[region]) {
        regionCounts[region] = 0;
      }
    });

    const chartData = Object.entries(regionCounts).map(([name, value]) => ({
      name,
      value,
    }));

    res.status(200).json(chartData);
  } catch (error) {
    console.error('The API returned an error: ' + error);
    res.status(500).json({ error: 'Failed to fetch data from Google Sheets' });
  }
};
