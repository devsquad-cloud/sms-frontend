import { hashPasswordSync, comparePassword } from './passwordUtils';
import { validateEmail, validateRequired, validateNumberRange, sanitizeText } from './validation';

const FEE_STRUCTURE = {
    'Class 1': 5000,
    'Class 2': 6000,
    'Class 3': 7000,
    'Class 4': 8000,
    'Class 5': 9000
};

const STORAGE_KEYS = {
    USERS: 'sms_users_v5',
    MARKS: 'sms_marks_v5',
    ATTENDANCE: 'sms_attendance_v5',
    ACTIVITIES: 'sms_activities_v5',
    MIGRATED: 'sms_migrated_v5'
};

// Helper: Generate a unique student ID
const generateStudentId = () => {
    const year = new Date().getFullYear();
    const random = Math.floor(100 + Math.random() * 900);
    return `STU-${year}-${random}`;
};

// Initial Seed Data
const INITIAL_USERS = [
    { id: '1', name: 'Admin User', email: 'admin@gmail.com', password: hashPasswordSync('admin123'), role: 'admin' },
    { id: '101', studentId: 'STU-2026-001', name: 'Alice Johnson', email: 'alice@gmail.com', password: hashPasswordSync('123456'), role: 'student', phone: '9876543210', address: '123 Maple St', dob: '2005-05-15', enrollmentDate: '2023-09-01' },
    { id: '102', studentId: 'STU-2026-002', name: 'Bob Smith', email: 'bob@gmail.com', password: hashPasswordSync('123456'), role: 'student', phone: '9876543211', address: '456 Oak Ave', dob: '2005-08-20', enrollmentDate: '2023-09-01' },
    { id: '103', studentId: 'STU-2026-003', name: 'Charlie Brown', email: 'charlie@gmail.com', password: hashPasswordSync('123456'), role: 'student' },
    { id: '104', studentId: 'STU-2026-004', name: 'Diana Prince', email: 'diana@gmail.com', password: hashPasswordSync('123456'), role: 'student' },
    { id: '105', studentId: 'STU-2026-005', name: 'Ethan Hunt', email: 'ethan@gmail.com', password: hashPasswordSync('123456'), role: 'student' },
    // Added 20 new students
    { id: '106', studentId: 'STU-2026-006', name: 'Liam Wilson', email: 'liam.wilson@gmail.com', password: hashPasswordSync('123456'), role: 'student', phone: '9876543212', address: '789 Pine Ln', dob: '2005-03-12', enrollmentDate: '2023-09-01' },
    { id: '107', studentId: 'STU-2026-007', name: 'Emma Davis', email: 'emma.davis@gmail.com', password: hashPasswordSync('123456'), role: 'student', phone: '9876543213', address: '101 Cedar Blvd', dob: '2005-07-22', enrollmentDate: '2023-09-01' },
    { id: '108', studentId: 'STU-2026-008', name: 'Noah Martinez', email: 'noah.martinez@gmail.com', password: hashPasswordSync('123456'), role: 'student', phone: '9876543214', address: '202 Birch Rd', dob: '2005-11-05', enrollmentDate: '2023-09-01' },
    { id: '109', studentId: 'STU-2026-009', name: 'Olivia Anderson', email: 'olivia.anderson@gmail.com', password: hashPasswordSync('123456'), role: 'student', phone: '9876543215', address: '303 Elm St', dob: '2005-01-30', enrollmentDate: '2023-09-01' },
    { id: '110', studentId: 'STU-2026-010', name: 'William Thomas', email: 'william.thomas@gmail.com', password: hashPasswordSync('123456'), role: 'student', phone: '9876543216', address: '404 Willow Way', dob: '2005-09-14', enrollmentDate: '2023-09-01' },
    { id: '111', studentId: 'STU-2026-011', name: 'Ava Taylor', email: 'ava.taylor@gmail.com', password: hashPasswordSync('123456'), role: 'student', phone: '9876543217', address: '505 Aspen Ct', dob: '2005-04-18', enrollmentDate: '2023-09-01' },
    { id: '112', studentId: 'STU-2026-012', name: 'James Moore', email: 'james.moore@gmail.com', password: hashPasswordSync('123456'), role: 'student', phone: '9876543218', address: '606 Spruce Dr', dob: '2005-12-25', enrollmentDate: '2023-09-01' },
    { id: '113', studentId: 'STU-2026-013', name: 'Sophia Jackson', email: 'sophia.jackson@gmail.com', password: hashPasswordSync('123456'), role: 'student', phone: '9876543219', address: '707 Chestnut Rd', dob: '2005-06-08', enrollmentDate: '2023-09-01' },
    { id: '114', studentId: 'STU-2026-014', name: 'Benjamin Martin', email: 'benjamin.martin@gmail.com', password: hashPasswordSync('123456'), role: 'student', phone: '9876543220', address: '808 Magnolia Ln', dob: '2005-02-17', enrollmentDate: '2023-09-01' },
    { id: '115', studentId: 'STU-2026-015', name: 'Isabella Lee', email: 'isabella.lee@gmail.com', password: hashPasswordSync('123456'), role: 'student', phone: '9876543221', address: '909 Sycamore St', dob: '2005-10-10', enrollmentDate: '2023-09-01' },
    { id: '116', studentId: 'STU-2026-016', name: 'Lucas Perez', email: 'lucas.perez@gmail.com', password: hashPasswordSync('123456'), role: 'student', phone: '9876543222', address: '111 Redwood Blvd', dob: '2005-05-05', enrollmentDate: '2023-09-01' },
    { id: '117', studentId: 'STU-2026-017', name: 'Mia Thompson', email: 'mia.thompson@gmail.com', password: hashPasswordSync('123456'), role: 'student', phone: '9876543223', address: '222 Cypress Ave', dob: '2005-08-29', enrollmentDate: '2023-09-01' },
    { id: '118', studentId: 'STU-2026-018', name: 'Henry White', email: 'henry.white@gmail.com', password: hashPasswordSync('123456'), role: 'student', phone: '9876543224', address: '333 Junipers Dr', dob: '2005-03-22', enrollmentDate: '2023-09-01' },
    { id: '119', studentId: 'STU-2026-019', name: 'Amelia Harris', email: 'amelia.harris@gmail.com', password: hashPasswordSync('123456'), role: 'student', phone: '9876543225', address: '444 Palm Way', dob: '2005-11-14', enrollmentDate: '2023-09-01' },
    { id: '120', studentId: 'STU-2026-020', name: 'Alexander Sanchez', email: 'alexander.sanchez@gmail.com', password: hashPasswordSync('123456'), role: 'student', phone: '9876543226', address: '555 Fir Ct', dob: '2005-01-05', enrollmentDate: '2023-09-01' },
    { id: '121', studentId: 'STU-2026-021', name: 'Harper Clark', email: 'harper.clark@gmail.com', password: hashPasswordSync('123456'), role: 'student', phone: '9876543227', address: '666 Sequoia Rd', dob: '2005-07-03', enrollmentDate: '2023-09-01' },
    { id: '122', studentId: 'STU-2026-022', name: 'Michael Ramirez', email: 'michael.ramirez@gmail.com', password: hashPasswordSync('123456'), role: 'student', phone: '9876543228', address: '777 Poplar Ln', dob: '2005-09-28', enrollmentDate: '2023-09-01' },
    { id: '123', studentId: 'STU-2026-023', name: 'Evelyn Lewis', email: 'evelyn.lewis@gmail.com', password: hashPasswordSync('123456'), role: 'student', phone: '9876543229', address: '888 Beech St', dob: '2005-02-11', enrollmentDate: '2023-09-01' },
    { id: '124', studentId: 'STU-2026-024', name: 'Daniel Robinson', email: 'daniel.robinson@gmail.com', password: hashPasswordSync('123456'), role: 'student', phone: '9876543230', address: '999 Ash Dr', dob: '2005-12-01', enrollmentDate: '2023-09-01' },
    { id: '125', studentId: 'STU-2026-025', name: 'Emily Walker', email: 'emily.walker@gmail.com', password: hashPasswordSync('123456'), role: 'student', phone: '9876543231', address: '123 Cherry Blvd', dob: '2005-06-19', enrollmentDate: '2023-09-01' },
].map(user => {
    if (user.role === 'student' && !user.studentClass) {
        // Assign random class 1-5
        const classNum = Math.floor(Math.random() * 5) + 1;
        return { ...user, studentClass: `Class ${classNum}` };
    }
    return user;
});

