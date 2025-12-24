
import React from 'react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer
} from 'recharts';

interface AssessmentChartProps {
  scores: {
    technique: number;
    power: number;
    agility: number;
    balance: number;
    potential: number;
  };
}

const AssessmentChart: React.FC<AssessmentChartProps> = ({ scores }) => {
  const data = [
    { subject: 'Technique', A: scores.technique, fullMark: 100 },
    { subject: 'Power', A: scores.power, fullMark: 100 },
    { subject: 'Agility', A: scores.agility, fullMark: 100 },
    { subject: 'Balance', A: scores.balance, fullMark: 100 },
    { subject: 'Potential', A: scores.potential, fullMark: 100 },
  ];

  return (
    <div className="w-full h-64 md:h-80">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
          <PolarGrid stroke="#475569" />
          <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12 }} />
          <Radar
            name="Athlete"
            dataKey="A"
            stroke="#f97316"
            fill="#f97316"
            fillOpacity={0.6}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default AssessmentChart;
