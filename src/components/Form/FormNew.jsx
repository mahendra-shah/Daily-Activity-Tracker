import React, { useState, useContext, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Clock, Plus, Trash2, Save, Calendar, ChevronDown, X,
    AlertCircle, CheckCircle2, Info, Loader2,
    FileText, Briefcase
} from 'lucide-react';
import { GlassCard, Button, Badge } from '../common';
import { LoginContext } from '../Context/LoginContext';
import { LoadingContext } from '../Context/LoadingContext';
import { usePseudoIsland } from '../PseudoIsland/PseudoIsland';
import { extractEmailFromGoogleToken } from '../../utils/verifyGoogleToken';
import './FormNew.css';

const HOURS_OPTIONS = Array.from({ length: 25 }, (_, i) => i * 0.5).filter(h => h >= 0.5 && h <= 12);

const FormNew = () => {
    const { userData, refreshLeaveData } = useContext(LoginContext);
    const { setIsLoading } = useContext(LoadingContext);
    const { show: showIsland } = usePseudoIsland();

    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const googleTokenPayload = extractEmailFromGoogleToken(localStorage.getItem('jwtToken'));
    const email = googleTokenPayload?.email || userData?.email || localStorage.getItem('email');

    const userName = localStorage.getItem('name') || 'User';
    const userDepartment = localStorage.getItem('department') || '';

    const [date, setDate] = useState(() => {
        const today = new Date();
        return today.toISOString().split('T')[0];
    });

    const [entries, setEntries] = useState([
        { id: Date.now(), project: '', hours: 0, description: '' }
    ]);

    const [projects, setProjects] = useState([]);
    const [projectsLoading, setProjectsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [existingLog, setExistingLog] = useState(null);
    const [isLoadingLog, setIsLoadingLog] = useState(false);

    // Fetch projects from API
    useEffect(() => {
        const fetchProjects = async () => {
            setProjectsLoading(true);
            try {
                const response = await fetch(`${API_BASE_URL}/employees`);
                const data = await response.json();

                if (data?.data) {
                    const activeProjects = data.data
                        .filter(p => p.projectStatus === 'Active')
                        .map(p => ({
                            id: p.Id,
                            name: p.projectName,
                            department: p.department
                        }));

                    const today = new Date();
                    if (today.getDay() === 6) {
                        activeProjects.push({ id: 'spl', name: 'Saturday-Peer-Learning', department: 'All' });
                    }

                    if (!activeProjects.find(p => p.name === 'Ad-hoc tasks')) {
                        activeProjects.push({ id: 'adhoc', name: 'Ad-hoc tasks', department: 'All' });
                    }
                    if (!activeProjects.find(p => p.name === 'Others')) {
                        activeProjects.push({ id: 'others', name: 'Others', department: 'All' });
                    }

                    setProjects(activeProjects);
                }
            } catch (error) {
                console.error('Error fetching projects:', error);
                showIsland('Failed to load projects', 'error', { icon: AlertCircle });
                setProjects([
                    { id: 1, name: 'Meraki' },
                    { id: 2, name: 'Zuvy' },
                    { id: 3, name: 'Admissions' },
                    { id: 4, name: 'Operations' },
                    { id: 5, name: 'Ad-hoc tasks' },
                    { id: 6, name: 'Others' },
                ]);
            } finally {
                setProjectsLoading(false);
            }
        };
        fetchProjects();
    }, [API_BASE_URL]);

    const totalHours = entries.reduce((sum, entry) => sum + (parseFloat(entry.hours) || 0), 0);
    const isValidTotal = totalHours >= 0 && totalHours <= 12;
    const hasValidEntries = entries.every(entry =>
        entry.project && entry.hours > 0 && entry.description.trim().length >= 10
    );
    const canSubmit = hasValidEntries && isValidTotal && totalHours > 0;
    const projectCount = entries.filter(e => e.project).length;

    useEffect(() => {
        const checkExistingLog = async () => {
            if (!email || !date) return;

            setIsLoadingLog(true);
            try {
                const response = await fetch(
                    `${API_BASE_URL}/activity-tracker/${email}?date=${date}`
                );

                if (response.ok) {
                    const data = await response.json();
                    if (data && data.projects && data.projects.length > 0) {
                        setExistingLog(data);
                        const existingEntries = data.projects.map((project, index) => ({
                            id: Date.now() + index,
                            project: project.project,
                            hours: project.hours,
                            description: project.description || ''
                        }));
                        setEntries(existingEntries);
                    } else {
                        setExistingLog(null);
                        setEntries([{ id: Date.now(), project: '', hours: 0, description: '' }]);
                    }
                } else {
                    setExistingLog(null);
                    setEntries([{ id: Date.now(), project: '', hours: 0, description: '' }]);
                }
            } catch (error) {
                console.error('Error checking existing log:', error);
                setExistingLog(null);
            } finally {
                setIsLoadingLog(false);
            }
        };

        checkExistingLog();
    }, [date, email, API_BASE_URL]);

    const addEntry = useCallback(() => {
        if (entries.length >= 8) {
            showIsland('Maximum 8 entries allowed', 'warning', { icon: AlertCircle });
            return;
        }
        setEntries(prev => [...prev, { id: Date.now(), project: '', hours: 0, description: '' }]);
    }, [entries.length, showIsland]);

    const removeEntry = useCallback((id) => {
        if (entries.length === 1) {
            setEntries([{ id: Date.now(), project: '', hours: 0, description: '' }]);
            showIsland('Entry cleared', 'info');
            return;
        }
        setEntries(prev => prev.filter(entry => entry.id !== id));
        showIsland('Entry removed', 'info');
    }, [entries.length, showIsland]);

    const clearAllEntries = useCallback(() => {
        setEntries([{ id: Date.now(), project: '', hours: 0, description: '' }]);
        showIsland('All entries cleared', 'info');
    }, [showIsland]);

    const updateEntry = useCallback((id, field, value) => {
        setEntries(prev => prev.map(entry =>
            entry.id === id ? { ...entry, [field]: value } : entry
        ));
    }, []);

    const handleSubmit = async (e) => {
        e?.preventDefault();

        if (!canSubmit) {
            showIsland('Please fill all required fields', 'error', { icon: AlertCircle });
            return;
        }

        setIsSubmitting(true);
        setIsLoading(true);

        try {
            const payload = {
                email: email,
                date: date,
                projects: entries.map(entry => ({
                    project: entry.project,
                    hours: parseFloat(entry.hours),
                    description: entry.description.trim()
                })),
                totalHours: totalHours
            };

            const response = await fetch(
                `${API_BASE_URL}/activity-tracker`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload),
                }
            );

            if (response.ok) {
                showIsland(
                    existingLog ? '🎉 Activity updated!' : '🎉 Activity logged!',
                    'success',
                    { icon: CheckCircle2 }
                );
                setExistingLog({ ...payload });
                if (refreshLeaveData) await refreshLeaveData();
            } else {
                const error = await response.json();
                throw new Error(error.message || 'Failed to submit');
            }
        } catch (error) {
            console.error('Submit error:', error);
            showIsland(error.message || 'Failed to log activity', 'error', { icon: AlertCircle });
        } finally {
            setIsSubmitting(false);
            setIsLoading(false);
        }
    };

    const getDateStatus = () => {
        const today = new Date().toISOString().split('T')[0];
        if (date === today) return 'today';
        if (new Date(date) < new Date(today)) return 'past';
        return 'future';
    };

    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric'
        });
    };

    return (
        <div className="form-page">
            <div className="form-main">
                <motion.header
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="form-header"
                >
                    <div className="header-left">
                        <div className="header-icon">
                            <FileText size={24} />
                        </div>
                        <div className="header-text">
                            <h1>Activity Tracker</h1>
                            <p>Log your daily work</p>
                        </div>
                    </div>
                </motion.header>

                <form onSubmit={handleSubmit} className="activity-form">
                    {/* Date Section */}
                    <motion.section
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="form-section date-section"
                    >
                        <div className="section-label">
                            <Calendar size={18} />
                            <span>Date</span>
                        </div>

                        <div className="date-input-group">
                            <div className="date-picker">
                                <input
                                    type="date"
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                    max={new Date().toISOString().split('T')[0]}
                                />
                            </div>
                            <button
                                type="button"
                                className="today-btn"
                                onClick={() => setDate(new Date().toISOString().split('T')[0])}
                            >
                                Today
                            </button>
                        </div>

                        {existingLog && (
                            <div className="existing-badge">
                                <Info size={14} />
                                <span>Editing existing log</span>
                            </div>
                        )}

                        {isLoadingLog && (
                            <div className="loading-badge">
                                <Loader2 size={14} className="spin" />
                                <span>Loading...</span>
                            </div>
                        )}
                    </motion.section>

                    {/* Entries Section */}
                    <motion.section
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 }}
                        className="form-section entries-section"
                    >
                        <div className="section-label">
                            <Briefcase size={18} />
                            <span>Work Entries</span>
                            <div className={`hours-indicator ${totalHours >= 8 ? 'good' : !isValidTotal ? 'bad' : ''}`}>
                                <Clock size={14} />
                                {totalHours.toFixed(1)}/8h
                            </div>
                        </div>

                        <div className="entries-container">
                            <AnimatePresence mode="popLayout">
                                {entries.map((entry, index) => (
                                    <motion.div
                                        key={entry.id}
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.95, height: 0 }}
                                        layout
                                        className="entry-card"
                                    >
                                        <div className="entry-top">
                                            <span className="entry-num">{index + 1}</span>
                                            <button
                                                type="button"
                                                className="entry-remove"
                                                onClick={() => removeEntry(entry.id)}
                                            >
                                                <X size={14} />
                                            </button>
                                        </div>

                                        <div className="entry-fields">
                                            <div className="field-row">
                                                <div className="field project-field">
                                                    <label>Project</label>
                                                    <div className="select-wrap">
                                                        <select
                                                            value={entry.project}
                                                            onChange={(e) => updateEntry(entry.id, 'project', e.target.value)}
                                                            disabled={projectsLoading}
                                                        >
                                                            <option value="">{projectsLoading ? 'Loading...' : 'Select project'}</option>
                                                            {projects.map(p => (
                                                                <option key={p.id} value={p.name}>{p.name}</option>
                                                            ))}
                                                        </select>
                                                        <ChevronDown size={14} />
                                                    </div>
                                                </div>

                                                <div className="field hours-field">
                                                    <label>Hours</label>
                                                    <div className="select-wrap">
                                                        <select
                                                            value={entry.hours}
                                                            onChange={(e) => updateEntry(entry.id, 'hours', parseFloat(e.target.value))}
                                                        >
                                                            <option value={0}>0h</option>
                                                            {HOURS_OPTIONS.map(h => (
                                                                <option key={h} value={h}>{h}h</option>
                                                            ))}
                                                        </select>
                                                        <ChevronDown size={14} />
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="field">
                                                <label>
                                                    Description
                                                    <span className="char-ct">{entry.description.length}/500</span>
                                                </label>
                                                <textarea
                                                    value={entry.description}
                                                    onChange={(e) => updateEntry(entry.id, 'description', e.target.value.slice(0, 500))}
                                                    placeholder="What did you work on?"
                                                    rows={2}
                                                />
                                                {entry.description.length > 0 && entry.description.length < 10 && (
                                                    <span className="field-hint error">
                                                        <AlertCircle size={12} /> Min 10 characters
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>

                        <div className="entries-footer">
                            {entries.length < 8 && (
                                <button type="button" className="add-btn" onClick={addEntry}>
                                    <Plus size={16} />
                                    Add Entry
                                </button>
                            )}
                            {entries.length > 1 && (
                                <button type="button" className="clear-btn" onClick={clearAllEntries}>
                                    <Trash2 size={14} />
                                    Clear All
                                </button>
                            )}
                        </div>
                    </motion.section>

                    {/* Mobile Submit */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className="mobile-submit"
                    >
                        <Button
                            type="submit"
                            variant="primary"
                            size="lg"
                            disabled={!canSubmit || isSubmitting}
                            loading={isSubmitting}
                        >
                            <Save size={18} />
                            {isSubmitting ? 'Saving...' : existingLog ? 'Update' : 'Save'}
                        </Button>
                    </motion.div>
                </form>
            </div>

            {/* Desktop Sidebar */}
            <aside className="form-sidebar">
                <div className="sidebar-content">
                    <div className="summary-card">
                        <h3>Summary</h3>

                        <div className="summary-date">
                            <Calendar size={16} />
                            {formatDate(date)}
                        </div>

                        {userDepartment && (
                            <div className="summary-department">
                                <Briefcase size={16} />
                                <span>{userDepartment}</span>
                            </div>
                        )}

                        <div className="summary-grid">
                            <div className="summary-item">
                                <Clock size={22} />
                                <span className={`value ${totalHours >= 8 ? 'good' : ''}`}>
                                    {totalHours.toFixed(1)}h
                                </span>
                                <span className="label">Hours</span>
                            </div>
                            <div className="summary-item">
                                <Briefcase size={22} />
                                <span className="value">{projectCount}</span>
                                <span className="label">Projects</span>
                            </div>
                        </div>

                        <div className={`status-badge ${canSubmit ? 'ready' : 'incomplete'}`}>
                            {canSubmit ? (
                                <>
                                    <CheckCircle2 size={16} />
                                    Ready to submit
                                </>
                            ) : (
                                <>
                                    <AlertCircle size={16} />
                                    Incomplete
                                </>
                            )}
                        </div>

                        {existingLog && (
                            <div className="update-notice">
                                <Info size={14} />
                                Updating existing log
                            </div>
                        )}

                        <Button
                            type="button"
                            variant="primary"
                            size="lg"
                            disabled={!canSubmit || isSubmitting}
                            loading={isSubmitting}
                            onClick={handleSubmit}
                            className="sidebar-submit"
                        >
                            <Save size={18} />
                            {isSubmitting ? 'Saving...' : existingLog ? 'Update Log' : 'Save Activity'}
                        </Button>
                    </div>

                    <div className="sidebar-tips">
                        <h4>Quick Tips</h4>
                        <ul>
                            <li>Be specific in descriptions</li>
                            <li>Log at end of each day</li>
                            <li>8 hours is the daily target</li>
                        </ul>
                    </div>
                </div>
            </aside>
        </div>
    );
};

export default FormNew;
