
import React, { useState, useEffect } from 'react';

const LastRecords = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchRecords = async () => {
      try {
        const response = await fetch('/api/get-last-records');
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        const data = await response.json();
        setRecords(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchRecords();
    const interval = setInterval(fetchRecords, 60000); // Refresh every 60 seconds

    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  return (
    <div>
      <h2>Últimos 5 Registros</h2>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th style={tableHeaderStyle}>Fecha</th>
            <th style={tableHeaderStyle}>ID</th>
            <th style={tableHeaderStyle}>Nombre</th>
            <th style={tableHeaderStyle}>Apellido</th>
            <th style={tableHeaderStyle}>Categoría</th>
          </tr>
        </thead>
        <tbody>
          {records.map((record, index) => (
            <tr key={index} style={index % 2 === 0 ? evenRowStyle : oddRowStyle}>
              <td style={tableCellStyle}>{record.colA}</td>
              <td style={tableCellStyle}>{record.colB}</td>
              <td style={tableCellStyle}>{record.colE}</td>
              <td style={tableCellStyle}>{record.colF}</td>
              <td style={tableCellStyle}>{record.colQ}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const tableHeaderStyle = {
  backgroundColor: '#f2f2f2',
  padding: '8px',
  border: '1px solid #ddd',
  textAlign: 'left',
};

const tableCellStyle = {
  padding: '8px',
  border: '1px solid #ddd',
};

const evenRowStyle = {
  backgroundColor: '#f9f9f9',
};

const oddRowStyle = {
  backgroundColor: '#ffffff',
};

export default LastRecords;
