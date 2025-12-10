import React, { useState, useContext, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Calendar, Clock, FileText, Send, ChevronDown,
    AlertCircle, CheckCircle2, Info, Umbrella, Palmtree,
    Stethoscope, Gift, Baby, Heart, Coffee, AlertTriangle, Loader2
} from 'lucide-react';
import { GlassCard, Button, Badge, Input } from '../common';
import { LoginContext } from '../Context/LoginContext';
import { LoadingContext } from '../Context/LoadingContext';
import { usePseudoIsland } from '../PseudoIsland/PseudoIsland';
import { extractEmailFromGoogleToken } from '../../utils/verifyGoogleToken';
import './LeavesNew.css';

// Icon mapping for leave types
const LEAVE_ICONS = {
    'Sick Leave': Stethoscope,
    'Casual Leave': Coffee,
    'Earned Leave': Palmtree,
    'Comp Off': Gift,
    'Maternity Leave': Baby,
    'Paternity Leave': Heart,
    'Bereavement Leave': Umbrella,
    'Loss of Pay': AlertTriangle,
    'default': Calendar
};

const LEAVE_COLORS = {
    'Sick Leave': '#ef4444',
    'Casual Leave': '#8b5cf6',
    'Earned Leave': '#22c55e',
    'Comp Off': '#f59e0b',
    'Maternity Leave': '#ec4899',
    'Paternity Leave': '#06b6d4',
    'Bereavement Leave': '#64748b',
    'Loss of Pay': '#dc2626',
    'default': '#6b7280'
};

