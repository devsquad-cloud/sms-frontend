/**
 * Calculates average marks per subject
 */
export const getSubjectAverages = (marks) => {
    const subjects = {};
    marks.forEach(m => {
        if (!subjects[m.subject]) {
            subjects[m.subject] = { total: 0, count: 0 };
        }
        subjects[m.subject].total += m.score;
        subjects[m.subject].count += 1;
    });

    return Object.keys(subjects).map(subject => ({
        subject,
        average: (subjects[subject].total / subjects[subject].count).toFixed(1)
    }));
};

/**
 * Gets top performers based on average score
 */
export const getTopPerformers = (students, marks, limit = 5) => {
    const studentStats = {};
    marks.forEach(m => {
        if (!studentStats[m.studentId]) {
            studentStats[m.studentId] = { total: 0, count: 0 };
        }
        studentStats[m.studentId].total += (m.score / (m.total || 100)) * 100;
        studentStats[m.studentId].count += 1;
    });

    const performers = Object.keys(studentStats).map(studentId => {
        const student = students.find(s => s.id === studentId);
        return {
            name: student?.name || 'Unknown',
            studentClass: student?.studentClass || 'N/A',
            average: (studentStats[studentId].total / studentStats[studentId].count).toFixed(1)
        };
    });

    return performers.sort((a, b) => b.average - a.average).slice(0, limit);
};

/**
 * Calculates attendance status distribution
 */
export const getAttendanceDistribution = (attendance) => {
    let excellent = 0; // > 90%
    let good = 0;      // 75-90%
    let average = 0;   // 50-75%
    let poor = 0;      // < 50%

    attendance.forEach(record => {
        const percentage = (record.present / record.total) * 100;
        if (percentage >= 90) excellent++;
        else if (percentage >= 75) good++;
        else if (percentage >= 50) average++;
        else poor++;
    });

    return [excellent, good, average, poor];
};

/**
 * Calculates student specific performance trends
 */
export const getStudentPerformanceTrend = (studentId, marks) => {
    const studentMarks = marks.filter(m => m.studentId === studentId);
    // Group by timestamp/date if available, or just return sorted by subject for now
    return studentMarks.sort((a, b) => a.subject.localeCompare(b.subject));
};

/**
 * Calculates student GPA (simplified 4.0 scale)
 */
export const calculateGPA = (studentId, marks) => {
    const studentMarks = marks.filter(m => m.studentId === studentId);
    if (studentMarks.length === 0) return "0.0";

    const totalPercentage = studentMarks.reduce((acc, m) => acc + (m.score / (m.total || 100)), 0);
    const avgPercentage = totalPercentage / studentMarks.length;

    // Simple linear mapping: 100% -> 4.0, 50% -> 2.0
    return (avgPercentage * 4).toFixed(1);
};
