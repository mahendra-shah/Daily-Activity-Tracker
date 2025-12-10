import React, { useState, useEffect, createContext, useContext, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    CheckCircle2, XCircle, AlertTriangle, Info, Loader2,
    Bell, Zap, Send, Save, Calendar, Clock, X
} from 'lucide-react';
import './PseudoIsland.css';

// Context for Pseudo Island
const PseudoIslandContext = createContext(null);

// Notification types with their configurations
const NOTIFICATION_TYPES = {
    success: {
        icon: CheckCircle2,
        color: '#10B981',
        bgColor: 'rgba(16, 185, 129, 0.15)',
        borderColor: 'rgba(16, 185, 129, 0.3)',
    },
    error: {
        icon: XCircle,
        color: '#EF4444',
        bgColor: 'rgba(239, 68, 68, 0.15)',
        borderColor: 'rgba(239, 68, 68, 0.3)',
    },
    warning: {
        icon: AlertTriangle,
        color: '#F59E0B',
        bgColor: 'rgba(245, 158, 11, 0.15)',
        borderColor: 'rgba(245, 158, 11, 0.3)',
    },
    info: {
        icon: Info,
        color: '#3B82F6',
        bgColor: 'rgba(59, 130, 246, 0.15)',
        borderColor: 'rgba(59, 130, 246, 0.3)',
    },
    loading: {
        icon: Loader2,
        color: '#8B5CF6',
        bgColor: 'rgba(139, 92, 246, 0.15)',
        borderColor: 'rgba(139, 92, 246, 0.3)',
    },
    notification: {
        icon: Bell,
        color: '#f3604a',
        bgColor: 'rgba(243, 96, 74, 0.15)',
        borderColor: 'rgba(243, 96, 74, 0.3)',
    },
};

// Provider Component
export const PseudoIslandProvider = ({ children }) => {
    const [notifications, setNotifications] = useState([]);
    const [isExpanded, setIsExpanded] = useState(false);
    const [currentNotification, setCurrentNotification] = useState(null);
    const timeoutRef = React.useRef(null);

    // Clear any existing timeout
    const clearAutoHideTimeout = useCallback(() => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }
    }, []);

    const dismiss = useCallback((id) => {
        clearAutoHideTimeout();
        setCurrentNotification((current) => {
            if (current?.id === id) {
                setIsExpanded(false);
                // Clear notification after animation
                setTimeout(() => {
                    setCurrentNotification(null);
                }, 300);
                return current; // Will be cleared by the setTimeout above
            }
            return current;
        });
    }, [clearAutoHideTimeout]);

    const show = useCallback((message, type = 'info', options = {}) => {
        // Clear any existing timeout from previous notification
        clearAutoHideTimeout();

        const id = Date.now() + Math.random();
        const notification = {
            id,
            message,
            type,
            duration: options.duration ?? 3000,
            icon: options.icon,
            title: options.title,
            action: options.action,
            actionLabel: options.actionLabel,
            persistent: options.persistent ?? false,
        };

        setCurrentNotification(notification);
        setIsExpanded(true);

        if (!notification.persistent && notification.duration > 0) {
            timeoutRef.current = setTimeout(() => {
                dismiss(id);
            }, notification.duration);
        }

        return id;
    }, [dismiss, clearAutoHideTimeout]);

    const dismissAll = useCallback(() => {
        clearAutoHideTimeout();
        setIsExpanded(false);
        setTimeout(() => {
            setCurrentNotification(null);
        }, 300);
    }, [clearAutoHideTimeout]);

    // Convenience methods
    const success = useCallback((message, options) => show(message, 'success', options), [show]);
    const error = useCallback((message, options) => show(message, 'error', options), [show]);
    const warning = useCallback((message, options) => show(message, 'warning', options), [show]);
    const info = useCallback((message, options) => show(message, 'info', options), [show]);
    const loading = useCallback((message, options) => show(message, 'loading', { ...options, persistent: true }), [show]);
    const notify = useCallback((message, options) => show(message, 'notification', options), [show]);

    const value = {
        show,
        dismiss,
        dismissAll,
        success,
        error,
        warning,
        info,
        loading,
        notify,
        currentNotification,
        isExpanded,
    };

    return (
        <PseudoIslandContext.Provider value={value}>
            {children}
            <PseudoIsland
                notification={currentNotification}
                isExpanded={isExpanded}
                onDismiss={() => currentNotification && dismiss(currentNotification.id)}
            />
        </PseudoIslandContext.Provider>
    );
};

