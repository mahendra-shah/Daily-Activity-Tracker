import React, { useState, useEffect, useCallback, useContext, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Search,
    LayoutDashboard,
    ClipboardList,
    Calendar,
    History,
    Zap,
    Shield,
    Sun,
    Moon,
    LogOut,
    Command,
    ArrowRight,
} from 'lucide-react';
import { LoginContext } from '../../Context/LoginContext';
import { useTheme } from '../../../contexts/ThemeContext';
import './CommandPalette.css';

const CommandPalette = () => {
    const navigate = useNavigate();
    const { isAdmin, setEmail } = useContext(LoginContext);
    const { isDark, toggleTheme } = useTheme();

    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [selectedIndex, setSelectedIndex] = useState(0);
    const inputRef = useRef(null);

    const commands = [
        {
            id: 'dashboard',
            label: 'Go to Dashboard',
            description: 'View your monthly activity dashboard',
            icon: LayoutDashboard,
            shortcut: '⌘D',
            action: () => navigate('/monthly-activity-dashboard'),
            category: 'Navigation',
        },
        {
            id: 'activity',
            label: 'Activity Tracker',
            description: 'Log your daily work activities',
            icon: ClipboardList,
            shortcut: '⌘A',
            action: () => navigate('/activity-tracker'),
            category: 'Navigation',
        },
        {
            id: 'leave',
            label: 'Apply Leave',
            description: 'Submit a new leave application',
            icon: Calendar,
            shortcut: '⌘L',
            action: () => navigate('/leave-application'),
            category: 'Navigation',
        },
        {
            id: 'history',
            label: 'Leave History',
            description: 'View your leave records',
            icon: History,
            shortcut: '⌘H',
            action: () => navigate('/leave-history'),
            category: 'Navigation',
        },
        ...(isAdmin ? [
            {
                id: 'compoff',
                label: 'Comp-Off Application',
                description: 'Apply compensatory leave for team',
                icon: Zap,
                shortcut: '⌘C',
                action: () => navigate('/comp-off-application'),
                category: 'Manager',
            },
            {
                id: 'admin',
                label: 'Admin Panel',
                description: 'Access administration tools',
                icon: Shield,
                shortcut: '⌘P',
                action: () => navigate('/admin'),
                category: 'Admin',
            },
        ] : []),
        {
            id: 'theme',
            label: isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode',
            description: 'Toggle color theme',
            icon: isDark ? Sun : Moon,
            shortcut: '⌘⇧D',
            action: toggleTheme,
            category: 'Settings',
        },
        {
            id: 'logout',
            label: 'Logout',
            description: 'Sign out of your account',
            icon: LogOut,
            action: () => {
                localStorage.clear();
                sessionStorage.clear();
                setEmail('');
                navigate('/');
            },
            category: 'Account',
        },
    ];

    // Filter commands based on search
    const filteredCommands = commands.filter(cmd =>
        cmd.label.toLowerCase().includes(search.toLowerCase()) ||
        cmd.description.toLowerCase().includes(search.toLowerCase()) ||
        cmd.category.toLowerCase().includes(search.toLowerCase())
    );

    // Group by category
    const groupedCommands = filteredCommands.reduce((acc, cmd) => {
        if (!acc[cmd.category]) acc[cmd.category] = [];
        acc[cmd.category].push(cmd);
        return acc;
    }, {});

    // Keyboard handler
    const handleKeyDown = useCallback((e) => {
        // Open command palette with / or Cmd+K
        if ((e.key === '/' && !isOpen && document.activeElement.tagName !== 'INPUT') ||
            (e.key === 'k' && (e.metaKey || e.ctrlKey))) {
            e.preventDefault();
            setIsOpen(true);
            setSearch('');
            setSelectedIndex(0);
            return;
        }

        // Close with Escape
        if (e.key === 'Escape' && isOpen) {
            setIsOpen(false);
            return;
        }

        // Navigate with arrows
        if (isOpen) {
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIndex(prev =>
                    prev < filteredCommands.length - 1 ? prev + 1 : 0
                );
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIndex(prev =>
                    prev > 0 ? prev - 1 : filteredCommands.length - 1
                );
            } else if (e.key === 'Enter' && filteredCommands[selectedIndex]) {
                e.preventDefault();
                filteredCommands[selectedIndex].action();
                setIsOpen(false);
            }
        }

        // Direct shortcuts when palette is closed
        if (!isOpen && (e.metaKey || e.ctrlKey)) {
            const shortcutMap = {
                d: () => navigate('/monthly-activity-dashboard'),
                a: () => navigate('/activity-tracker'),
                l: () => navigate('/leave-application'),
                h: () => navigate('/leave-history'),
            };

            if (e.shiftKey && e.key.toLowerCase() === 'd') {
                e.preventDefault();
                toggleTheme();
                return;
            }

            if (shortcutMap[e.key.toLowerCase()]) {
                e.preventDefault();
                shortcutMap[e.key.toLowerCase()]();
            }
        }
    }, [isOpen, filteredCommands, selectedIndex, navigate, toggleTheme]);

    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleKeyDown]);

    useEffect(() => {
        if (isOpen && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isOpen]);

    useEffect(() => {
        setSelectedIndex(0);
    }, [search]);

    let flatIndex = -1;

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    className="command-overlay"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setIsOpen(false)}
                >
                    <motion.div
                        className="command-palette glass"
                        initial={{ opacity: 0, scale: 0.95, y: -20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -20 }}
                        transition={{ duration: 0.15 }}
                        onClick={e => e.stopPropagation()}
                    >
                        {/* Search Input */}
                        <div className="command-header">
                            <Search size={18} className="command-search-icon" />
                            <input
                                ref={inputRef}
                                type="text"
                                className="command-input"
                                placeholder="Type a command or search..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                            <kbd className="command-esc">ESC</kbd>
                        </div>

                        {/* Commands List */}
                        <div className="command-list">
                            {Object.entries(groupedCommands).map(([category, cmds]) => (
                                <div key={category} className="command-group">
                                    <div className="command-category">{category}</div>
                                    {cmds.map((cmd) => {
                                        flatIndex++;
                                        const currentIndex = flatIndex;
                                        return (
                                            <button
                                                key={cmd.id}
                                                className={`command-item ${selectedIndex === currentIndex ? 'selected' : ''}`}
                                                onClick={() => {
                                                    cmd.action();
                                                    setIsOpen(false);
                                                }}
                                                onMouseEnter={() => setSelectedIndex(currentIndex)}
                                            >
                                                <div className="command-item-left">
                                                    <cmd.icon size={18} className="command-icon" />
                                                    <div className="command-text">
                                                        <span className="command-label">{cmd.label}</span>
                                                        <span className="command-desc">{cmd.description}</span>
                                                    </div>
                                                </div>
                                                {cmd.shortcut && (
                                                    <kbd className="command-shortcut">{cmd.shortcut}</kbd>
                                                )}
                                                <ArrowRight size={14} className="command-arrow" />
                                            </button>
                                        );
                                    })}
                                </div>
                            ))}

                            {filteredCommands.length === 0 && (
                                <div className="command-empty">
                                    <p>No commands found</p>
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="command-footer">
                            <span><kbd>↑↓</kbd> to navigate</span>
                            <span><kbd>↵</kbd> to select</span>
                            <span><kbd>esc</kbd> to close</span>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default CommandPalette;