const LeavesNew = () => {
    const { userData, leaveBalance, refreshLeaveData } = useContext(LoginContext);
    const { setIsLoading } = useContext(LoadingContext);
    const { show: showIsland } = usePseudoIsland();

    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const googleTokenPayload = extractEmailFromGoogleToken(localStorage.getItem('jwtToken'));
    const email = googleTokenPayload?.email || userData?.email || localStorage.getItem('email');
    const userName = userData?.name || localStorage.getItem('name') || 'User';

    const [leaveTypes, setLeaveTypes] = useState([]);
    const [leaveTypesLoading, setLeaveTypesLoading] = useState(true);
    const [leavePolicy, setLeavePolicy] = useState(null);
    const [leavePolicyLoading, setLeavePolicyLoading] = useState(true);
    const [selectedType, setSelectedType] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [reason, setReason] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showTypeSelector, setShowTypeSelector] = useState(false);

    // Fetch leave types from API
    useEffect(() => {
        const fetchLeaveTypes = async () => {
            setLeaveTypesLoading(true);
            try {
                const response = await fetch(`${API_BASE_URL}/employeeSheetRecords?sheet=leaveTypes`);
                const result = await response.json();

                if (result?.leaveTypes) {
                    const types = result.leaveTypes.map((type, index) => ({
                        id: type.toLowerCase().replace(/\s+/g, '-'),
                        label: type,
                        icon: LEAVE_ICONS[type] || LEAVE_ICONS['default'],
                        color: LEAVE_COLORS[type] || LEAVE_COLORS['default'],
                        description: getLeaveDescription(type)
                    }));
                    setLeaveTypes(types);
                }
            } catch (error) {
                console.error('Error fetching leave types:', error);
                showIsland('Failed to load leave types', 'error', { icon: AlertCircle });
                // Fallback leave types
                setLeaveTypes([
                    { id: 'sick', label: 'Sick Leave', icon: Stethoscope, color: '#ef4444', description: 'For health-related absences' },
                    { id: 'casual', label: 'Casual Leave', icon: Coffee, color: '#8b5cf6', description: 'For personal matters' },
                    { id: 'earned', label: 'Earned Leave', icon: Palmtree, color: '#22c55e', description: 'Pre-planned vacation time' },
                ]);
            } finally {
                setLeaveTypesLoading(false);
            }
        };
        fetchLeaveTypes();
    }, [API_BASE_URL]);

    // Fetch leave policy from API
    useEffect(() => {
        const fetchLeavePolicy = async () => {
            if (!email) return;
            setLeavePolicyLoading(true);
            try {
                const token = localStorage.getItem('jwtToken');
                const response = await fetch(`${API_BASE_URL}/employmentLeavePolicy`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });
                const result = await response.json();
                console.log('Leave Policy API Response:', result);
                console.log('Looking for email:', email);

                // Handle response format: { success: true, data: [ { userEmail, leaveRecords: [...] } ] }
                if (result.success && result.data) {
                    const userData = result.data.find(user => user.userEmail === email);
                    if (userData && userData.leaveRecords) {
                        // Transform leaveRecords array to object format for sidebar
                        const policyObj = {};
                        userData.leaveRecords.forEach(record => {
                            policyObj[record.leaveType] = {
                                allotted: record.leavesAllocated || 0,
                                booked: record.leavesTaken || 0,
                                balance: record.leaveLeft || 0
                            };
                        });
                        setLeavePolicy(policyObj);
                    }
                }
                // Alternative format: { email: { leaveType: { allotted, booked, balance } } }
                else if (result && result[email]) {
                    setLeavePolicy(result[email]);
                }
                // Fallback: check if result is the data directly
                else if (Array.isArray(result)) {
                    const userData = result.find(user => user.userEmail === email);
                    if (userData && userData.leaveRecords) {
                        const policyObj = {};
                        userData.leaveRecords.forEach(record => {
                            policyObj[record.leaveType] = {
                                allotted: record.leavesAllocated || 0,
                                booked: record.leavesTaken || 0,
                                balance: record.leaveLeft || 0
                            };
                        });
                        setLeavePolicy(policyObj);
                    }
                }
            } catch (error) {
                console.error('Error fetching leave policy:', error);
            } finally {
                setLeavePolicyLoading(false);
            }
        };
        fetchLeavePolicy();
    }, [API_BASE_URL, email]);

    const getLeaveDescription = (type) => {
        const descriptions = {
            'Sick Leave': 'For health-related absences',
            'Casual Leave': 'For personal matters',
            'Earned Leave': 'Pre-planned vacation time',
            'Comp Off': 'Compensatory off for extra work',
            'Maternity Leave': 'For expecting mothers',
            'Paternity Leave': 'For new fathers',
            'Bereavement Leave': 'For loss of family member',
            'Loss of Pay': 'Unpaid leave'
        };
        return descriptions[type] || 'Leave type';
    };

    const selectedLeaveType = leaveTypes.find(t => t.id === selectedType);

    // Calculate number of days
    const numberOfDays = useMemo(() => {
        if (!startDate || !endDate) return 0;
        const start = new Date(startDate);
        const end = new Date(endDate);
        if (end < start) return 0;

        let count = 0;
        const current = new Date(start);
        while (current <= end) {
            const day = current.getDay();
            if (day !== 0 && day !== 6) { // Exclude weekends
                count++;
            }
            current.setDate(current.getDate() + 1);
        }
        return count;
    }, [startDate, endDate]);

    const availableBalance = leaveBalance?.[selectedType] ?? 0;
    const isOverBalance = numberOfDays > availableBalance && selectedType !== 'compoff';

    const canSubmit = selectedType &&
        startDate &&
        endDate &&
        reason.trim().length >= 10 &&
        numberOfDays > 0 &&
        new Date(endDate) >= new Date(startDate);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!canSubmit) {
            showIsland('Please fill all required fields correctly', 'error', { icon: AlertCircle });
            return;
        }

        if (isOverBalance) {
            const proceed = window.confirm(
                `You're requesting ${numberOfDays} days but only have ${availableBalance} available. This may require approval. Continue?`
            );
            if (!proceed) return;
        }

        setIsSubmitting(true);
        setIsLoading(true);

        try {
            const payload = {
                email: email,
                name: userName,
                leaveType: selectedLeaveType?.label || selectedType,
                startDate,
                endDate,
                numberOfDays,
                reason: reason.trim(),
                status: 'pending',
                appliedOn: new Date().toISOString()
            };

            const response = await fetch(
                `${API_BASE_URL}/apply-leave`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload),
                }
            );

            if (response.ok) {
                showIsland('🎉 Leave application submitted!', 'success', { icon: CheckCircle2 });
                // Reset form
                setSelectedType('');
                setStartDate('');
                setEndDate('');
                setReason('');
                if (refreshLeaveData) {
                    await refreshLeaveData();
                }
            } else {
                const error = await response.json();
                throw new Error(error.message || 'Failed to submit');
            }
        } catch (error) {
            console.error('Submit error:', error);
            showIsland(
                error.message || 'Failed to submit leave application',
                'error',
                { icon: AlertCircle }
            );
        } finally {
            setIsSubmitting(false);
            setIsLoading(false);
        }
    };

    const today = new Date().toISOString().split('T')[0];

    return (
        <div className="leaves-page">
            <div className="leaves-main">
                {/* Header */}
                <motion.header
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="leaves-header"
                >
                    <div className="header-left">
                        <div className="header-icon">
                            <Palmtree size={24} />
                        </div>
                        <div className="header-text">
                            <h1>Apply for Leave</h1>
                            <p>Submit your leave request for approval</p>
                        </div>
                    </div>
                </motion.header>

                <form onSubmit={handleSubmit} className="leave-form">
                    {/* Leave Type Selection */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <GlassCard className="form-section">
                            <div className="section-header">
                                <FileText size={20} />
                                <h2>Leave Type</h2>
                                {leaveTypesLoading && <Loader2 size={16} className="spinning" />}
                            </div>

                            <div
                                className={`type-selector ${leaveTypesLoading ? 'loading' : ''}`}
                                onClick={() => !leaveTypesLoading && setShowTypeSelector(!showTypeSelector)}
                            >
                                {leaveTypesLoading ? (
                                    <span className="type-placeholder">Loading leave types...</span>
                                ) : selectedLeaveType ? (
                                    <div className="selected-type">
                                        <div
                                            className="type-icon"
                                            style={{ background: `${selectedLeaveType.color}20`, color: selectedLeaveType.color }}
                                        >
                                            <selectedLeaveType.icon size={20} />
                                        </div>
                                        <div className="type-info">
                                            <span className="type-label">{selectedLeaveType.label}</span>
                                            <span className="type-desc">{selectedLeaveType.description}</span>
                                        </div>
                                    </div>
                                ) : (
                                    <span className="type-placeholder">Select leave type...</span>
                                )}
                                <ChevronDown
                                    size={20}
                                    className={`chevron ${showTypeSelector ? 'open' : ''}`}
                                />
                            </div>

                            <AnimatePresence>
                                {showTypeSelector && !leaveTypesLoading && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="type-options"
                                    >
                                        {leaveTypes.map((type) => {
                                            // Get balance for this leave type
                                            const policyEntry = leavePolicy ? Object.entries(leavePolicy).find(([key]) =>
                                                key.toLowerCase().includes(type.id.toLowerCase()) ||
                                                type.label.toLowerCase().includes(key.toLowerCase())
                                            ) : null;
                                            const balance = policyEntry ? policyEntry[1].balance : null;

                                            return (
                                                <motion.div
                                                    key={type.id}
                                                    className={`type-option ${selectedType === type.id ? 'active' : ''}`}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setSelectedType(type.id);
                                                        setShowTypeSelector(false);
                                                    }}
                                                    whileHover={{ x: 4 }}
                                                >
                                                    <div
                                                        className="type-icon"
                                                        style={{ background: `${type.color}20`, color: type.color }}
                                                    >
                                                        <type.icon size={18} />
                                                    </div>
                                                    <div className="type-info">
                                                        <span className="type-label">{type.label}</span>
                                                        <span className="type-desc">{type.description}</span>
                                                    </div>
                                                    {balance !== null && (
                                                        <span className="type-balance" style={{ color: type.color }}>
                                                            {balance} left
                                                        </span>
                                                    )}
                                                    {selectedType === type.id && (
                                                        <CheckCircle2 size={18} className="check-icon" />
                                                    )}
                                                </motion.div>
                                            );
                                        })}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </GlassCard>
                    </motion.div>

                    {/* Date Selection */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                    >
                        <GlassCard className="form-section">
                            <div className="section-header">
                                <Calendar size={20} />
                                <h2>Date Range</h2>
                            </div>

                            <div className="date-inputs">
                                <div className="date-field">
                                    <label>Start Date</label>
                                    <input
                                        type="date"
                                        value={startDate}
                                        onChange={(e) => setStartDate(e.target.value)}
                                        min={today}
                                        className="date-input"
                                        required
                                    />
                                </div>

                                <div className="date-separator">
                                    <span>to</span>
                                </div>

                                <div className="date-field">
                                    <label>End Date</label>
                                    <input
                                        type="date"
                                        value={endDate}
                                        onChange={(e) => setEndDate(e.target.value)}
                                        min={startDate || today}
                                        className="date-input"
                                        required
                                    />
                                </div>
                            </div>

                            {numberOfDays > 0 && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="days-summary"
                                >
                                    <div className="days-count">
                                        <Clock size={18} />
                                        <span>{numberOfDays} working day{numberOfDays !== 1 ? 's' : ''}</span>
                                    </div>

                                    {isOverBalance && (
                                        <div className="balance-warning">
                                            <AlertTriangle size={16} />
                                            <span>Exceeds available balance ({availableBalance} days)</span>
                                        </div>
                                    )}
                                </motion.div>
                            )}
                        </GlassCard>
                    </motion.div>

                    {/* Reason */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                    >
                        <GlassCard className="form-section">
                            <div className="section-header">
                                <FileText size={20} />
                                <h2>Reason</h2>
                                <span className="char-count">{reason.length}/500</span>
                            </div>

                            <textarea
                                value={reason}
                                onChange={(e) => setReason(e.target.value.slice(0, 500))}
                                placeholder="Please provide a detailed reason for your leave request..."
                                rows={4}
                                className="reason-input"
                                required
                                minLength={10}
                            />

                            {reason.length > 0 && reason.length < 10 && (
                                <span className="validation-hint">
                                    <AlertCircle size={14} />
                                    At least 10 characters required
                                </span>
                            )}
                        </GlassCard>
                    </motion.div>

                    {/* Submit - Mobile only (desktop uses sidebar button) */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="submit-section mobile-only"
                    >
                        <GlassCard variant="filled" className="submit-card">
                            <div className="submit-info">
                                <div className="info-item">
                                    <span className="info-label">Leave Type</span>
                                    <span className="info-value">
                                        {selectedLeaveType?.label || '—'}
                                    </span>
                                </div>
                                <div className="info-item">
                                    <span className="info-label">Duration</span>
                                    <span className="info-value">
                                        {numberOfDays > 0 ? `${numberOfDays} day${numberOfDays !== 1 ? 's' : ''}` : '—'}
                                    </span>
                                </div>
                                <div className="info-item">
                                    <span className="info-label">Status</span>
                                    <span className="info-value">
                                        {canSubmit ? (
                                            <Badge variant="success" size="sm">
                                                <CheckCircle2 size={14} />
                                                Ready
                                            </Badge>
                                        ) : (
                                            <Badge variant="warning" size="sm">
                                                <AlertCircle size={14} />
                                                Incomplete
                                            </Badge>
                                        )}
                                    </span>
                                </div>
                            </div>

                            <Button
                                type="submit"
                                variant="primary"
                                size="lg"
                                disabled={!canSubmit || isSubmitting}
                                loading={isSubmitting}
                                className="submit-btn"
                            >
                                <Send size={20} />
                                {isSubmitting ? 'Submitting...' : 'Submit Application'}
                            </Button>
                        </GlassCard>
                    </motion.div>
                </form>
            </div>

            {/* Leave Balance Sidebar */}
            <aside className="leaves-sidebar">
                {/* Application Summary - shows current form status */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="sidebar-section application-summary"
                >
                    <h3 className="sidebar-title">
                        <Send size={18} />
                        Application Summary
                    </h3>
                    <div className="summary-list">
                        <div className="summary-item">
                            <span className="summary-label">Leave Type</span>
                            <span className="summary-value">
                                {selectedLeaveType?.label || '—'}
                            </span>
                        </div>
                        <div className="summary-item">
                            <span className="summary-label">Duration</span>
                            <span className="summary-value">
                                {numberOfDays > 0 ? `${numberOfDays} day${numberOfDays !== 1 ? 's' : ''}` : '—'}
                            </span>
                        </div>
                        <div className="summary-item">
                            <span className="summary-label">Status</span>
                            <span className="summary-value">
                                {canSubmit ? (
                                    <Badge variant="success" size="sm">
                                        <CheckCircle2 size={12} />
                                        Ready to Submit
                                    </Badge>
                                ) : (
                                    <Badge variant="warning" size="sm">
                                        <AlertCircle size={12} />
                                        Incomplete
                                    </Badge>
                                )}
                            </span>
                        </div>
                    </div>
                    <Button
                        type="button"
                        variant="primary"
                        size="md"
                        disabled={!canSubmit || isSubmitting}
                        loading={isSubmitting}
                        className="sidebar-submit-btn"
                        onClick={handleSubmit}
                    >
                        <Send size={18} />
                        {isSubmitting ? 'Submitting...' : 'Submit'}
                    </Button>
                </motion.div>

                <div className="sidebar-section">
                    <h3 className="sidebar-title">
                        <Calendar size={18} />
                        Leave Balance
                    </h3>
                    {leavePolicyLoading ? (
                        <div className="sidebar-loading">Loading...</div>
                    ) : leavePolicy ? (
                        <div className="leave-balance-list">
                            {Object.entries(leavePolicy).map(([type, data]) => {
                                const leaveType = leaveTypes.find(t =>
                                    t.label.toLowerCase().includes(type.toLowerCase()) ||
                                    type.toLowerCase().includes(t.id.toLowerCase())
                                );
                                const Icon = leaveType?.icon || Calendar;
                                const color = leaveType?.color || '#6b7280';
                                return (
                                    <div key={type} className="balance-item">
                                        <div className="balance-item-header">
                                            <div className="balance-icon-small" style={{ background: `${color}20`, color }}>
                                                <Icon size={14} />
                                            </div>
                                            <span className="balance-type">{leaveType?.label || type}</span>
                                        </div>
                                        <div className="balance-details">
                                            <div className="balance-row">
                                                <span>Allotted</span>
                                                <span className="balance-value">{data.allotted || 0}</span>
                                            </div>
                                            <div className="balance-row">
                                                <span>Used</span>
                                                <span className="balance-value used">{data.booked || 0}</span>
                                            </div>
                                            <div className="balance-row available">
                                                <span>Available</span>
                                                <span className="balance-value">{data.balance || 0}</span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="sidebar-empty">No leave policy data available</div>
                    )}
                </div>

                <div className="sidebar-section">
                    <h3 className="sidebar-title">
                        <Info size={18} />
                        Quick Info
                    </h3>
                    <div className="quick-info-list">
                        <div className="quick-info-item">
                            <span className="info-dot casual"></span>
                            <span>Casual leaves can be taken for personal work</span>
                        </div>
                        <div className="quick-info-item">
                            <span className="info-dot sick"></span>
                            <span>Sick leaves require medical certificate for 3+ days</span>
                        </div>
                        <div className="quick-info-item">
                            <span className="info-dot privilege"></span>
                            <span>Privilege leaves must be applied 7 days in advance</span>
                        </div>
                    </div>
                </div>
            </aside>
        </div>
    );
};

export default LeavesNew;
