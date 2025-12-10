import React, { forwardRef } from 'react';
import { AlertCircle, CheckCircle, Eye, EyeOff } from 'lucide-react';
import './Input.css';

const Input = forwardRef(({
    label,
    type = 'text',
    placeholder,
    value,
    onChange,
    onBlur,
    error,
    success,
    helperText,
    disabled = false,
    required = false,
    icon: Icon,
    iconPosition = 'left',
    showPasswordToggle = false,
    size = 'md', // sm, md, lg
    fullWidth = false,
    className = '',
    id,
    name,
    ...props
}, ref) => {
    const [showPassword, setShowPassword] = React.useState(false);
    const inputId = id || name || `input-${Math.random().toString(36).substr(2, 9)}`;

    const inputType = type === 'password' && showPassword ? 'text' : type;

    const wrapperClasses = [
        'input-wrapper',
        fullWidth && 'input-full',
        className,
    ].filter(Boolean).join(' ');

    const inputClasses = [
        'input-field',
        `input-${size}`,
        Icon && iconPosition === 'left' && 'input-with-icon-left',
        Icon && iconPosition === 'right' && 'input-with-icon-right',
        (type === 'password' && showPasswordToggle) && 'input-with-toggle',
        error && 'input-error',
        success && 'input-success',
        disabled && 'input-disabled',
    ].filter(Boolean).join(' ');

    return (
        <div className={wrapperClasses}>
            {label && (
                <label htmlFor={inputId} className="input-label">
                    {label}
                    {required && <span className="input-required">*</span>}
                </label>
            )}

            <div className="input-container">
                {Icon && iconPosition === 'left' && (
                    <Icon className="input-icon input-icon-left" size={size === 'sm' ? 16 : 18} />
                )}

                <input
                    ref={ref}
                    id={inputId}
                    name={name}
                    type={inputType}
                    className={inputClasses}
                    placeholder={placeholder}
                    value={value}
                    onChange={onChange}
                    onBlur={onBlur}
                    disabled={disabled}
                    required={required}
                    {...props}
                />

                {Icon && iconPosition === 'right' && !showPasswordToggle && (
                    <Icon className="input-icon input-icon-right" size={size === 'sm' ? 16 : 18} />
                )}

                {type === 'password' && showPasswordToggle && (
                    <button
                        type="button"
                        className="input-toggle-password"
                        onClick={() => setShowPassword(!showPassword)}
                        tabIndex={-1}
                    >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                )}

                {error && (
                    <AlertCircle className="input-status-icon input-status-error" size={18} />
                )}

                {success && !error && (
                    <CheckCircle className="input-status-icon input-status-success" size={18} />
                )}
            </div>

            {(helperText || error) && (
                <span className={`input-helper ${error ? 'input-helper-error' : ''}`}>
                    {error || helperText}
                </span>
            )}
        </div>
    );
});

Input.displayName = 'Input';

export default Input;
