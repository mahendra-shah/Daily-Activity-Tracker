import React, { useState, useEffect, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Gift, Calendar, Clock, FileText, Send, ChevronDown,
    AlertCircle, CheckCircle2, Info, Users, Search
} from 'lucide-react';
import { GlassCard, Button, Badge } from '../common';
import { LoginContext } from '../Context/LoginContext';
import { LoadingContext } from '../Context/LoadingContext';
import { usePseudoIsland } from '../PseudoIsland/PseudoIsland';
import { extractEmailFromGoogleToken } from '../../utils/verifyGoogleToken';
import './CompOffNew.css';

const CompOffNew = () => {
    const { userData, refreshLeaveData } = useContext(LoginContext);
    const { setIsLoading } = useContext(LoadingContext);
    const { show: showIsland } = usePseudoIsland();
    const googleTokenPayload = extractEmailFromGoogleToken(localStorage.getItem('jwtToken'));
    const managerEmail = googleTokenPayload?.email;

    const [emailList, setEmailList] = useState([]);
    const [filteredEmails, setFilteredEmails] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [showDropdown, setShowDropdown] = useState(false);

    const getTodayDate = () => {
        return new Date().toISOString().split('T')[0];
    };

    const [formData, setFormData] = useState({
        userEmail: '',
        reasonForLeave: '',
        startDate: getTodayDate(),
        endDate: getTodayDate(),
        durationType: '',
        halfDayStatus: '',
    });

    const [isSubmitting, setIsSubmitting] = useState(false);

    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

    // Fetch team emails
    useEffect(() => {
        const fetchEmails = async () => {
            try {
                const response = await fetch(
                    `${API_BASE_URL}/employeeSheetRecords?sheet=pncdata`
                );
                const result = await response.json();
                if (result.success) {
                    const emails = result.data
                        .map((item) => item['Team ID'])
                        .filter((email) => email)
                        .sort((a, b) => a.localeCompare(b));
                    setEmailList(emails);
                    setFilteredEmails(emails);
                }
            } catch (error) {
                console.error('Error fetching emails:', error);
                showIsland('Failed to load team members', 'error', { icon: AlertCircle });
            }
        };
        fetchEmails();
    }, [API_BASE_URL]);

    // Filter emails based on search
    useEffect(() => {
        if (searchQuery) {
            const filtered = emailList.filter(email =>
                email.toLowerCase().includes(searchQuery.toLowerCase())
            );
            setFilteredEmails(filtered);
        } else {
            setFilteredEmails(emailList);
        }
    }, [searchQuery, emailList]);

    // Calculate number of days
    const calculateDays = () => {
        if (!formData.startDate || !formData.endDate) return 0;
        const start = new Date(formData.startDate);
        const end = new Date(formData.endDate);
        if (end < start) return 0;

        let count = 0;
        const current = new Date(start);
        while (current <= end) {
            const day = current.getDay();
            if (day !== 0 && day !== 6) count++;
            current.setDate(current.getDate() + 1);
        }

        if (formData.durationType === 'Half Day') {
            return 0.5;
        }
        return count;
    };

    const numberOfDays = calculateDays();

    const canSubmit = formData.userEmail &&
        formData.reasonForLeave.trim().length >= 10 &&
        formData.startDate &&
        formData.endDate &&
        formData.durationType &&
        (formData.durationType !== 'Half Day' || formData.halfDayStatus) &&
        numberOfDays > 0;

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!canSubmit) {
            showIsland('Please fill all required fields', 'error', { icon: AlertCircle });
            return;
        }

        setIsSubmitting(true);
        setIsLoading(true);

        try {
            const payload = {
                leaveType: 'Compensatory Leave',
                userEmail: formData.userEmail,
                reasonForLeave: formData.reasonForLeave.trim(),
                startDate: formData.startDate,
                endDate: formData.durationType === 'Half Day' ? formData.startDate : formData.endDate,
                durationType: formData.durationType,
                halfDayStatus: formData.halfDayStatus || null,
                status: 'pending',
                appliedBy: managerEmail,
                appliedOn: new Date().toISOString(),
                numberOfDays
            };

            const response = await fetch(`${API_BASE_URL}/apply-leave`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (response.ok) {
                showIsland('🎉 Comp-off applied successfully!', 'success', { icon: CheckCircle2 });
                setFormData({
                    userEmail: '',
                    reasonForLeave: '',
                    startDate: getTodayDate(),
                    endDate: getTodayDate(),
                    durationType: '',
                    halfDayStatus: '',
                });
                setSearchQuery('');
                if (refreshLeaveData) await refreshLeaveData();
            } else {
                const error = await response.json();
                throw new Error(error.message || 'Failed to submit');
            }
        } catch (error) {
            console.error('Submit error:', error);
            showIsland(
                error.message || 'Failed to apply comp-off',
                'error',
                { icon: AlertCircle }
            );
        } finally {
            setIsSubmitting(false);
            setIsLoading(false);
        }
    };

    return (
        <div className="compoff-page">
            <div className="compoff-main">
                {/* Header */}
                <motion.header
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="compoff-header"
                >
                    <div className="header-left">
                        <div className="header-icon">
                            <Gift size={24} />
                        </div>
                        <div className="header-text">
                            <h1>Comp-Off Application</h1>
                            <p>Apply compensatory leave for team members</p>
                        </div>
                    </div>
                </motion.header>

                <form onSubmit={handleSubmit} className="compoff-form">
                    {/* Employee Selection */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                    >
                        <GlassCard className="form-section">
                            <div className="section-header">
                                <Users size={20} />
                                <h2>Select Employee</h2>
                            </div>

                            <div className="employee-search">
                                <div className="search-input-wrapper">
                                    <Search size={18} />
                                    <input
                                        type="text"
                                        placeholder="Search employee by email..."
                                        value={searchQuery}
                                        onChange={(e) => {
                                            setSearchQuery(e.target.value);
                                            setShowDropdown(true);
                                        }}
                                        onFocus={() => setShowDropdown(true)}
                                    />
                                    {formData.userEmail && (
                                        <Badge variant="success" size="sm" className="selected-badge">
                                            <CheckCircle2 size={12} />
                                            Selected
                                        </Badge>
                                    )}
                                </div>

                                <AnimatePresence>
                                    {showDropdown && filteredEmails.length > 0 && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            className="email-dropdown"
                                        >
                                            {filteredEmails.slice(0, 8).map((email) => (
                                                <div
                                                    key={email}
                                                    className={`email-option ${formData.userEmail === email ? 'selected' : ''}`}
                                                    onClick={() => {
                                                        setFormData(prev => ({ ...prev, userEmail: email }));
                                                        setSearchQuery(email);
                                                        setShowDropdown(false);
                                                    }}
                                                >
                                                    <span>{email}</span>
                                                    {formData.userEmail === email && <CheckCircle2 size={16} />}
                                                </div>
                                            ))}
                                            {filteredEmails.length > 8 && (
                                                <div className="more-results">
                                                    +{filteredEmails.length - 8} more results
                                                </div>
                                            )}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>

                            {formData.userEmail && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="selected-employee"
                                >
                                    <div className="employee-avatar">
                                        {formData.userEmail.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="employee-info">
                                        <span className="employee-email">{formData.userEmail}</span>
                                        <span className="employee-action">Will receive comp-off</span>
                                    </div>
                                </motion.div>
                            )}
                        </GlassCard>
                    </motion.div>

                    {/* Date Selection */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <GlassCard className="form-section">
                            <div className="section-header">
                                <Calendar size={20} />
                                <h2>Date & Duration</h2>
                            </div>

                            <div className="duration-type">
                                <label>Duration Type</label>
                                <div className="duration-options">
                                    {['Full Day', 'Half Day', 'Multiple Days'].map(type => (
                                        <button
                                            key={type}
                                            type="button"
                                            className={`duration-btn ${formData.durationType === type ? 'active' : ''}`}
                                            onClick={() => setFormData(prev => ({
                                                ...prev,
                                                durationType: type,
                                                halfDayStatus: '',
                                                endDate: type === 'Full Day' || type === 'Half Day' ? prev.startDate : prev.endDate
                                            }))}
                                        >
                                            {type}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {formData.durationType === 'Half Day' && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    className="half-day-options"
                                >
                                    <label>Select Half</label>
                                    <div className="half-options">
                                        {['First Half', 'Second Half'].map(half => (
                                            <button
                                                key={half}
                                                type="button"
                                                className={`half-btn ${formData.halfDayStatus === half ? 'active' : ''}`}
                                                onClick={() => setFormData(prev => ({ ...prev, halfDayStatus: half }))}
                                            >
                                                {half}
                                            </button>
                                        ))}
                                    </div>
                                </motion.div>
                            )}

                            <div className="date-inputs">
                                <div className="date-field">
                                    <label>Start Date</label>
                                    <input
                                        type="date"
                                        value={formData.startDate}
                                        onChange={(e) => setFormData(prev => ({
                                            ...prev,
                                            startDate: e.target.value,
                                            endDate: formData.durationType !== 'Multiple Days' ? e.target.value : prev.endDate
                                        }))}
                                        max={getTodayDate()}
                                        className="date-input"
                                    />
                                </div>

                                {formData.durationType === 'Multiple Days' && (
                                    <>
                                        <div className="date-separator">to</div>
                                        <div className="date-field">
                                            <label>End Date</label>
                                            <input
                                                type="date"
                                                value={formData.endDate}
                                                onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
                                                min={formData.startDate}
                                                max={getTodayDate()}
                                                className="date-input"
                                            />
                                        </div>
                                    </>
                                )}
                            </div>

                            {numberOfDays > 0 && (
                                <div className="days-badge">
                                    <Clock size={16} />
                                    <span>{numberOfDays} {numberOfDays === 1 || numberOfDays === 0.5 ? 'day' : 'days'}</span>
                                </div>
                            )}
                        </GlassCard>
                    </motion.div>

                    {/* Reason */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                    >
                        <GlassCard className="form-section">
                            <div className="section-header">
                                <FileText size={20} />
                                <h2>Reason</h2>
                                <span className="char-count">{formData.reasonForLeave.length}/500</span>
                            </div>

                            <textarea
                                value={formData.reasonForLeave}
                                onChange={(e) => setFormData(prev => ({
                                    ...prev,
                                    reasonForLeave: e.target.value.slice(0, 500)
                                }))}
                                placeholder="Explain why this comp-off is being granted (e.g., worked on weekend for project deadline)..."
                                rows={4}
                                className="reason-input"
                            />

                            {formData.reasonForLeave.length > 0 && formData.reasonForLeave.length < 10 && (
                                <span className="validation-hint">
                                    <AlertCircle size={14} />
                                    At least 10 characters required
                                </span>
                            )}
                        </GlassCard>
                    </motion.div>

                    {/* Mobile Submit - only visible on small screens */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="submit-section mobile-only"
                    >
                        <GlassCard variant="filled" className="submit-card">
                            <div className="submit-info">
                                <div className="info-item">
                                    <span className="info-label">Employee</span>
                                    <span className="info-value">{formData.userEmail || '—'}</span>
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
                                {isSubmitting ? 'Submitting...' : 'Apply Comp-Off'}
                            </Button>
                        </GlassCard>
                    </motion.div>
                </form>
            </div>

            {/* Sidebar */}
            <aside className="compoff-sidebar">
                {/* Application Summary */}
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
                            <span className="summary-label">Employee</span>
                            <span className="summary-value">{formData.userEmail || '—'}</span>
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
                                        Ready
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
                        {isSubmitting ? 'Submitting...' : 'Apply Comp-Off'}
                    </Button>
                </motion.div>

                <div className="sidebar-section">
                    <h3 className="sidebar-title">
                        <Gift size={18} />
                        What is Comp Off?
                    </h3>
                    <div className="sidebar-content">
                        <p>Compensatory off is time off given to employees who have worked on holidays, weekends, or beyond regular hours.</p>
                    </div>
                </div>

                <div className="sidebar-section">
                    <h3 className="sidebar-title">
                        <Info size={18} />
                        Guidelines
                    </h3>
                    <div className="quick-info-list">
                        <div className="quick-info-item">
                            <span className="info-dot primary"></span>
                            <span>Comp off must be utilized within 30 days</span>
                        </div>
                        <div className="quick-info-item">
                            <span className="info-dot warning"></span>
                            <span>Apply within 7 days of extra work</span>
                        </div>
                        <div className="quick-info-item">
                            <span className="info-dot success"></span>
                            <span>Manager approval is mandatory</span>
                        </div>
                    </div>
                </div>

                <div className="sidebar-section">
                    <h3 className="sidebar-title">
                        <Users size={18} />
                        Applied By
                    </h3>
                    <div className="raised-by-info">
                        <div className="user-avatar">
                            {managerEmail?.charAt(0).toUpperCase()}
                        </div>
                        <span className="user-email">{managerEmail}</span>
                    </div>
                </div>
            </aside>
        </div>
    );
};

export default CompOffNew;
