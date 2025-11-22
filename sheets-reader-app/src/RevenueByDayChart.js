import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Line } from 'recharts';

const formatTooltip = (value) => {
    return `$${value.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

const RevenueByDayChart = ({ data }) => {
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
        <YAxis tickFormatter={(tick) => `$${Math.round(tick/1000)}k`} label={{ value: 'Recaudación ($)', angle: -90, position: 'insideLeft' }} />
        <Tooltip formatter={formatTooltip} />
        <Legend wrapperStyle={{ bottom: -10 }} />
        <Bar dataKey="revenue" fill="#00C49F" name="Recaudación por Día" maxBarSize={40} />
        <Line type="monotone" dataKey="revenue" stroke="#ff7300" dot={false} />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default RevenueByDayChart;
