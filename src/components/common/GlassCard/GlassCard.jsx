import React from 'react';
import { motion } from 'framer-motion';
import './GlassCard.css';

const GlassCard = ({
    children,
    variant = 'default', // default, elevated, bordered
    padding = 'md', // sm, md, lg, xl, none
    hover = false,
    onClick,
    className = '',
    animate = true,
    ...props
}) => {
    const classes = [
        'glass-card',
        `glass-card-${variant}`,
        `glass-card-p-${padding}`,
        hover && 'glass-card-hover',
        onClick && 'glass-card-clickable',
        className,
    ].filter(Boolean).join(' ');

    const CardWrapper = animate ? motion.div : 'div';

    const animationProps = animate ? {
        initial: { opacity: 0, y: 10 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.3 },
        whileHover: hover ? { y: -4, boxShadow: 'var(--shadow-card-hover)' } : {},
    } : {};

    return (
        <CardWrapper
            className={classes}
            onClick={onClick}
            {...animationProps}
            {...props}
        >
            {children}
        </CardWrapper>
    );
};

// Sub-components for structured content
GlassCard.Header = ({ children, className = '' }) => (
    <div className={`glass-card-header ${className}`}>
        {children}
    </div>
);

GlassCard.Title = ({ children, className = '' }) => (
    <h3 className={`glass-card-title ${className}`}>
        {children}
    </h3>
);

GlassCard.Subtitle = ({ children, className = '' }) => (
    <p className={`glass-card-subtitle ${className}`}>
        {children}
    </p>
);

GlassCard.Body = ({ children, className = '' }) => (
    <div className={`glass-card-body ${className}`}>
        {children}
    </div>
);

GlassCard.Footer = ({ children, className = '' }) => (
    <div className={`glass-card-footer ${className}`}>
        {children}
    </div>
);

export default GlassCard;
