import React, { useState, useEffect } from 'react';
import './App.css';
import Counter from './Counter';
import RegionPieChart from './RegionPieChart';
import LastRecords from './LastRecords';
import Search from './Search'; // Import the new component

function App() {
  const [view, setView] = useState('search'); // Set default view to 'search'
  const [regionData, setRegionData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      console.log('Fetching updated data...');
      try {
        const fetchRegionData = fetch('/api/get-region-data').then(res => res.json());

        const responses = await Promise.all([fetchRegionData]);
        
        // Check for errors in any of the responses
        for (const res of responses) {
          if (res.error) {
            console.error('Server returned an error:', res);
            // Throw an error to be caught by the catch block
            throw res;
          }
        }
        
        const [regionData] = responses;

        setRegionData(regionData);
        setError(null); // Clear previous errors on success
      } catch (err) {
        // err could be a network error or the object thrown from the .then block
        console.error("Failed to fetch or process data:", err);
        if (!error) setError(err); // Avoid error loops
      }
    };

    fetchData();
    const intervalId = setInterval(fetchData, 300000);
    return () => clearInterval(intervalId);
  }, [error]);

  const renderError = () => {
    if (!error) return null;
    let errorDetails = "An unknown error occurred.";
    if (error instanceof Error) { // For network errors etc.
      errorDetails = error.toString();
    } else if (typeof error === 'object' && error !== null) { // For our custom server error
      errorDetails = `SERVER ERROR: ${error.error}\n\nDETAILS:\n${JSON.stringify(error.details, null, 2)}`;
    }
    return (
      <div className="error-container">
        <h3>Ocurrió un error al conectar con la API</h3>
        <pre>{errorDetails}</pre>
      </div>
    );
  };

  const renderContent = () => {
    // Render error state first
    if (error) {
      return renderError();
    }
    if (view === 'search') {
      return <Search />;
    }
    if (view === 'counters') {
      return (
        <>
          <LastRecords />
        </>
      );
    }
    if (view === 'charts') {
      return (
        <div className="charts-container">
          <h3>Distribución por Región</h3>
          <RegionPieChart data={regionData} />
        </div>
      );
    }
    return null;
  };

  return (
    <div className="app-container">
      <main className="main-content">
        <h1>Control de Permiso de Pesca 2025</h1>
        {renderContent()}
      </main>
      <aside className="sidebar">
        <h2>Gestion de Permisos de Pesca NQN</h2>
        <ul>
          <li className={view === 'search' ? 'active' : ''} onClick={() => setView('search')}>
            Buscador
          </li>
          <li className={view === 'counters' ? 'active' : ''} onClick={() => setView('counters')}>
            Contadores
          </li>
          <li className={view === 'charts' ? 'active' : ''} onClick={() => setView('charts')}>
            Gráficos
          </li>
        </ul>
      </aside>
    </div>
  );
}

export default App;
