import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    LayoutDashboard, Users, Calendar, FileText, DollarSign,
    ChevronRight, Activity, Settings
} from 'lucide-react';
import { GlassCard, Badge } from '../common';
import DailyLogs from './DailyLogs';
import EmployeeManagement from './EmployeeManagement';
import LeaveManagement from './LeaveManagement';
import Payroll from './Payroll';
import './AdminDashboardNew.css';

const ADMIN_SECTIONS = [
    {
        id: 'dailyLogs',
        label: 'Daily Logs',
        icon: Activity,
        description: 'View and manage employee activity logs'
    },
    {
        id: 'employee',
        label: 'Employees',
        icon: Users,
        description: 'Manage employee records and roles'
    },
    {
        id: 'leave',
        label: 'Leave Management',
        icon: Calendar,
        description: 'Review and approve leave requests'
    },
    {
        id: 'payroll',
        label: 'Payable Days',
        icon: DollarSign,
        description: 'Monthly payroll overview'
    },
];

const AdminDashboardNew = () => {
    const [activeSection, setActiveSection] = useState('dailyLogs');

    const renderContent = () => {
        switch (activeSection) {
            case 'dailyLogs':
                return <DailyLogs />;
            case 'employee':
                return <EmployeeManagement />;
            case 'leave':
                return <LeaveManagement />;
            case 'payroll':
                return <Payroll />;
            default:
                return <DailyLogs />;
        }
    };

    const activeItem = ADMIN_SECTIONS.find(s => s.id === activeSection);

    return (
        <div className="admin-new-container">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="admin-header"
            >
                <div className="admin-title-section">
                    <div className="admin-icon">
                        <Settings size={24} />
                    </div>
                    <div>
                        <h1>Admin Panel</h1>
                        <p>Manage your organization</p>
                    </div>
                </div>

                <Badge variant="primary" size="lg">
                    <LayoutDashboard size={16} />
                    Administrator
                </Badge>
            </motion.div>

            {/* Navigation Tabs */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="admin-tabs"
            >
                {ADMIN_SECTIONS.map((section, index) => {
                    const Icon = section.icon;
                    const isActive = activeSection === section.id;

                    return (
                        <motion.button
                            key={section.id}
                            className={`admin-tab ${isActive ? 'active' : ''}`}
                            onClick={() => setActiveSection(section.id)}
                            whileHover={{ y: -2 }}
                            whileTap={{ y: 0 }}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.05 * index }}
                        >
                            <div className="tab-icon">
                                <Icon size={20} />
                            </div>
                            <div className="tab-content">
                                <span className="tab-label">{section.label}</span>
                                <span className="tab-desc">{section.description}</span>
                            </div>
                            {isActive && (
                                <motion.div
                                    className="tab-indicator"
                                    layoutId="activeTab"
                                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                                />
                            )}
                        </motion.button>
                    );
                })}
            </motion.div>

            {/* Breadcrumb */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="admin-breadcrumb"
            >
                <span>Admin</span>
                <ChevronRight size={14} />
                <span className="current">{activeItem?.label}</span>
            </motion.div>

            {/* Content Area */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="admin-content"
            >
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeSection}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.2 }}
                        className="content-wrapper"
                    >
                        {renderContent()}
                    </motion.div>
                </AnimatePresence>
            </motion.div>
        </div>
    );
};

export default AdminDashboardNew;
