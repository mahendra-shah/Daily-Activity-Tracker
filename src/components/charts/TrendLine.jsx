import React from 'react';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from 'recharts';
import './Charts.css';

const TrendLine = ({ data = [], height = 200, title }) => {
    // Format data for the chart
    const chartData = data.map(item => ({
        date: item.date,
        displayDate: item.date ? new Date(item.date).getDate() : '',
        hours: item.hours || 0
    }));

    const CustomTooltip = ({ active, payload }) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            return (
                <div className="chart-tooltip">
                    <p className="tooltip-label">
                        {data.date ? new Date(data.date).toLocaleDateString('en-US', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric'
                        }) : `Day ${data.displayDate}`}
                    </p>
                    <p className="tooltip-value">{payload[0].value.toFixed(1)} hours</p>
                </div>
            );
        }
        return null;
    };

    if (chartData.length === 0) {
        return (
            <div className="chart-empty">
                <p>No trend data</p>
            </div>
        );
    }

    // Calculate average for reference line
    const avgHours = chartData.reduce((sum, d) => sum + d.hours, 0) / chartData.length;

    return (
        <div className="chart-container trend-chart">
            {title && <h4 className="chart-title">{title}</h4>}
            <div className="chart-wrapper">
                <ResponsiveContainer width="100%" height={height}>
                    <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                            <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#F3604A" stopOpacity={0.4} />
                                <stop offset="95%" stopColor="#F3604A" stopOpacity={0.05} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border-light)" vertical={false} />
                        <XAxis
                            dataKey="displayDate"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }}
                        />
                        <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }}
                            tickFormatter={(value) => `${value}h`}
                            domain={[0, 'auto']}
                        />
                        <Tooltip content={<CustomTooltip />} />
                        <Area
                            type="monotone"
                            dataKey="hours"
                            stroke="#F3604A"
                            strokeWidth={2}
                            fillOpacity={1}
                            fill="url(#colorHours)"
                            animationDuration={800}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
            <div className="trend-stats">
                <span className="trend-avg">Avg: {avgHours.toFixed(1)}h/day</span>
            </div>
        </div>
    );
};

export default TrendLine;
