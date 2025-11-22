
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const ProductBarChart = ({ data }) => {
  if (!data || data.length === 0) {
    return <div className="loading-text">Cargando datos de productos...</div>;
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
        <XAxis dataKey="name" angle={-45} textAnchor="end" interval="preserveStartEnd" tick={{ fontSize: 10 }} />
        <YAxis allowDecimals={false} label={{ value: 'Cantidad de Productos', angle: -90, position: 'insideLeft' }} />
        <Tooltip />
        <Legend />
        <Bar dataKey="count" fill="#8884d8" name="Cantidad" maxBarSize={40} />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default ProductBarChart;
