import React from 'react';
import './Skeleton.css';

const Skeleton = ({
    variant = 'text', // text, circular, rectangular, rounded
    width,
    height,
    className = '',
    animation = 'shimmer', // shimmer, pulse, none
    ...props
}) => {
    const classes = [
        'skeleton',
        `skeleton-${variant}`,
        `skeleton-${animation}`,
        className,
    ].filter(Boolean).join(' ');

    const style = {
        width: width || (variant === 'text' ? '100%' : undefined),
        height: height || (variant === 'text' ? '1em' : undefined),
    };

    return <div className={classes} style={style} {...props} />;
};

// Preset components
Skeleton.Text = ({ lines = 1, gap = 8 }) => (
    <div className="skeleton-text-group" style={{ gap }}>
        {Array.from({ length: lines }).map((_, i) => (
            <Skeleton
                key={i}
                variant="text"
                width={i === lines - 1 && lines > 1 ? '70%' : '100%'}
            />
        ))}
    </div>
);

Skeleton.Avatar = ({ size = 40 }) => (
    <Skeleton variant="circular" width={size} height={size} />
);

Skeleton.Card = ({ height = 120 }) => (
    <Skeleton variant="rounded" width="100%" height={height} />
);

Skeleton.Button = ({ width = 100 }) => (
    <Skeleton variant="rounded" width={width} height={40} />
);

export default Skeleton;
