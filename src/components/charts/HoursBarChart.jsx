import React from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Cell,
} from 'recharts';
import './Charts.css';

const HoursBarChart = ({ data = [], height = 200, title }) => {
    // Normalize data - handle both 'name' and 'day' properties
    const chartData = data.length > 0 ? data.map(item => ({
        name: item.name || item.day?.toString() || '',
        hours: item.hours || 0,
        isWeekend: item.isWeekend || false,
        date: item.date || ''
    })) : [];

    const getBarColor = (hours, isWeekend) => {
        if (hours === 0) return 'var(--border-color)';
        if (isWeekend) return 'var(--color-info)';
        if (hours >= 8) return 'var(--color-success)';
        if (hours >= 6) return 'var(--color-primary)';
        return 'var(--color-warning)';
    };

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            return (
                <div className="chart-tooltip">
                    <p className="tooltip-label">
                        {data.date ? new Date(data.date).toLocaleDateString('en-US', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric'
                        }) : `Day ${label}`}
                    </p>
                    <p className="tooltip-value">{payload[0].value.toFixed(1)} hours</p>
                    {data.isWeekend && <p className="tooltip-hint">Weekend</p>}
                </div>
            );
        }
        return null;
    };

    // Only show every 5th day label for readability
    const formatXAxis = (value, index) => {
        if (chartData.length > 15) {
            return index % 5 === 0 ? value : '';
        }
        return value;
    };

    if (chartData.length === 0) {
        return (
            <div className="chart-empty">
                <p>No data available</p>
            </div>
        );
    }

    return (
        <div className="chart-container bar-chart">
            {title && <h4 className="chart-title">{title}</h4>}
            <div className="chart-wrapper">
                <ResponsiveContainer width="100%" height={height}>
                    <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border-light)" vertical={false} />
                        <XAxis
                            dataKey="name"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: 'var(--text-tertiary)', fontSize: 10 }}
                            tickFormatter={formatXAxis}
                            interval={0}
                        />
                        <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }}
                            domain={[0, 'auto']}
                            tickFormatter={(value) => `${value}h`}
                        />
                        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--bg-hover)' }} />
                        <Bar dataKey="hours" radius={[4, 4, 0, 0]} maxBarSize={20}>
                            {chartData.map((entry, index) => (
                                <Cell
                                    key={`cell-${index}`}
                                    fill={getBarColor(entry.hours, entry.isWeekend)}
                                />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default HoursBarChart;
