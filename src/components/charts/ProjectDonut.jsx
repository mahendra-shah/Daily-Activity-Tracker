import React from 'react';
import {
    PieChart,
    Pie,
    Cell,
    ResponsiveContainer,
    Tooltip,
    Legend,
} from 'recharts';
import './Charts.css';

const ProjectDonut = ({ data = [], height = 220, title }) => {
    // Vibrant color palette
    const COLORS = [
        '#F3604A', // Primary
        '#6366F1', // Indigo
        '#10B981', // Emerald
        '#F59E0B', // Amber
        '#EC4899', // Pink
        '#8B5CF6', // Purple
        '#14B8A6', // Teal
        '#EF4444', // Red
    ];

    const chartData = data.length > 0 ? data : [];
    const totalValue = chartData.reduce((sum, item) => sum + item.value, 0);

    const CustomTooltip = ({ active, payload }) => {
        if (active && payload && payload.length) {
            const percentage = ((payload[0].value / totalValue) * 100).toFixed(1);
            return (
                <div className="chart-tooltip">
                    <p className="tooltip-label">{payload[0].name}</p>
                    <p className="tooltip-value">{payload[0].value.toFixed(1)} hours</p>
                    <p className="tooltip-hint">{percentage}% of total</p>
                </div>
            );
        }
        return null;
    };

    const renderLegend = (props) => {
        const { payload } = props;
        return (
            <ul className="chart-legend">
                {payload.slice(0, 5).map((entry, index) => (
                    <li key={`legend-${index}`} className="legend-item">
                        <span
                            className="legend-dot"
                            style={{ backgroundColor: entry.color }}
                        />
                        <span className="legend-text">{entry.value}</span>
                    </li>
                ))}
                {payload.length > 5 && (
                    <li className="legend-item more">
                        <span className="legend-text">+{payload.length - 5} more</span>
                    </li>
                )}
            </ul>
        );
    };

    if (chartData.length === 0) {
        return (
            <div className="chart-empty">
                <p>No project data</p>
            </div>
        );
    }

    return (
        <div className="chart-container donut-chart">
            {title && <h4 className="chart-title">{title}</h4>}
            <div className="chart-wrapper donut-wrapper">
                <ResponsiveContainer width="100%" height={height}>
                    <PieChart>
                        <Pie
                            data={chartData}
                            cx="50%"
                            cy="45%"
                            innerRadius={45}
                            outerRadius={70}
                            paddingAngle={3}
                            dataKey="value"
                            animationBegin={0}
                            animationDuration={800}
                        >
                            {chartData.map((entry, index) => (
                                <Cell
                                    key={`cell-${index}`}
                                    fill={COLORS[index % COLORS.length]}
                                    stroke="var(--bg-surface)"
                                    strokeWidth={2}
                                />
                            ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                        <Legend
                            content={renderLegend}
                            verticalAlign="bottom"
                            wrapperStyle={{ paddingTop: '10px' }}
                        />
                    </PieChart>
                </ResponsiveContainer>
                <div className="donut-center">
                    <span className="donut-total">{totalValue.toFixed(0)}h</span>
                    <span className="donut-label">Total</span>
                </div>
            </div>
        </div>
    );
};

export default ProjectDonut;
