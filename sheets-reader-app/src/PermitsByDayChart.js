import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Line } from 'recharts';

const PermitsByDayChart = ({ data }) => {
  if (!data || data.length === 0) {
    return <div className="loading-text">Cargando datos del gráfico...</div>;
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart
        data={data}
        margin={{
          top: 20,
          right: 30,
          left: 20,
          bottom: 5,
        }}
      >
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" angle={-45} textAnchor="end" interval="preserveStartEnd" tick={{ fontSize: 10 }} />
        <YAxis allowDecimals={false} label={{ value: 'Cantidad', angle: -90, position: 'insideLeft' }} />
        <Tooltip />
        <Legend />
        <Bar dataKey="count" fill="#4299e1" name="Permisos por Día" maxBarSize={40} />
        <Line type="monotone" dataKey="count" stroke="#ff7300" dot={false} />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default PermitsByDayChart;
