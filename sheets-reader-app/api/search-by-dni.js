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

  const { dni } = req.query;

  if (!dni) {
    return res.status(400).json({ error: 'DNI is required' });
  }

  try {
    const auth = new google.auth.GoogleAuth({
      credentials,
      scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
    });

    const sheets = google.sheets({ version: 'v4', auth });

    const spreadsheetId = '1NZZoMBH4tU4l-uTNW4P1zHtpenRLvNDLLLLKlx8YCyk';
    const range = "'Listado General'!A:V"; // Read the entire sheet up to column V

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range,
    });

    const rows = response.data.values;
    if (!rows || rows.length === 0) {
      return res.status(200).json([]); // Return empty array if no data
    }

    const dniColumnIndex = 14; // Column 'O'
    const results = [];

    for (const row of rows) {
      if (row[dniColumnIndex] && row[dniColumnIndex].trim() === dni.trim()) {
        const foundRecord = {
          // A, B, E, F, G, Q, V
          // 0, 1, 4, 5, 6, 16, 21
          fecha_emision: row[0] || null,
          nombre_completo: row[1] || null,
          permiso_tipo: row[4] || null,
          categoria: row[5] || null,
          producto: row[6] || null,
          numero_permiso: row[16] || null,
          link_factura_pdf: row[21] || null,
          dni_encontrado: dni
        };
        results.push(foundRecord);
      }
    }

    res.status(200).json(results);
  } catch (error) {
    console.error('The API returned an error during execution: ', error);
    res.status(500).json({ 
      error: 'Failed to process search request', 
      details: {
        message: error.message,
        stack: error.stack,
        code: error.code
      } 
    });
  }
};
