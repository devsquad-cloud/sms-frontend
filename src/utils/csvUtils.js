/**
 * Simple CSV parser for browsers
 * @param {string} text - CSV text content
 * @returns {Array<Object>} - Array of parsed objects
 */
export const parseCSV = (text) => {
    const lines = text.split('\n').filter(line => line.trim() !== '');
    if (lines.length === 0) return [];

    const headers = lines[0].split(',').map(h => h.trim().replace(/^["'](.+)["']$/, '$1'));
    const data = [];

    for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map(v => v.trim().replace(/^["'](.+)["']$/, '$1'));
        if (values.length === headers.length) {
            const obj = {};
            headers.forEach((header, index) => {
                obj[header] = values[index];
            });
            data.push(obj);
        }
    }

    return data;
};

/**
 * Validates and transforms imported student data
 */
export const validateStudentImport = (data) => {
    return data.map(item => ({
        name: item.name || '',
        email: item.email || '',
        password: item.password || 'Student@123', // Default password
        studentId: item.studentId || '',
        phone: item.phone || '',
        address: item.address || '',
        dob: item.dob || ''
    })).filter(s => s.name && s.email);
};

/**
 * Validates and transforms imported marks data
 */
export const validateMarksImport = (data, students) => {
    return data.map(item => {
        const student = students.find(s => s.studentId === item.studentId || s.email === item.studentId);
        return {
            studentId: student?.id,
            subject: item.subject,
            score: parseInt(item.score),
            total: parseInt(item.total || 100)
        };
    }).filter(m => m.studentId && m.subject && !isNaN(m.score));
};
