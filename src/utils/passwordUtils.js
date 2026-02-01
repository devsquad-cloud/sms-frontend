import bcrypt from 'bcryptjs';

/**
 * Hash a password using bcrypt
 * @param {string} password - Plain text password
 * @returns {Promise<string>} Hashed password
 */
export const hashPassword = async (password) => {
    const salt = await bcrypt.genSalt(10);
    return await bcrypt.hash(password, salt);
};

/**
 * Compare a plain text password with a hashed password
 * @param {string} password - Plain text password
 * @param {string} hashedPassword - Hashed password
 * @returns {Promise<boolean>} True if passwords match
 */
export const comparePassword = async (password, hashedPassword) => {
    return await bcrypt.compare(password, hashedPassword);
};

/**
 * Validate password strength
 * @param {string} password - Password to validate
 * @returns {Object} Validation result with isValid and message
 */
export const validatePasswordStrength = (password) => {
    if (!password) {
        return { isValid: false, message: 'Password is required' };
    }

    if (password.length < 6) {
        return { isValid: false, message: 'Password must be at least 6 characters long' };
    }

    // Optional: Add more strength requirements
    // if (!/[A-Z]/.test(password)) {
    //     return { isValid: false, message: 'Password must contain at least one uppercase letter' };
    // }

    // if (!/[0-9]/.test(password)) {
    //     return { isValid: false, message: 'Password must contain at least one number' };
    // }

    return { isValid: true, message: 'Password is valid' };
};

/**
 * Synchronous hash for migration purposes (less secure but faster)
 * @param {string} password - Plain text password
 * @returns {string} Hashed password
 */
export const hashPasswordSync = (password) => {
    const salt = bcrypt.genSaltSync(10);
    return bcrypt.hashSync(password, salt);
};
