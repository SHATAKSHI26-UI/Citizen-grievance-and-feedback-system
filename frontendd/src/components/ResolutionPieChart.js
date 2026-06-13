import React from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from 'chart.js';
import { Pie } from 'react-chartjs-2';

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend
);

const ResolutionPieChart = ({ resolved, total }) => {
  const unresolved = total - resolved;

  const data = {
    labels: ['Resolved', 'Unresolved'],
    datasets: [
      {
        data: [resolved, unresolved],
        backgroundColor: [
          'rgba(75, 192, 192, 0.6)',
          'rgba(255, 99, 132, 0.6)',
        ],
        borderColor: [
          'rgba(75, 192, 192, 1)',
          'rgba(255, 99, 132, 1)',
        ],
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
      },
      tooltip: {
        enabled: true,
      },
    },
  };

  return (
    <div className="bg-white dark:bg-gray-700 p-6 rounded-lg shadow-md flex justify-center items-center h-96">
      {total > 0 ? (
        <div style={{ width: '100%', height: '100%' }}>
          <Pie data={data} options={options} />
        </div>
      ) : (
        <p className="text-gray-600 dark:text-gray-400">No complaint data to display for the chart.</p>
      )}
    </div>
  );
};

export default ResolutionPieChart; 