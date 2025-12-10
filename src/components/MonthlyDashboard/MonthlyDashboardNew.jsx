import React, { useState, useContext, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Calendar, Clock, TrendingUp, TrendingDown, Target, Award,
    ChevronLeft, ChevronRight, BarChart3, PieChart, Activity,
    Flame, Zap, Coffee, Sun, Moon, RefreshCw, AlertCircle,
    CalendarDays, LayoutGrid, X, Briefcase, FileText, Umbrella
} from 'lucide-react';
import { GlassCard, Badge, Skeleton } from '../common';
import HoursBarChart from '../charts/HoursBarChart';
import ProjectDonut from '../charts/ProjectDonut';
import TrendLine from '../charts/TrendLine';
import { LoginContext } from '../Context/LoginContext';
import { usePseudoIsland } from '../PseudoIsland/PseudoIsland';
import { extractEmailFromGoogleToken } from '../../utils/verifyGoogleToken';
import './MonthlyDashboardNew.css';

const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

const MonthlyDashboardNew = () => {
    const { userData } = useContext(LoginContext);
    const { show: showIsland } = usePseudoIsland();
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

    const googleTokenPayload = extractEmailFromGoogleToken(localStorage.getItem('jwtToken'));
    const email = googleTokenPayload?.email || userData?.email || localStorage.getItem('email');

    const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
    const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
    const [activityData, setActivityData] = useState(null);
    const [leaveData, setLeaveData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [viewMode, setViewMode] = useState('charts'); // 'charts' or 'calendar'
    const [selectedDay, setSelectedDay] = useState(null); // For day detail modal

    const fetchMonthlyData = useCallback(async (refresh = false) => {
        if (!email || !API_BASE_URL) return;

        if (refresh) {
            setIsRefreshing(true);
        } else {
            setIsLoading(true);
        }

        const token = localStorage.getItem("jwtToken");

        try {
            const [activityRes, leaveRes] = await Promise.all([
                fetch(
                    `${API_BASE_URL}/activityLogs?month=${String(currentMonth + 1).padStart(2, "0")}&year=${currentYear}`,
                    {
                        method: "GET",
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                ),
                fetch(`${API_BASE_URL}/leave-records`, {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }),
            ]);

            const [activityResult, leaveResult] = await Promise.all([
                activityRes.json(),
                leaveRes.json(),
            ]);

            // Map API response to expected format
            // API returns: { data: { email: [{ projectName, totalHoursSpent, entryDate, workDescription, ... }] } }
            const rawActivities = activityResult?.data?.[email] || [];

            // Transform to expected format with proper field mapping
            const userActivities = rawActivities.map(activity => ({
                id: activity.Id,
                date: activity.entryDate,
                totalHours: activity.totalHoursSpent || 0,
                projects: [{
                    project: activity.projectName,
                    hours: activity.totalHoursSpent || 0,
                    description: activity.workDescription
                }],
                department: activity.department,
                logStatus: activity.logStatus
            }));

            // Group activities by date to combine multiple entries per day
            const groupedByDate = userActivities.reduce((acc, activity) => {
                const date = activity.date;
                if (!acc[date]) {
                    acc[date] = {
                        date: date,
                        totalHours: 0,
                        projects: [],
                        logStatus: activity.logStatus
                    };
                }
                acc[date].totalHours += activity.totalHours;
                acc[date].projects.push(...activity.projects);
                return acc;
            }, {});

            const consolidatedActivities = Object.values(groupedByDate);

            const userLeaves = leaveResult?.[email] || [];

            setActivityData({ logs: consolidatedActivities });
            setLeaveData(userLeaves);
        } catch (error) {
            console.error('Error fetching monthly data:', error);
            showIsland('Failed to load monthly data', 'error', { icon: AlertCircle });
            setActivityData({ logs: [] });
            setLeaveData([]);
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
        }
    }, [email, API_BASE_URL, currentMonth, currentYear, showIsland]);

    useEffect(() => {
        fetchMonthlyData();
    }, [fetchMonthlyData]);

    const navigateMonth = (direction) => {
        if (direction === 'prev') {
            if (currentMonth === 0) {
                setCurrentMonth(11);
                setCurrentYear(prev => prev - 1);
            } else {
                setCurrentMonth(prev => prev - 1);
            }
        } else {
            if (currentMonth === 11) {
                setCurrentMonth(0);
                setCurrentYear(prev => prev + 1);
            } else {
                setCurrentMonth(prev => prev + 1);
            }
        }
    };

    const isCurrentMonth = currentMonth === new Date().getMonth() &&
        currentYear === new Date().getFullYear();

    // Calculate statistics
    const stats = useMemo(() => {
        try {
            if (!activityData?.logs || activityData.logs.length === 0) {
                return {
                    totalHours: 0,
                    avgHoursPerDay: 0,
                    daysLogged: 0,
                    streak: 0,
                    projectBreakdown: [],
                    dailyData: [],
                    trendData: [],
                    topProject: null,
                    productivity: 0
                };
            }

            const logs = activityData.logs;
            console.log('Dashboard logs:', logs);

            const totalHours = logs.reduce((sum, log) => sum + (parseFloat(log.totalHours) || 0), 0);
            const daysLogged = logs.length;
            const avgHoursPerDay = daysLogged > 0 ? totalHours / daysLogged : 0;

            // Project breakdown
            const projectMap = {};
            logs.forEach(log => {
                if (log.projects && Array.isArray(log.projects)) {
                    log.projects.forEach(p => {
                        if (p && p.project) {
                            if (!projectMap[p.project]) {
                                projectMap[p.project] = 0;
                            }
                            projectMap[p.project] += parseFloat(p.hours) || 0;
                        }
                    });
                }
            });

            const projectBreakdown = Object.entries(projectMap)
                .map(([name, hours]) => ({ name, value: hours }))
                .sort((a, b) => b.value - a.value);

            const topProject = projectBreakdown[0] || null;

            // Daily data for bar chart
            const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
            const dailyData = Array.from({ length: daysInMonth }, (_, i) => {
                const day = i + 1;
                const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const log = logs.find(l => l.date === dateStr);
                return {
                    day: day,
                    name: day.toString(),
                    date: dateStr,
                    hours: parseFloat(log?.totalHours) || 0,
                    isWeekend: new Date(currentYear, currentMonth, day).getDay() % 6 === 0
                };
            });

            // Trend data (last 7 logged days)
            const trendData = [...logs]
                .sort((a, b) => new Date(a.date) - new Date(b.date))
                .slice(-7)
                .map(log => ({
                    date: log.date,
                    hours: parseFloat(log.totalHours) || 0
                }));

            // Calculate streak
            let streak = 0;
            const today = new Date();
            const sortedLogs = [...logs].sort((a, b) => new Date(b.date) - new Date(a.date));

            for (let i = 0; i < sortedLogs.length; i++) {
                const logDate = new Date(sortedLogs[i].date);
                const expectedDate = new Date(today);
                expectedDate.setDate(expectedDate.getDate() - i);

                if (logDate.toDateString() === expectedDate.toDateString()) {
                    streak++;
                } else {
                    break;
                }
            }

            // Productivity score (based on avg hours and consistency)
            const workingDaysInMonth = dailyData.filter(d => !d.isWeekend).length;
            const productivity = workingDaysInMonth > 0 ? Math.min(100, Math.round((daysLogged / workingDaysInMonth) * 100)) : 0;

            console.log('Stats calculated:', { totalHours, daysLogged, projectBreakdown: projectBreakdown.length });

            return {
                totalHours,
                avgHoursPerDay,
                daysLogged,
                streak,
                projectBreakdown,
                dailyData,
                trendData,
                topProject,
                productivity
            };
        } catch (error) {
            console.error('Error calculating stats:', error);
            return {
                totalHours: 0,
                avgHoursPerDay: 0,
                daysLogged: 0,
                streak: 0,
                projectBreakdown: [],
                dailyData: [],
                trendData: [],
                topProject: null,
                productivity: 0
            };
        }
    }, [activityData, currentMonth, currentYear]);

    const getProductivityIcon = () => {
        if (stats.avgHoursPerDay >= 8) return <Flame className="stat-icon flame" />;
        if (stats.avgHoursPerDay >= 6) return <Zap className="stat-icon zap" />;
        if (stats.avgHoursPerDay >= 4) return <Sun className="stat-icon sun" />;
        return <Coffee className="stat-icon coffee" />;
    };

    const getProductivityLabel = () => {
        if (stats.avgHoursPerDay >= 8) return 'On Fire!';
        if (stats.avgHoursPerDay >= 6) return 'Great';
        if (stats.avgHoursPerDay >= 4) return 'Good';
        return 'Keep Going';
    };

    // Get leaves for a specific date
    const getLeavesForDate = useCallback((date) => {
        if (!leaveData) return [];

        // Combine all leave statuses
        const allLeaves = [
            ...(leaveData.approved || []),
            ...(leaveData.pending || []),
            ...(leaveData.rejected || [])
        ];

        return allLeaves.filter(leave => {
            const fromDate = leave.startDate;
            const toDate = leave.endDate;
            return fromDate && toDate && date >= fromDate && date <= toDate;
        });
    }, [leaveData]);

    // Get leave status color
    const getLeaveStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case 'approved': return '#22c55e';
            case 'pending': return '#f59e0b';
            case 'rejected': return '#ef4444';
            default: return '#6b7280';
        }
    };

    return (
        <div className="dashboard-new-container">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="dashboard-header"
            >
                <div className="dashboard-title-section">
                    <h1>Monthly Dashboard</h1>
                    <p>Track your productivity and work patterns</p>
                </div>

                <div className="header-controls">
                    {/* View Mode Toggle */}
                    <div className="view-toggle">
                        <button
                            className={`view-btn ${viewMode === 'charts' ? 'active' : ''}`}
                            onClick={() => setViewMode('charts')}
                            title="Charts View"
                        >
                            <LayoutGrid size={18} />
                        </button>
                        <button
                            className={`view-btn ${viewMode === 'calendar' ? 'active' : ''}`}
                            onClick={() => setViewMode('calendar')}
                            title="Calendar View"
                        >
                            <CalendarDays size={18} />
                        </button>
                    </div>

                    <div className="month-navigation">
                        <motion.button
                            className="nav-btn"
                            onClick={() => navigateMonth('prev')}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            aria-label="Previous month"
                        >
                            <ChevronLeft size={20} />
                        </motion.button>

                        <div className="current-month">
                            <Calendar size={16} />
                            <span>{MONTHS[currentMonth]} {currentYear}</span>
                            {isCurrentMonth && <Badge variant="primary" size="sm">Now</Badge>}
                        </div>

                        <motion.button
                            className="nav-btn"
                            onClick={() => navigateMonth('next')}
                            disabled={isCurrentMonth}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            aria-label="Next month"
                        >
                            <ChevronRight size={20} />
                        </motion.button>

                        <motion.button
                            className="refresh-btn"
                            onClick={() => fetchMonthlyData(true)}
                            disabled={isRefreshing}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            animate={isRefreshing ? { rotate: 360 } : {}}
                            transition={{ duration: 0.5, repeat: isRefreshing ? Infinity : 0 }}
                            aria-label="Refresh data"
                        >
                            <RefreshCw size={18} />
                        </motion.button>
                    </div>
                </div>
            </motion.div>

            {/* Stats Grid */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="stats-grid"
            >
                <GlassCard className="stat-card highlight">
                    <div className="stat-content">
                        <div className="stat-icon-wrapper">
                            <Clock size={24} />
                        </div>
                        <div className="stat-info">
                            <span className="stat-value">
                                {isLoading ? <Skeleton preset="text" width="60px" /> : `${stats.totalHours.toFixed(1)}h`}
                            </span>
                            <span className="stat-label">Total Hours</span>
                        </div>
                    </div>
                    <div className="stat-trend up">
                        <TrendingUp size={16} />
                        <span>This month</span>
                    </div>
                </GlassCard>

                <GlassCard className="stat-card">
                    <div className="stat-content">
                        <div className="stat-icon-wrapper avg">
                            <Target size={24} />
                        </div>
                        <div className="stat-info">
                            <span className="stat-value">
                                {isLoading ? <Skeleton preset="text" width="50px" /> : `${stats.avgHoursPerDay.toFixed(1)}h`}
                            </span>
                            <span className="stat-label">Avg/Day</span>
                        </div>
                    </div>
                    <div className="stat-badge">
                        {getProductivityIcon()}
                        <span>{getProductivityLabel()}</span>
                    </div>
                </GlassCard>

                <GlassCard className="stat-card">
                    <div className="stat-content">
                        <div className="stat-icon-wrapper days">
                            <Activity size={24} />
                        </div>
                        <div className="stat-info">
                            <span className="stat-value">
                                {isLoading ? <Skeleton preset="text" width="40px" /> : stats.daysLogged}
                            </span>
                            <span className="stat-label">Days Logged</span>
                        </div>
                    </div>
                    <div className="stat-progress">
                        <div
                            className="progress-bar"
                            style={{ width: `${stats.productivity}%` }}
                        />
                        <span>{stats.productivity}%</span>
                    </div>
                </GlassCard>

                <GlassCard className="stat-card">
                    <div className="stat-content">
                        <div className="stat-icon-wrapper streak">
                            <Award size={24} />
                        </div>
                        <div className="stat-info">
                            <span className="stat-value">
                                {isLoading ? <Skeleton preset="text" width="40px" /> : stats.streak}
                            </span>
                            <span className="stat-label">Day Streak 🔥</span>
                        </div>
                    </div>
                    {stats.streak >= 5 && (
                        <Badge variant="success" size="sm">
                            <Flame size={12} />
                            Hot Streak!
                        </Badge>
                    )}
                </GlassCard>
            </motion.div>

            {/* Calendar View */}
            {viewMode === 'calendar' && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="calendar-view"
                >
                    <GlassCard className="calendar-card">
                        <div className="calendar-header">
                            <div className="weekday-labels">
                                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                                    <div key={day} className="weekday-label">{day}</div>
                                ))}
                            </div>
                        </div>
                        <div className="calendar-grid">
                            {/* Empty cells for days before month starts */}
                            {Array.from({ length: new Date(currentYear, currentMonth, 1).getDay() }).map((_, i) => (
                                <div key={`empty-${i}`} className="calendar-cell empty" />
                            ))}
                            {/* Days of the month */}
                            {stats.dailyData.map((day) => {
                                const isToday = day.date === new Date().toISOString().split('T')[0];
                                const hasData = day.hours > 0;
                                const hoursLevel = day.hours >= 8 ? 'full' : day.hours >= 6 ? 'good' : day.hours > 0 ? 'partial' : 'none';

                                // Find the log data for this day
                                const dayLog = activityData?.logs?.find(l => l.date === day.date);

                                // Find leaves for this day
                                const dayLeaves = getLeavesForDate(day.date);
                                const hasLeave = dayLeaves.length > 0;
                                const hasAnyData = hasData || hasLeave;

                                return (
                                    <motion.div
                                        key={day.day}
                                        className={`calendar-cell ${hasAnyData ? 'has-data clickable' : ''} ${isToday ? 'today' : ''} ${day.isWeekend ? 'weekend' : ''} ${hasLeave ? 'has-leave' : ''} level-${hoursLevel}`}
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={hasAnyData ? { scale: 0.95 } : {}}
                                        onClick={() => hasAnyData && setSelectedDay({ ...day, log: dayLog, leaves: dayLeaves })}
                                        title={`${day.date}${hasData ? `: ${day.hours}h` : ''}${hasLeave ? ` - ${dayLeaves[0]?.leaveType}` : ''}${hasAnyData ? ' - Click for details' : ''}`}
                                        style={{ cursor: hasAnyData ? 'pointer' : 'default' }}
                                    >
                                        <span className="day-number">{day.day}</span>
                                        {hasLeave && (
                                            <span
                                                className="leave-indicator"
                                                style={{ background: getLeaveStatusColor(dayLeaves[0]?.status) }}
                                                title={`${dayLeaves[0]?.leaveType} (${dayLeaves[0]?.status})`}
                                            >
                                                <Umbrella size={10} />
                                            </span>
                                        )}
                                        {hasData && (
                                            <span className="day-hours">{day.hours.toFixed(1)}h</span>
                                        )}
                                    </motion.div>
                                );
                            })}
                        </div>
                        <div className="calendar-legend">
                            <div className="legend-item"><span className="legend-dot none" /> No data</div>
                            <div className="legend-item"><span className="legend-dot partial" /> &lt;6h</div>
                            <div className="legend-item"><span className="legend-dot good" /> 6-8h</div>
                            <div className="legend-item"><span className="legend-dot full" /> 8h+</div>
                        </div>
                    </GlassCard>
                </motion.div>
            )}

            {/* Charts Section - Only show in charts view */}
            {viewMode === 'charts' && (
                <div className="charts-section">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="chart-card main-chart"
                    >
                        <GlassCard>
                            <div className="chart-header">
                                <div className="chart-title">
                                    <BarChart3 size={20} />
                                    <h3>Daily Hours</h3>
                                </div>
                                <Badge variant="secondary" size="sm">
                                    {stats.dailyData.filter(d => d.hours > 0).length} active days
                                </Badge>
                            </div>

                            {isLoading ? (
                                <Skeleton preset="card" height="300px" />
                            ) : (
                                <HoursBarChart
                                    data={stats.dailyData}
                                    height={300}
                                />
                            )}
                        </GlassCard>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="chart-card side-chart"
                    >
                        <GlassCard>
                            <div className="chart-header">
                                <div className="chart-title">
                                    <PieChart size={20} />
                                    <h3>Project Distribution</h3>
                                </div>
                            </div>

                            {isLoading ? (
                                <Skeleton preset="card" height="250px" />
                            ) : stats.projectBreakdown.length > 0 ? (
                                <ProjectDonut
                                    data={stats.projectBreakdown}
                                    height={250}
                                />
                            ) : (
                                <div className="no-data">
                                    <Moon size={48} />
                                    <p>No project data yet</p>
                                </div>
                            )}
                        </GlassCard>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="chart-card side-chart"
                    >
                        <GlassCard>
                            <div className="chart-header">
                                <div className="chart-title">
                                    <Activity size={20} />
                                    <h3>Recent Trend</h3>
                                </div>
                            </div>

                            {isLoading ? (
                                <Skeleton preset="card" height="250px" />
                            ) : stats.trendData.length > 0 ? (
                                <TrendLine
                                    data={stats.trendData}
                                    height={250}
                                />
                            ) : (
                                <div className="no-data">
                                    <Activity size={48} />
                                    <p>Start logging to see trends</p>
                                </div>
                            )}
                        </GlassCard>
                    </motion.div>
                </div>
            )}

            {/* Project Breakdown List */}
            {!isLoading && stats.projectBreakdown.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                >
                    <GlassCard className="project-breakdown">
                        <h3>Project Breakdown</h3>
                        <div className="project-list">
                            {stats.projectBreakdown.map((project, index) => (
                                <motion.div
                                    key={project.name}
                                    className="project-item"
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.1 * index }}
                                >
                                    <div className="project-info">
                                        <span className="project-rank">#{index + 1}</span>
                                        <span className="project-name">{project.name}</span>
                                    </div>
                                    <div className="project-hours">
                                        <div
                                            className="project-bar"
                                            style={{
                                                width: `${(project.value / stats.totalHours) * 100}%`
                                            }}
                                        />
                                        <span>{project.value.toFixed(1)}h</span>
                                        <span className="project-percent">
                                            ({((project.value / stats.totalHours) * 100).toFixed(0)}%)
                                        </span>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </GlassCard>
                </motion.div>
            )}

            {/* Empty State */}
            {!isLoading && stats.daysLogged === 0 && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="empty-state"
                >
                    <GlassCard className="empty-card">
                        <Calendar size={64} className="empty-icon" />
                        <h2>No Activity Yet</h2>
                        <p>Start logging your daily work to see insights and trends.</p>
                        <Badge variant="primary" size="lg">
                            Go to Activity Tracker →
                        </Badge>
                    </GlassCard>
                </motion.div>
            )}

            {/* Day Detail Modal */}
            <AnimatePresence>
                {selectedDay && (
                    <motion.div
                        className="day-modal-overlay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setSelectedDay(null)}
                    >
                        <motion.div
                            className="day-modal"
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="day-modal-header">
                                <div className="day-modal-title">
                                    <Calendar size={20} />
                                    <h3>{new Date(selectedDay.date).toLocaleDateString('en-US', {
                                        weekday: 'long',
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric'
                                    })}</h3>
                                </div>
                                <button className="day-modal-close" onClick={() => setSelectedDay(null)}>
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="day-modal-summary">
                                <div className="summary-item">
                                    <Clock size={16} />
                                    <span>Total Hours: <strong>{selectedDay.log?.totalHours?.toFixed(1) || 0}h</strong></span>
                                </div>
                                <div className="summary-item">
                                    <Briefcase size={16} />
                                    <span>Projects: <strong>{selectedDay.log?.projects?.length || 0}</strong></span>
                                </div>
                                {selectedDay.leaves?.length > 0 && (
                                    <div className="summary-item">
                                        <Umbrella size={16} />
                                        <span>Leave: <strong>{selectedDay.leaves.length}</strong></span>
                                    </div>
                                )}
                                {selectedDay.log?.logStatus && (
                                    <Badge variant={selectedDay.log.logStatus === 'Approved' ? 'success' : 'warning'} size="sm">
                                        {selectedDay.log.logStatus}
                                    </Badge>
                                )}
                            </div>

                            {/* Leave Section */}
                            {selectedDay.leaves?.length > 0 && (
                                <div className="day-modal-leaves">
                                    <h4 className="section-title">
                                        <Umbrella size={16} />
                                        Leave Details
                                    </h4>
                                    {selectedDay.leaves.map((leave, idx) => (
                                        <div key={idx} className="leave-entry">
                                            <div className="leave-entry-header">
                                                <div className="leave-type-name">
                                                    <Umbrella size={16} />
                                                    <span>{leave.leaveType}</span>
                                                </div>
                                                <Badge
                                                    variant={leave.status === 'approved' ? 'success' : leave.status === 'pending' ? 'warning' : 'error'}
                                                    size="sm"
                                                >
                                                    {leave.status}
                                                </Badge>
                                            </div>
                                            <div className="leave-details">
                                                <div className="leave-detail-row">
                                                    <Calendar size={14} />
                                                    <span>{leave.startDate} - {leave.endDate}</span>
                                                </div>
                                                {leave.reason && (
                                                    <div className="leave-detail-row">
                                                        <FileText size={14} />
                                                        <span>{leave.reason}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <div className="day-modal-projects">
                                {selectedDay.log?.projects?.length > 0 ? (
                                    selectedDay.log.projects.map((project, idx) => (
                                        <div key={idx} className="project-entry">
                                            <div className="project-entry-header">
                                                <div className="project-name">
                                                    <Briefcase size={16} />
                                                    <span>{project.project}</span>
                                                </div>
                                                <Badge variant="primary" size="sm">{project.hours}h</Badge>
                                            </div>
                                            {project.description && (
                                                <div className="project-description">
                                                    <FileText size={14} />
                                                    <p>{project.description}</p>
                                                </div>
                                            )}
                                        </div>
                                    ))
                                ) : (
                                    <div className="no-projects">
                                        <p>No project details available</p>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default MonthlyDashboardNew;