// ... (INITIAL_MARKS, INITIAL_ATTENDANCE, INITIAL_ACTIVITIES same as before)
const INITIAL_MARKS = [
    { id: 'm1', studentId: '101', subject: 'Mathematics', score: 95, total: 100 },
    { id: 'm2', studentId: '101', subject: 'Science', score: 88, total: 100 },
    { id: 'm3', studentId: '101', subject: 'English', score: 91, total: 100 },
    { id: 'm4', studentId: '101', subject: 'History', score: 85, total: 100 },
    { id: 'm5', studentId: '101', subject: 'Computer Science', score: 98, total: 100 },
    { id: 'm6', studentId: '102', subject: 'Mathematics', score: 76, total: 100 },
    { id: 'm7', studentId: '102', subject: 'Science', score: 82, total: 100 },
    { id: 'm8', studentId: '102', subject: 'English', score: 79, total: 100 },
    { id: 'm9', studentId: '102', subject: 'History', score: 88, total: 100 },
    { id: 'm10', studentId: '102', subject: 'Computer Science', score: 90, total: 100 },
];

const INITIAL_ATTENDANCE = [
    { id: 'a1', studentId: '101', month: 'January', present: 22, absent: 0, total: 22 },
    { id: 'a2', studentId: '101', month: 'February', present: 19, absent: 1, total: 20 },
    { id: 'a3', studentId: '101', month: 'March', present: 21, absent: 1, total: 22 },
];

