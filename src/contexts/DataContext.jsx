// src/contexts/DataContext.jsx
import { createContext, useState, useEffect, useCallback } from 'react';
import {
  studentsApi,
  marksApi,
  attendanceApi,
  activitiesApi,
  feesApi,
  authApi,
} from '../api/services';
import {
  mapStudents,
  mapMarks,
  mapFees,
  mapActivities,
  aggregateAttendanceByMonth,
  attendanceMonthToRecords,
} from '../api/mappers';

export const DataContext = createContext(null);

function generateStudentId() {
  const year = new Date().getFullYear();
  const random = Math.floor(100 + Math.random() * 900);
  return `STU-${year}-${random}`;
}

function splitName(name) {
  const parts = (name || '').trim().split(/\s+/);
  const firstName = parts[0] || '';
  const lastName = parts.slice(1).join(' ') || '';
  return { firstName, lastName };
}

export const DataProvider = ({ children }) => {
  const [students, setStudents] = useState([]);
  const [marks, setMarks] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [activities, setActivities] = useState([]);
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadAllData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [studentsRes, marksRes, attendanceRes, activitiesRes, feesRes] = await Promise.all([
        studentsApi.list().catch(() => []),
        marksApi.list().catch(() => []),
        attendanceApi.list().catch(() => []),
        activitiesApi.list().catch(() => []),
        feesApi.list().catch(() => []),
      ]);
      setStudents(mapStudents(studentsRes));
      setMarks(mapMarks(marksRes));
      setAttendance(aggregateAttendanceByMonth(attendanceRes));
      setActivities(mapActivities(activitiesRes));
      setFees(mapFees(feesRes));
    } catch (err) {
      setError(err.message || 'Failed to load data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  const addStudent = useCallback(async (studentData) => {
    setLoading(true);
    setError(null);
    try {
      const { firstName, lastName } = splitName(studentData.name);
      const password = studentData.password || 'Student@123';
      const username = (studentData.email || '').split('@')[0] || `user${Date.now()}`;
      const userData = await authApi.register(username, studentData.email, password, 'student');
      const studentId = studentData.studentId || generateStudentId();
      const created = await studentsApi.create({
        userId: userData.id,
        firstName,
        lastName,
        dateOfBirth: studentData.dob || null,
        studentId,
      });
      const mapped = mapStudents([created])[0];
      setStudents((prev) => [...prev, mapped]);
      return mapped;
    } catch (err) {
      setError(err.message || 'Failed to add student');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateStudent = useCallback(async (studentId, updates) => {
    setLoading(true);
    setError(null);
    try {
      const { firstName, lastName } = splitName(updates.name);
      console.log("studentId==>",studentId);
      
      await studentsApi.update(studentId, {
        firstName,
        lastName,
        dateOfBirth: updates.dob || undefined,
        studentId: studentId,
      });
      const list = await studentsApi.get(studentId);
      setStudents(mapStudents(list));
      return mapStudents(list).find((s) => s.id === Number(studentId));
    } catch (err) {
      setError(err.message || 'Failed to update student');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteStudent = useCallback(async (studentId) => {
    setLoading(true);
    setError(null);
    try {
      await studentsApi.delete(studentId);
      setStudents((prev) => prev.filter((s) => s.id !== Number(studentId)));
    } catch (err) {
      setError(err.message || 'Failed to delete student');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const bulkDeleteStudents = useCallback(async (ids) => {
    setLoading(true);
    setError(null);
    try {
      await Promise.all(ids.map((id) => studentsApi.delete(id)));
      const set = new Set(ids.map(Number));
      setStudents((prev) => prev.filter((s) => !set.has(s.id)));
    } catch (err) {
      setError(err.message || 'Bulk delete failed');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const addMark = useCallback(async (markData) => {
    setLoading(true);
    setError(null);
    try {
      const date = markData.date || new Date().toISOString().split('T')[0];
      await marksApi.create({
        studentId: markData.studentId,
        subject: markData.subject,
        score: Number(markData.score),
        date,
      });
      const list = await marksApi.list();
      setMarks(mapMarks(list));
    } catch (err) {
      setError(err.message || 'Failed to add mark');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateMark = useCallback(async (id, updates) => {
    setLoading(true);
    setError(null);
    try {
      await marksApi.update(id, {
        subject: updates.subject,
        score: updates.score != null ? Number(updates.score) : undefined,
        date: updates.date,
      });
      const list = await marksApi.list();
      setMarks(mapMarks(list));
    } catch (err) {
      setError(err.message || 'Failed to update mark');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteMark = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      await marksApi.delete(id);
      setMarks((prev) => prev.filter((m) => m.id !== Number(id)));
    } catch (err) {
      setError(err.message || 'Failed to delete mark');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const bulkDeleteMarks = useCallback(async (ids) => {
    setLoading(true);
    setError(null);
    try {
      await Promise.all(ids.map((id) => marksApi.delete(id)));
      const set = new Set(ids.map(Number));
      setMarks((prev) => prev.filter((m) => !set.has(m.id)));
    } catch (err) {
      setError(err.message || 'Bulk delete marks failed');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const addAttendance = useCallback(async (attendanceData) => {
    setLoading(true);
    setError(null);
    try {
      const records = attendanceMonthToRecords(
        attendanceData.studentId,
        attendanceData.month,
        Number(attendanceData.present),
        Number(attendanceData.total)
      );
      for (const r of records) {
        await attendanceApi.create(r);
      }
      const list = await attendanceApi.list();
      setAttendance(aggregateAttendanceByMonth(list));
    } catch (err) {
      setError(err.message || 'Failed to add attendance');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateAttendance = useCallback(async (id, updates) => {
    setLoading(true);
    setError(null);
    try {
      await attendanceApi.update(id, { date: updates.date, status: updates.status });
      const list = await attendanceApi.list();
      setAttendance(aggregateAttendanceByMonth(list));
    } catch (err) {
      setError(err.message || 'Failed to update attendance');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const bulkDeleteAttendance = useCallback(async (ids) => {
    setLoading(true);
    setError(null);
    try {
      const allBackendIds = [];
      ids.forEach((id) => {
        const row = attendance.find((a) => a.id === id);
        if (row?.backendIds?.length) allBackendIds.push(...row.backendIds);
        else allBackendIds.push(id);
      });
      await Promise.all([...new Set(allBackendIds)].map((id) => attendanceApi.delete(id)));
      const list = await attendanceApi.list();
      setAttendance(aggregateAttendanceByMonth(list));
    } catch (err) {
      setError(err.message || 'Bulk delete attendance failed');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [attendance]);

  const deleteAttendance = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      const row = attendance.find((a) => a.id === id);
      const ids = row?.backendIds?.length ? row.backendIds : [id];
      for (const bid of ids) await attendanceApi.delete(bid);
      const list = await attendanceApi.list();
      setAttendance(aggregateAttendanceByMonth(list));
    } catch (err) {
      setError(err.message || 'Failed to delete attendance');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [attendance]);

  const addActivity = useCallback(async (activityData) => {
    setLoading(true);
    setError(null);
    try {
      const userId = JSON.parse(localStorage.getItem('user') || '{}').id;
      if (!userId) throw new Error('Not authenticated');
      await activitiesApi.create({
        userId,
        type: activityData.title || activityData.type || 'Activity',
        description: activityData.description || '',
      });
      const list = await activitiesApi.list();
      setActivities(mapActivities(list));
    } catch (err) {
      setError(err.message || 'Failed to add activity');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateActivity = useCallback(async (activityId, updates) => {
    setLoading(true);
    setError(null);
    try {
      await activitiesApi.update(activityId, {
        type: updates.title || updates.type,
        description: updates.description,
      });
      const list = await activitiesApi.list();
      setActivities(mapActivities(list));
    } catch (err) {
      setError(err.message || 'Failed to update activity');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteActivity = useCallback(async (activityId) => {
    setLoading(true);
    setError(null);
    try {
      await activitiesApi.delete(activityId);
      setActivities((prev) => prev.filter((a) => a.id !== activityId));
    } catch (err) {
      setError(err.message || 'Failed to delete activity');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const addFeePayment = useCallback(async (feeId, payment) => {
    setLoading(true);
    setError(null);
    try {
      const today = new Date().toISOString().split('T')[0];
      await feesApi.update(feeId, { paymentDate: today, status: 'paid' });
      const list = await feesApi.list();
      setFees(mapFees(list));
      return mapFees(list).find((f) => f.id === Number(feeId));
    } catch (err) {
      setError(err.message || 'Failed to record payment');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const value = {
    students,
    marks,
    attendance,
    activities,
    fees,
    loading,
    error,
    loadAllData,
    addStudent,
    updateStudent,
    deleteStudent,
    bulkDeleteStudents,
    addMark,
    updateMark,
    deleteMark,
    bulkDeleteMarks,
    addAttendance,
    updateAttendance,
    deleteAttendance,
    bulkDeleteAttendance,
    addActivity,
    updateActivity,
    deleteActivity,
    addFeePayment,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};
