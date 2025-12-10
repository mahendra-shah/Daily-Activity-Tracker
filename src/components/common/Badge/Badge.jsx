import React from 'react';
import './Badge.css';

const Badge = ({
    children,
    variant = 'default', // default, primary, success, warning, error, info
    size = 'md', // sm, md, lg
    dot = false,
    className = '',
    ...props
}) => {
    const classes = [
        'badge',
        `badge-${variant}`,
        `badge-${size}`,
        dot && 'badge-dot',
        className,
    ].filter(Boolean).join(' ');

    return (
        <span className={classes} {...props}>
            {dot && <span className="badge-dot-indicator" />}
            {children}
        </span>
    );
};

export default Badge;