// Hook to use Pseudo Island
export const usePseudoIsland = () => {
    const context = useContext(PseudoIslandContext);
    if (!context) {
        throw new Error('usePseudoIsland must be used within PseudoIslandProvider');
    }
    return context;
};

// The Pseudo Island Component
const PseudoIsland = ({ notification, isExpanded, onDismiss }) => {
    const config = notification ? NOTIFICATION_TYPES[notification.type] : null;
    const IconComponent = notification?.icon || config?.icon || Info;

    // Only render when there's an active notification
    if (!isExpanded || !notification) {
        return null;
    }

    return (
        <div className="pseudo-island-container">
            <AnimatePresence mode="wait">
                {/* Expanded State - Full notification */}
                <motion.div
                    key="expanded"
                    className={`pseudo-island pseudo-island-expanded ${notification.type}`}
                    initial={{
                        opacity: 0,
                        scale: 0.5,
                        y: -30,
                        width: 40,
                        height: 40,
                        borderRadius: 20
                    }}
                    animate={{
                        opacity: 1,
                        scale: 1,
                        y: 0,
                        width: 'auto',
                        height: 'auto',
                        borderRadius: 24
                    }}
                    exit={{
                        opacity: 0,
                        scale: 0.8,
                        y: -20,
                        width: 40,
                        height: 40,
                        borderRadius: 20
                    }}
                    transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 25,
                        mass: 0.8
                    }}
                    style={{
                        '--island-color': config?.color,
                        '--island-bg': config?.bgColor,
                        '--island-border': config?.borderColor,
                    }}
                    onClick={notification.persistent ? undefined : onDismiss}
                >
                    <motion.div
                        className="island-content"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.1 }}
                    >
                        <motion.div
                            className="island-icon"
                            initial={{ scale: 0, rotate: -180 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{
                                type: "spring",
                                stiffness: 500,
                                damping: 20,
                                delay: 0.05
                            }}
                        >
                            <IconComponent
                                size={20}
                                className={notification.type === 'loading' ? 'spinning' : ''}
                            />
                        </motion.div>

                        <div className="island-text">
                            {notification.title && (
                                <motion.span
                                    className="island-title"
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.15 }}
                                >
                                    {notification.title}
                                </motion.span>
                            )}
                            <motion.span
                                className="island-message"
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.1 }}
                            >
                                {notification.message}
                            </motion.span>
                        </div>

                        {notification.action && (
                            <motion.button
                                className="island-action"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    notification.action();
                                    onDismiss();
                                }}
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.2 }}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                {notification.actionLabel || 'Action'}
                            </motion.button>
                        )}

                        {!notification.persistent && (
                            <motion.button
                                className="island-close"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onDismiss();
                                }}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.2 }}
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                            >
                                <X size={14} />
                            </motion.button>
                        )}
                    </motion.div>

                    {/* Progress bar for timed notifications */}
                    {!notification.persistent && notification.duration > 0 && (
                        <motion.div
                            className="island-progress"
                            initial={{ scaleX: 1 }}
                            animate={{ scaleX: 0 }}
                            transition={{
                                duration: notification.duration / 2000,
                                ease: "linear"
                            }}
                        />
                    )}
                </motion.div>
            </AnimatePresence>
        </div>
    );
};

export default PseudoIsland;