const INITIAL_ACTIVITIES = [
    { id: 'act1', title: 'Exam Schedule Released', description: 'Exam schedule released for Sem 1', date: '2026-01-10', priority: 'high' },
    { id: 'act2', title: 'Holiday Announcement', description: 'Holiday on Friday due to festival', date: '2026-01-08', priority: 'medium' },
];

export const storage = {
    init: () => {
        if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
            localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(INITIAL_USERS));
        }
        if (!localStorage.getItem(STORAGE_KEYS.MARKS)) {
            localStorage.setItem(STORAGE_KEYS.MARKS, JSON.stringify(INITIAL_MARKS));
        }
        if (!localStorage.getItem(STORAGE_KEYS.ATTENDANCE)) {
            localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(INITIAL_ATTENDANCE));
        }
        if (!localStorage.getItem(STORAGE_KEYS.ACTIVITIES)) {
            localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(INITIAL_ACTIVITIES));
        }

        // Migration: Ensure all students have a class
        const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
        let changed = false;
        const updatedUsers = users.map(u => {
            if (u.role === 'student' && !u.studentClass) {
                u.studentClass = `Class ${Math.floor(Math.random() * 5) + 1}`;
                changed = true;
            }
            return u;
        });
        if (changed) {
            localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(updatedUsers));
        }

        // Migration: Deduplicate marks (keep latest)
        const allMarks = JSON.parse(localStorage.getItem(STORAGE_KEYS.MARKS) || '[]');
        const uniqueMarks = [];
        const seen = new Set();
        // Process in reverse to keep latest (assuming newer ones are at the end)
        for (let i = allMarks.length - 1; i >= 0; i--) {
            const m = allMarks[i];
            const key = `${m.studentId}_${m.subject}`;
            if (!seen.has(key)) {
                seen.add(key);
                uniqueMarks.unshift(m); // Add to front to maintain order
            }
        }
        if (uniqueMarks.length !== allMarks.length) {
            localStorage.setItem(STORAGE_KEYS.MARKS, JSON.stringify(uniqueMarks));
        }

        localStorage.setItem(STORAGE_KEYS.MIGRATED, 'true');
    },

    getUsers: () => JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]'),
    getStudents: () => storage.getUsers().filter(u => u.role === 'student'),

    saveUser: async (userData) => {
        const users = storage.getUsers();
        const isUpdate = !!userData.id;

        // Validation for new users or email change
        if (!isUpdate || (isUpdate && users.find(u => u.id === userData.id)?.email !== userData.email)) {
            const emailValidation = validateEmail(userData.email);
            if (!emailValidation.isValid) throw new Error(emailValidation.message);
            if (users.find(u => u.email === userData.email && u.id !== userData.id)) throw new Error('Email already exists');
        }

        const nameValidation = validateRequired(userData.name, 'Name');
        if (!nameValidation.isValid) throw new Error(nameValidation.message);

        let finalUser;
        if (isUpdate) {
            const index = users.findIndex(u => u.id === userData.id);
            if (index === -1) throw new Error('User not found');

            // Don't overwrite password unless provided
            const existingUser = users[index];
            finalUser = {
                ...existingUser,
                ...userData,
                name: sanitizeText(userData.name),
                password: userData.password ? hashPasswordSync(userData.password) : existingUser.password,
                studentClass: userData.studentClass ? sanitizeText(userData.studentClass) : existingUser.studentClass
            };
            users[index] = finalUser;
        } else {
            if (!userData.password) throw new Error('Password is required for new users');
            finalUser = {
                ...userData,
                id: Date.now().toString(),
                studentId: userData.role === 'student' ? generateStudentId() : undefined,
                name: sanitizeText(userData.name),
                password: hashPasswordSync(userData.password),
                role: userData.role || 'student',
                studentClass: userData.studentClass || undefined
            };
            users.push(finalUser);
        }

        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
        const { password: _, ...userWithoutPassword } = finalUser;
        return userWithoutPassword;
    },

    deleteUser: (id) => {
        const users = storage.getUsers().filter(u => u.id !== id);
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
        const marks = storage.getMarks(null).filter(m => m.studentId !== id);
        localStorage.setItem(STORAGE_KEYS.MARKS, JSON.stringify(marks));
        const attendance = storage.getAttendance(null).filter(a => a.studentId !== id);
        localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(attendance));
    },

    deleteMultipleUsers: (ids) => {
        const users = storage.getUsers().filter(u => !ids.includes(u.id));
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
        const marks = storage.getMarks(null).filter(m => !ids.includes(m.studentId));
        localStorage.setItem(STORAGE_KEYS.MARKS, JSON.stringify(marks));
        const attendance = storage.getAttendance(null).filter(a => !ids.includes(a.studentId));
        localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(attendance));
    },

    login: async (email, password) => {
        const users = storage.getUsers();
        const user = users.find(u => u.email === email);
        if (!user) return null;
        const isValid = await comparePassword(password, user.password);
        if (!isValid) return null;
        const { password: _, ...userWithoutPassword } = user;
        return userWithoutPassword;
    },

    // MARKS
    getMarks: (studentId) => {
        const allMarks = JSON.parse(localStorage.getItem(STORAGE_KEYS.MARKS) || '[]');
        return studentId ? allMarks.filter(m => m.studentId === studentId) : allMarks;
    },

    addMark: (mark) => {
        const scoreValidation = validateNumberRange(mark.score, 0, mark.total, 'Score');
        if (!scoreValidation.isValid) throw new Error(scoreValidation.message);

        const marks = storage.getMarks(null);
        const subject = sanitizeText(mark.subject);

        // Check for existing mark for this student and subject
        const existingIndex = marks.findIndex(m => m.studentId === mark.studentId && m.subject === subject);

        if (existingIndex !== -1) {
            // Update existing record
            const updatedMark = { ...marks[existingIndex], ...mark, subject };
            marks[existingIndex] = updatedMark;
            localStorage.setItem(STORAGE_KEYS.MARKS, JSON.stringify(marks));
            return updatedMark;
        }

        const newMark = { ...mark, id: Date.now().toString(), subject };
        marks.push(newMark);
        localStorage.setItem(STORAGE_KEYS.MARKS, JSON.stringify(marks));
        return newMark;
    },

    updateMark: (id, updatedMark) => {
        const marks = storage.getMarks(null);
        const index = marks.findIndex(m => m.id === id);
        if (index !== -1) {
            const finalMark = { ...marks[index], ...updatedMark, subject: updatedMark.subject ? sanitizeText(updatedMark.subject) : marks[index].subject };
            marks[index] = finalMark;
            localStorage.setItem(STORAGE_KEYS.MARKS, JSON.stringify(marks));
            return finalMark;
        }
        throw new Error('Mark not found');
    },

    deleteMark: (id) => {
        const marks = storage.getMarks(null).filter(m => m.id !== id);
        localStorage.setItem(STORAGE_KEYS.MARKS, JSON.stringify(marks));
    },

    deleteMultipleMarks: (ids) => {
        const marks = storage.getMarks(null).filter(m => !ids.includes(m.id));
        localStorage.setItem(STORAGE_KEYS.MARKS, JSON.stringify(marks));
    },

    // ATTENDANCE
    getAttendance: (studentId) => {
        const all = JSON.parse(localStorage.getItem(STORAGE_KEYS.ATTENDANCE) || '[]');
        return studentId ? all.filter(a => a.studentId === studentId) : all;
    },

    addAttendance: (record) => {
        const presentValidation = validateNumberRange(record.present, 0, record.total, 'Present days');
        if (!presentValidation.isValid) throw new Error(presentValidation.message);
        const all = storage.getAttendance(null);
        const newRecord = { ...record, id: Date.now().toString() };
        all.push(newRecord);
        localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(all));
        return newRecord;
    },

    updateAttendance: (id, updatedRecord) => {
        const all = storage.getAttendance(null);
        const index = all.findIndex(a => a.id === id);
        if (index !== -1) {
            const finalRecord = { ...all[index], ...updatedRecord };
            all[index] = finalRecord;
            localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(all));
            return finalRecord;
        }
        throw new Error('Attendance record not found');
    },

    deleteAttendance: (id) => {
        const all = storage.getAttendance(null).filter(a => a.id !== id);
        localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(all));
    },

    deleteMultipleAttendance: (ids) => {
        const all = storage.getAttendance(null).filter(a => !ids.includes(a.id));
        localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(all));
    },

    // ACTIVITIES
    getActivities: () => JSON.parse(localStorage.getItem(STORAGE_KEYS.ACTIVITIES) || '[]'),

    addActivity: (activity) => {
        const activities = storage.getActivities();
        const newActivity = {
            ...activity,
            id: Date.now().toString(),
            title: sanitizeText(activity.title),
            description: sanitizeText(activity.description),
            studentId: activity.studentId || null, // Personal
            targetClass: activity.targetClass || null // Class-based target
        };
        activities.push(newActivity);
        localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(activities));
        return newActivity;
    },

    updateActivity: (id, updatedActivity) => {
        const activities = storage.getActivities();
        const index = activities.findIndex(a => a.id === id);
        if (index !== -1) {
            const finalActivity = {
                ...activities[index],
                ...updatedActivity,
                title: updatedActivity.title ? sanitizeText(updatedActivity.title) : activities[index].title,
                description: updatedActivity.description ? sanitizeText(updatedActivity.description) : activities[index].description
            };
            activities[index] = finalActivity;
            localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(activities));
            return finalActivity;
        }
        throw new Error('Activity not found');
    },

    deleteActivity: (id) => {
        const activities = storage.getActivities().filter(a => a.id !== id);
        localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(activities));
    },

    deleteMultipleActivities: (ids) => {
        const activities = storage.getActivities().filter(a => !ids.includes(a.id));
        localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(activities));
    },

    // FEEManagement
    getFees: () => JSON.parse(localStorage.getItem(STORAGE_KEYS.FEES) || '[]'),

    generateFeeRecords: () => {
        const students = storage.getStudents();
        const existingFees = storage.getFees();
        let fees = [...existingFees];
        let changed = false;

        students.forEach(student => {
            if (!fees.find(f => f.studentId === student.id)) {
                const totalAmount = FEE_STRUCTURE[student.studentClass] || 5000;
                fees.push({
                    id: `fee_${student.id}_${new Date().getFullYear()}`,
                    studentId: student.id,
                    studentName: student.name,
                    studentClass: student.studentClass,
                    totalAmount: totalAmount,
                    paidAmount: 0,
                    status: 'Pending',
                    dueDate: `${new Date().getFullYear()}-12-31`, // Default end of year
                    transactions: []
                });
                changed = true;
            }
        });

        if (changed) {
            localStorage.setItem(STORAGE_KEYS.FEES, JSON.stringify(fees));
        }
        return fees;
    },

    addFeePayment: (feeId, payment) => {
        const fees = storage.getFees();
        const index = fees.findIndex(f => f.id === feeId);

        if (index !== -1) {
            const feeRecord = fees[index];
            const amount = parseFloat(payment.amount);

            // Update Paid Amount
            const newPaidAmount = feeRecord.paidAmount + amount;

            // Determine Status
            let status = 'Pending';
            if (newPaidAmount >= feeRecord.totalAmount) status = 'Paid';
            else if (new Date() > new Date(feeRecord.dueDate)) status = 'Overdue';

            const updatedFee = {
                ...feeRecord,
                paidAmount: newPaidAmount,
                status: status,
                transactions: [
                    ...feeRecord.transactions,
                    {
                        id: `tx_${Date.now()}`,
                        amount: amount,
                        date: new Date().toISOString().split('T')[0],
                        method: payment.method || 'Cash'
                    }
                ]
            };

            fees[index] = updatedFee;
            localStorage.setItem(STORAGE_KEYS.FEES, JSON.stringify(fees));
            return updatedFee;
        }
        throw new Error('Fee record not found');
    },

    deleteFee: (id) => {
        const fees = storage.getFees().filter(f => f.id !== id);
        localStorage.setItem(STORAGE_KEYS.FEES, JSON.stringify(fees));
    },
    // ATTENDANCE GENERATOR
    generateAttendanceRecords: () => {
        const students = storage.getStudents();
        const existingAttendance = storage.getAttendance();
        let allAttendance = [...existingAttendance];
        let changed = false;

        const months = [
            { name: 'January', total: 22 },
            { name: 'February', total: 20 },
            { name: 'March', total: 22 }
        ];

        students.forEach(student => {
            months.forEach(month => {
                // Check if record exists for this student and month
                if (!allAttendance.find(a => a.studentId === student.id && a.month === month.name)) {
                    const present = Math.floor(Math.random() * (month.total - 10)) + 10; // Random present days (10 to total)
                    allAttendance.push({
                        id: `att_${student.id}_${month.name}`,
                        studentId: student.id,
                        month: month.name,
                        present: present,
                        absent: month.total - present,
                        total: month.total
                    });
                    changed = true;
                }
            });
        });

        if (changed) {
            localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(allAttendance));
        }
        return allAttendance;
    },

    // MARKS GENERATOR
    generateMarks: () => {
        const students = storage.getStudents();
        const existingMarks = storage.getMarks(null);
        let allMarks = [...existingMarks];
        let changed = false;

        const subjects = ['Mathematics', 'Science', 'English', 'History', 'Computer Science'];

        students.forEach(student => {
            // Check if student has any marks
            const studentMarks = allMarks.filter(m => m.studentId === student.id);
            if (studentMarks.length === 0) {
                subjects.forEach(subject => {
                    const score = Math.floor(Math.random() * (100 - 60)) + 60; // Random score 60-100
                    allMarks.push({
                        id: `gen_mark_${student.id}_${subject}`,
                        studentId: student.id,
                        subject: subject,
                        score: score,
                        total: 100
                    });
                });
                changed = true;
            }
        });

        if (changed) {
            localStorage.setItem(STORAGE_KEYS.MARKS, JSON.stringify(allMarks));
        }
        return allMarks;
    }
};

storage.init();
storage.generateAttendanceRecords();
storage.generateMarks(); // Ensure marks are generated
