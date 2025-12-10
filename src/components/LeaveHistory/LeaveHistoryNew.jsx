import React, { useState, useContext, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Calendar, Clock, Filter, Search, Download, Eye,
    CheckCircle2, XCircle, Clock3, ChevronDown, ChevronRight,
    FileText, User, Building2, RefreshCw, AlertCircle
} from 'lucide-react';
import { GlassCard, Button, Badge, Input, Skeleton } from '../common';
import { LoginContext } from '../Context/LoginContext';
import { usePseudoIsland } from '../PseudoIsland/PseudoIsland';
import { extractEmailFromGoogleToken } from '../../utils/verifyGoogleToken';
import './LeaveHistoryNew.css';

const STATUS_CONFIG = {
    approved: { label: 'Approved', color: 'success', icon: CheckCircle2 },
    pending: { label: 'Pending', color: 'warning', icon: Clock3 },
    rejected: { label: 'Rejected', color: 'error', icon: XCircle },
};

const LeaveHistoryNew = () => {
    const { userData } = useContext(LoginContext);
    const { show: showIsland } = usePseudoIsland();
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

    const googleTokenPayload = extractEmailFromGoogleToken(localStorage.getItem('jwtToken'));
    const email = googleTokenPayload?.email || userData?.email || localStorage.getItem('email');
    const token = localStorage.getItem('jwtToken');

    const [activeTab, setActiveTab] = useState('personal');
    const [leaveHistory, setLeaveHistory] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [showFilters, setShowFilters] = useState(false);
    const [expandedId, setExpandedId] = useState(null);

    const isManager = userData?.role === 'manager' || userData?.role === 'admin';

    useEffect(() => {
        fetchLeaveHistory();
    }, [activeTab, email]);

    const fetchLeaveHistory = async () => {
        if (!email) return;
        setIsLoading(true);

        try {
            // Fetch all statuses
            const statuses = ['approved', 'pending', 'rejected'];
            const allLeaves = [];

            if (activeTab === 'personal') {
                for (const status of statuses) {
                    const response = await fetch(
                        `${API_BASE_URL}/leave-records?status=${status}&limit=50&page=1&flagHistoryOwn=true`,
                        {
                            method: "GET",
                            headers: {
                                Authorization: `Bearer ${token}`,
                            },
                        }
                    );
                    const data = await response.json();
                    const records = data[email]?.[status] || [];
                    allLeaves.push(...records.map((r, idx) => ({
                        ...r,
                        status,
                        // Use API's Id field, or create unique id
                        id: r.Id || `${status}-${idx}-${r.startDate}`
                    })));
                }
            } else {
                // Organization overview
                const response = await fetch(
                    `${API_BASE_URL}/leave-records?status=approved&limit=100&page=1&flagHistory=true`,
                    {
                        method: "GET",
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );
                const data = await response.json();
                // Flatten all employee records
                Object.entries(data).forEach(([userEmail, statuses]) => {
                    if (statuses?.approved) {
                        allLeaves.push(...statuses.approved.map((r, idx) => ({
                            ...r,
                            status: 'approved',
                            email: userEmail,
                            id: r.Id || `team-${userEmail}-${idx}-${r.startDate}`
                        })));
                    }
                });
            }

            setLeaveHistory(allLeaves);
        } catch (error) {
            console.error('Error fetching leave history:', error);
            showIsland('Failed to load leave history', 'error', { icon: AlertCircle });
            setLeaveHistory([]);
        } finally {
            setIsLoading(false);
        }
    };

    const filteredHistory = useMemo(() => {
        return leaveHistory.filter(leave => {
            const matchesSearch = searchQuery === '' ||
                leave.leaveType?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                leave.reason?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                leave.name?.toLowerCase().includes(searchQuery.toLowerCase());

            const matchesStatus = statusFilter === 'all' || leave.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [leaveHistory, searchQuery, statusFilter]);

    const stats = useMemo(() => {
        return {
            total: leaveHistory.length,
            approved: leaveHistory.filter(l => l.status === 'approved').length,
            pending: leaveHistory.filter(l => l.status === 'pending').length,
            rejected: leaveHistory.filter(l => l.status === 'rejected').length,
        };
    }, [leaveHistory]);

    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    return (
        <div className="history-new-container">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="history-header"
            >
                <div className="history-title-section">
                    <h1>Leave History</h1>
                    <p>View and track all leave applications</p>
                </div>

                <div className="history-actions">
                    <motion.button
                        className="refresh-btn"
                        onClick={fetchLeaveHistory}
                        disabled={isLoading}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        <RefreshCw size={18} className={isLoading ? 'spinning' : ''} />
                    </motion.button>
                </div>
            </motion.div>

            {/* Tabs */}
            {isManager && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="history-tabs"
                >
                    <button
                        className={`tab-btn ${activeTab === 'personal' ? 'active' : ''}`}
                        onClick={() => setActiveTab('personal')}
                    >
                        <User size={18} />
                        My Leaves
                    </button>
                    <button
                        className={`tab-btn ${activeTab === 'team' ? 'active' : ''}`}
                        onClick={() => setActiveTab('team')}
                    >
                        <Building2 size={18} />
                        Team Leaves
                    </button>
                </motion.div>
            )}

            {/* Stats */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="history-stats"
            >
                <GlassCard className="stat-item total" onClick={() => setStatusFilter('all')}>
                    <span className="stat-value">{stats.total}</span>
                    <span className="stat-label">Total</span>
                </GlassCard>
                <GlassCard
                    className={`stat-item approved ${statusFilter === 'approved' ? 'active' : ''}`}
                    onClick={() => setStatusFilter(statusFilter === 'approved' ? 'all' : 'approved')}
                >
                    <span className="stat-value">{stats.approved}</span>
                    <span className="stat-label">Approved</span>
                </GlassCard>
                <GlassCard
                    className={`stat-item pending ${statusFilter === 'pending' ? 'active' : ''}`}
                    onClick={() => setStatusFilter(statusFilter === 'pending' ? 'all' : 'pending')}
                >
                    <span className="stat-value">{stats.pending}</span>
                    <span className="stat-label">Pending</span>
                </GlassCard>
                <GlassCard
                    className={`stat-item rejected ${statusFilter === 'rejected' ? 'active' : ''}`}
                    onClick={() => setStatusFilter(statusFilter === 'rejected' ? 'all' : 'rejected')}
                >
                    <span className="stat-value">{stats.rejected}</span>
                    <span className="stat-label">Rejected</span>
                </GlassCard>
            </motion.div>

            {/* Search and Filters */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="search-filters"
            >
                <div className="search-box">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search by type, reason, or name..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                <button
                    className={`filter-btn ${showFilters ? 'active' : ''}`}
                    onClick={() => setShowFilters(!showFilters)}
                >
                    <Filter size={18} />
                    Filters
                    {statusFilter !== 'all' && <span className="filter-badge">1</span>}
                </button>
            </motion.div>

            <AnimatePresence>
                {showFilters && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="filter-panel"
                    >
                        <GlassCard>
                            <div className="filter-group">
                                <label>Status</label>
                                <div className="filter-options">
                                    {['all', 'approved', 'pending', 'rejected'].map(status => (
                                        <button
                                            key={status}
                                            className={`filter-option ${statusFilter === status ? 'active' : ''}`}
                                            onClick={() => setStatusFilter(status)}
                                        >
                                            {status === 'all' ? 'All' : STATUS_CONFIG[status]?.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </GlassCard>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Leave List */}
            <div className="leave-list">
                {isLoading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                        <Skeleton key={i} preset="card" height="100px" />
                    ))
                ) : filteredHistory.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="empty-state"
                    >
                        <GlassCard className="empty-card">
                            <Calendar size={48} className="empty-icon" />
                            <h3>No Leave Records</h3>
                            <p>
                                {searchQuery || statusFilter !== 'all'
                                    ? 'No leaves match your filters. Try adjusting your search.'
                                    : 'You have no leave history yet.'}
                            </p>
                        </GlassCard>
                    </motion.div>
                ) : (
                    <AnimatePresence>
                        {filteredHistory.map((leave, index) => {
                            const statusConfig = STATUS_CONFIG[leave.status] || STATUS_CONFIG.pending;
                            const StatusIcon = statusConfig.icon;
                            const isExpanded = expandedId === leave.id;

                            return (
                                <motion.div
                                    key={leave.id || index}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                    transition={{ delay: index * 0.05 }}
                                    layout
                                >
                                    <GlassCard
                                        className={`leave-card ${isExpanded ? 'expanded' : ''}`}
                                        onClick={() => setExpandedId(isExpanded ? null : leave.id)}
                                    >
                                        <div className="leave-main">
                                            <div className="leave-type-badge">
                                                <FileText size={18} />
                                                <span>{leave.leaveType || 'Leave'}</span>
                                            </div>

                                            <div className="leave-dates">
                                                <Calendar size={16} />
                                                <span>
                                                    {formatDate(leave.startDate)}
                                                    {leave.endDate !== leave.startDate && ` - ${formatDate(leave.endDate)}`}
                                                </span>
                                            </div>

                                            <div className="leave-days">
                                                <Clock size={16} />
                                                <span>{leave.leaveDuration || leave.numberOfDays || 1} day{(leave.leaveDuration || leave.numberOfDays || 1) !== 1 ? 's' : ''}</span>
                                            </div>

                                            <Badge variant={statusConfig.color} size="sm">
                                                <StatusIcon size={14} />
                                                {statusConfig.label}
                                            </Badge>

                                            <motion.div
                                                className="expand-icon"
                                                animate={{ rotate: isExpanded ? 90 : 0 }}
                                            >
                                                <ChevronRight size={18} />
                                            </motion.div>
                                        </div>

                                        {/* Reason Preview (collapsed view) */}
                                        {!isExpanded && (leave.reasonForLeave || leave.reason) && (
                                            <div className="leave-reason-preview">
                                                <span className="reason-label">Reason:</span>
                                                <span className="reason-text">
                                                    {(leave.reasonForLeave || leave.reason).slice(0, 80)}
                                                    {(leave.reasonForLeave || leave.reason).length > 80 && '...'}
                                                </span>
                                            </div>
                                        )}

                                        <AnimatePresence>
                                            {isExpanded && (
                                                <motion.div
                                                    initial={{ opacity: 0, height: 0 }}
                                                    animate={{ opacity: 1, height: 'auto' }}
                                                    exit={{ opacity: 0, height: 0 }}
                                                    className="leave-details"
                                                >
                                                    {activeTab === 'team' && leave.name && (
                                                        <div className="detail-row">
                                                            <span className="detail-label">Employee</span>
                                                            <span className="detail-value">{leave.name}</span>
                                                        </div>
                                                    )}
                                                    <div className="detail-row">
                                                        <span className="detail-label">Reason</span>
                                                        <span className="detail-value">
                                                            {leave.reasonForLeave || leave.reason || 'No reason provided'}
                                                        </span>
                                                    </div>
                                                    <div className="detail-row">
                                                        <span className="detail-label">Applied On</span>
                                                        <span className="detail-value">
                                                            {leave.appliedOn ? formatDate(leave.appliedOn) : 'N/A'}
                                                        </span>
                                                    </div>
                                                    {leave.reviewedBy && (
                                                        <div className="detail-row">
                                                            <span className="detail-label">Reviewed By</span>
                                                            <span className="detail-value">{leave.reviewedBy}</span>
                                                        </div>
                                                    )}
                                                    {leave.remarks && (
                                                        <div className="detail-row">
                                                            <span className="detail-label">Remarks</span>
                                                            <span className="detail-value">{leave.remarks}</span>
                                                        </div>
                                                    )}
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </GlassCard>
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                )}
            </div>
        </div>
    );
};

export default LeaveHistoryNew;
