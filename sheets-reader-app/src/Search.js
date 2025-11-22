import React, { useState, useEffect } from 'react';

function Search() {
  const [dni, setDni] = useState('');
  const [results, setResults] = useState([]); // Changed to handle multiple results
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);
  const [searched, setSearched] = useState(false); // To know if a search has been performed

  // Load history from localStorage on initial render
  useEffect(() => {
    try {
      const storedHistory = localStorage.getItem('searchHistory');
      if (storedHistory) {
        setHistory(JSON.parse(storedHistory));
      }
    } catch (error) {
      console.error("Failed to parse history from localStorage", error);
    }
  }, []);

  const handleSearch = async () => {
    if (!dni) {
      setError('Por favor, ingrese un DNI.');
      return;
    }
    setLoading(true);
    setResults([]);
    setError('');
    setSearched(true);

    try {
      const response = await fetch(`/api/search-by-dni?dni=${dni}`);
      const data = await response.json();

      if (response.ok) {
        setResults(data);
        // Update history with a summary of the search
        const newHistoryItem = { 
          dni: dni, 
          resultsCount: data.length,
          id: new Date().toISOString() 
        };
        const updatedHistory = [newHistoryItem, ...history].slice(0, 10);
        setHistory(updatedHistory);
        localStorage.setItem('searchHistory', JSON.stringify(updatedHistory));
      } else {
        setError(data.error || 'Ocurrió un error en la búsqueda.');
      }
    } catch (err) {
      setError('No se pudo conectar al servidor. Intente de nuevo.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const renderResult = () => {
    if (loading) {
      return <p>Buscando...</p>;
    }
    if (error) {
      return <p style={{ color: 'red' }}>{error}</p>;
    }
    if (!searched) {
        return <p>Ingrese un DNI para comenzar la búsqueda.</p>;
    }
    if (results.length > 0) {
      return (
        <div>
          <h4>{`Se encontraron ${results.length} resultado(s) para el DNI: ${dni}`}</h4>
          {results.map((result, index) => (
            <div key={index} style={{ borderBottom: '1px solid #ccc', marginBottom: '15px', paddingBottom: '15px' }}>
              <p><strong>Nombre:</strong> {result.nombre_completo}</p>
              <p><strong>Fecha Emisión:</strong> {result.fecha_emision}</p>
              <p><strong>Tipo de Permiso:</strong> {result.permiso_tipo}</p>
              <p><strong>Categoría:</strong> {result.categoria}</p>
              <p><strong>Producto:</strong> {result.producto}</p>
              <p><strong>Número de Permiso:</strong> {result.numero_permiso}</p>
              <p>
                <strong>Factura PDF:</strong> 
                {result.link_factura_pdf ? (
                  <a href={result.link_factura_pdf} target="_blank" rel="noopener noreferrer">
                    Ver Factura
                  </a>
                ) : 'No disponible'}
              </p>
            </div>
          ))}
        </div>
      );
    }
    return <p>No se encontraron resultados para el DNI: {dni}</p>;
  };

  return (
    <div className="search-container">
      <h2>Buscador por DNI</h2>
      <div className="search-form">
        <input
          type="text"
          value={dni}
          onChange={(e) => setDni(e.target.value)}
          placeholder="Ingrese DNI a buscar..."
        />
        <button onClick={handleSearch} disabled={loading}>
          {loading ? 'Buscando...' : 'Buscar'}
        </button>
      </div>

      <div className="search-result">
        {renderResult()}
      </div>

      <div className="search-history">
        <h3>Últimas 10 Búsquedas</h3>
        <ul>
          {history.length > 0 ? (
            history.map(item => (
              <li key={item.id}>
                <strong>DNI:</strong> {item.dni} - <strong>Resultados:</strong> {item.resultsCount}
              </li>
            ))
          ) : (
            <p>No hay búsquedas recientes.</p>
          )}
        </ul>
      </div>
    </div>
  );
}


export default Search;

