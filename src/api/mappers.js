// src/api/mappers.js
// Backend -> frontend shape

export function mapStudent(row) {
  if (!row) return null;
  const u = row.User || {};
  const name = [row.firstName, row.lastName].filter(Boolean).join(' ') || u.username || '';
  return {
    id: row.id,
    userId: row.userId,
    name,
    email: u.email || '',
    studentId: row.studentId,
    dob: row.dateOfBirth || '',
    studentClass: row.studentClass || '',
  };
}

export function mapStudents(list) {
  return (list || []).map(mapStudent);
}

export function mapMark(row) {
  if (!row) return null;
  return {
    id: row.id,
    studentId: row.studentId,
    subject: row.subject,
    score: row.score,
    total: row.total ?? 100,
    date: row.date,
  };
}

export function mapMarks(list) {
  return (list || []).map(mapMark);
}

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function aggregateAttendanceByMonth(records) {
  const byKey = {};
  (records || []).forEach((r) => {
    const d = r.date ? new Date(r.date) : null;
    const month = d ? MONTH_NAMES[d.getMonth()] : 'Unknown';
    const year = d ? d.getFullYear() : 0;
    const key = `${r.studentId}-${month}-${year}`;
    if (!byKey[key]) {
      byKey[key] = { id: key, studentId: r.studentId, month, year, present: 0, absent: 0, total: 0, backendIds: [] };
    }
    byKey[key].total += 1;
    if (r.status === 'present') byKey[key].present += 1;
    else byKey[key].absent += 1;
    if (r.id != null) byKey[key].backendIds.push(r.id);
  });
  return Object.values(byKey);
}

export function mapAttendanceRecord(row) {
  if (!row) return null;
  return { id: row.id, studentId: row.studentId, date: row.date, status: row.status };
}

export function mapActivity(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.type || '',
    description: row.description || '',
    date: row.date,
  };
}

export function mapActivities(list) {
  return (list || []).map(mapActivity);
}

export function mapFee(row) {
  if (!row) return null;
  const s = row.Student;
  const studentName = s ? [s.firstName, s.lastName].filter(Boolean).join(' ') : '';
  return {
    id: row.id,
    studentId: row.studentId,
    studentName,
    studentClass: '',
    totalAmount: Number(row.amount) || 0,
    paidAmount: row.status === 'paid' ? Number(row.amount) || 0 : 0,
    status: row.status,
    dueDate: row.dueDate,
    transactions: row.paymentDate ? [{ date: row.paymentDate, amount: row.amount, method: 'Cash' }] : [],
  };
}

export function mapFees(list) {
  return (list || []).map(mapFee);
}

// Frontend "month, present, total" -> array of backend { studentId, date, status }
export function attendanceMonthToRecords(studentId, monthName, present, total) {
  const monthIndex = MONTH_NAMES.indexOf(monthName);
  if (monthIndex === -1) return [];
  const year = new Date().getFullYear();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const count = Math.min(total, daysInMonth);
  const records = [];
  for (let day = 1; day <= count; day++) {
    const date = `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    records.push({ studentId, date, status: day <= present ? 'present' : 'absent' });
  }
  return records;
}
