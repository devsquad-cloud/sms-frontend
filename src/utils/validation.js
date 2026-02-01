/**
 * Validation utility functions for form inputs
 */

/**
 * Validate email format
 */
export const validateEmail = (email) => {
    if (!email) {
        return { isValid: false, message: 'Email is required' };
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return { isValid: false, message: 'Invalid email format' };
    }
    return { isValid: true, message: 'Email is valid' };
};

/**
 * Validate phone format
 */
export const validatePhone = (phone) => {
    if (!phone) return { isValid: true }; // Optional if not required
    const phoneRegex = /^\+?[\d\s-]{10,}$/;
    if (!phoneRegex.test(phone)) {
        return { isValid: false, message: 'Invalid phone format (min 10 digits)' };
    }
    return { isValid: true };
};

/**
 * Validate date format (YYYY-MM-DD)
 */
export const validateDate = (date, fieldName = 'Date') => {
    if (!date) return { isValid: true };
    const d = new Date(date);
    if (isNaN(d.getTime())) {
        return { isValid: false, message: `${fieldName} is an invalid date` };
    }
    return { isValid: true };
};

/**
 * Validate required field
 */
export const validateRequired = (value, fieldName = 'Field') => {
    if (value === null || value === undefined || value === '') {
        return { isValid: false, message: `${fieldName} is required` };
    }
    return { isValid: true, message: `${fieldName} is valid` };
};

/**
 * Validate number range
 */
export const validateNumberRange = (value, min, max, fieldName = 'Value') => {
    const num = Number(value);
    if (isNaN(num)) {
        return { isValid: false, message: `${fieldName} must be a number` };
    }
    if (num < min || num > max) {
        return { isValid: false, message: `${fieldName} must be between ${min} and ${max}` };
    }
    return { isValid: true, message: `${fieldName} is valid` };
};

/**
 * Validate name (letters, spaces, hyphens only)
 */
export const validateName = (name) => {
    if (!name) {
        return { isValid: false, message: 'Name is required' };
    }
    if (name.length < 2) {
        return { isValid: false, message: 'Name must be at least 2 characters long' };
    }
    const nameRegex = /^[a-zA-Z\s-]+$/;
    if (!nameRegex.test(name)) {
        return { isValid: false, message: 'Name can only contain letters, spaces, and hyphens' };
    }
    return { isValid: true, message: 'Name is valid' };
};

/**
 * Sanitize text input to prevent XSS
 */
export const sanitizeText = (text) => {
    if (typeof text !== 'string') return text;
    return text
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;')
        .replace(/\//g, '&#x2F;');
};

/**
 * Validate form data
 */
export const validateForm = (data, rules) => {
    const errors = {};
    let isValid = true;

    Object.keys(rules).forEach(field => {
        const rule = rules[field];
        const value = data[field];

        if (rule.required) {
            const result = validateRequired(value, rule.label || field);
            if (!result.isValid) {
                errors[field] = result.message;
                isValid = false;
                return;
            }
        }

        if (!value && !rule.required) return;

        if (rule.type === 'email') {
            const result = validateEmail(value);
            if (!result.isValid) {
                errors[field] = result.message;
                isValid = false;
            }
        }

        if (rule.type === 'phone') {
            const result = validatePhone(value);
            if (!result.isValid) {
                errors[field] = result.message;
                isValid = false;
            }
        }

        if (rule.type === 'date') {
            const result = validateDate(value, rule.label || field);
            if (!result.isValid) {
                errors[field] = result.message;
                isValid = false;
            }
        }

        if (rule.type === 'number' && rule.min !== undefined && rule.max !== undefined) {
            const result = validateNumberRange(value, rule.min, rule.max, rule.label || field);
            if (!result.isValid) {
                errors[field] = result.message;
                isValid = false;
            }
        }

        if (rule.type === 'name') {
            const result = validateName(value);
            if (!result.isValid) {
                errors[field] = result.message;
                isValid = false;
            }
        }

        if (rule.custom && typeof rule.custom === 'function') {
            const result = rule.custom(value);
            if (!result.isValid) {
                errors[field] = result.message;
                isValid = false;
            }
        }
    });

    return { isValid, errors };
};
