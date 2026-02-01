import { useState, useMemo } from "react";
import SidebarLayout from "../../components/SidebarLayout";
import EnhancedTable from "../../components/EnhancedTable";
import FormField from "../../components/FormField";
import FormDialog from "../../components/FormDialog";
import {
    Container, Card, CardContent, Typography, Button, MenuItem,
    Grid, Alert, Box, TableRow, TableCell, CircularProgress,
    IconButton, Checkbox
} from "@mui/material";
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import { useData } from "../../hooks/useData";

export default function AttendanceManager() {
    const { students, attendance: allAttendance, addAttendance, updateAttendance, deleteAttendance, bulkDeleteAttendance, loading, error: dataError } = useData();
    const [selectedStudent, setSelectedStudent] = useState('');
    const [attendance, setAttendance] = useState({ month: '', present: '', total: '' });
    const [msg, setMsg] = useState('');

    const [editOpen, setEditOpen] = useState(false);
    const [editData, setEditData] = useState({ id: '', month: '', present: '', total: '' });

    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

    const MONTH_DAYS = {
        "January": 31, "February": 28, "March": 31, "April": 30, "May": 31, "June": 30,
        "July": 31, "August": 31, "September": 30, "October": 31, "November": 30, "December": 31
    };

    const handleMonthChange = (month) => {
        setAttendance(prev => ({
            ...prev,
            month: month,
            total: MONTH_DAYS[month] || 30 // Default to 30 if undefined
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMsg('');
        if (!selectedStudent) { setMsg('error:Please select a student'); return; }

        const present = parseInt(attendance.present);
        const total = parseInt(attendance.total);
        if (present > total) { setMsg('error:Present days cannot exceed Total days'); return; }

        try {
            await addAttendance({
                studentId: selectedStudent,
                month: attendance.month,
                present: present,
                absent: total - present,
                total: total
            });
            setMsg('success:Attendance record added!');
            setAttendance({ month: '', present: '', total: '' });
            setSelectedStudent('');
        } catch (err) {
            setMsg(`error:${err.message}`);
        }
        setTimeout(() => setMsg(''), 5000);
    };

    const handleEditOpen = (record) => {
        setEditData({ id: record.id, month: record.month, present: record.present, total: record.total });
        setEditOpen(true);
    };

    const handleEditSubmit = async () => {
        const present = parseInt(editData.present);
        const total = parseInt(editData.total);
        if (present > total) { alert('Present days cannot exceed total days'); return; }

        try {
            await updateAttendance(editData.id, {
                month: editData.month,
                present: present,
                absent: total - present,
                total: total
            });
            setEditOpen(false);
        } catch (err) {
            console.error(err);
        }
    };

    const enrichedAttendance = useMemo(() => {
        return allAttendance.map(record => {
            const student = students.find(s => s.id === record.studentId);
            return {
                ...record,
                studentName: student?.name || 'Unknown',
                studentClass: student?.studentClass || 'N/A',
                percentage: ((record.present / record.total) * 100).toFixed(1)
            };
        });
    }, [allAttendance, students]);

    const columns = [
        { id: 'studentName', label: 'Student Name', sortable: true, searchable: true },
        { id: 'studentClass', label: 'Class', sortable: true },
        { id: 'month', label: 'Month', sortable: true, searchable: true },
        { id: 'present', label: 'Present', align: 'right', sortable: true },
        { id: 'absent', label: 'Absent', align: 'right', sortable: true },
        { id: 'total', label: 'Total', align: 'right', sortable: true },
        { id: 'percentage', label: 'Percentage', align: 'right', sortable: true },
        { id: 'actions', label: 'Actions', align: 'center', sortable: false }
    ];

    const renderRow = (row, index, isSelected, onSelect) => (
        <TableRow key={row.id || index} hover selected={isSelected}>
            <TableCell padding="checkbox">
                <Checkbox checked={isSelected} onChange={onSelect} />
            </TableCell>
            <TableCell>{row.studentName}</TableCell>
            <TableCell>{row.studentClass}</TableCell>
            <TableCell>{row.month}</TableCell>
            <TableCell align="right" sx={{ color: 'success.main', fontWeight: 'bold' }}>{row.present}</TableCell>
            <TableCell align="right" sx={{ color: 'error.main' }}>{row.absent || (row.total - row.present)}</TableCell>
            <TableCell align="right">{row.total}</TableCell>
            <TableCell align="right">{row.percentage}%</TableCell>
            <TableCell align="center">
                <Box display="flex" justifyContent="center" gap={1}>
                    <IconButton size="small" color="primary" onClick={() => handleEditOpen(row)}><EditIcon fontSize="small" /></IconButton>
                    <IconButton size="small" color="error" onClick={() => window.confirm('Delete this record?') && deleteAttendance(row.id)}><DeleteIcon fontSize="small" /></IconButton>
                </Box>
            </TableCell>
        </TableRow>
    );

    return (
        <SidebarLayout role="admin" title="Manage Attendance">
            <Container maxWidth="lg">
                <Grid container spacing={4}>
                    <Grid item xs={12}>
                        <Card sx={{ boxShadow: 2, borderRadius: 2 }}>
                            <CardContent sx={{ p: 4 }}>
                                <Typography variant="h6" gutterBottom fontWeight="bold">Record New Attendance</Typography>
                                {msg && <Alert severity={msg.startsWith('success') ? 'success' : 'error'} sx={{ mb: 3 }}>{msg.split(':')[1] || msg}</Alert>}
                                <form onSubmit={handleSubmit}>
                                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 2 }}>
                                            <Box sx={{ flex: 1 }}>
                                                <FormField select label="Student" value={selectedStudent} onChange={setSelectedStudent} required>
                                                    {students.map((s) => <MenuItem key={s.id} value={s.id}>{s.name} ({s.studentId})</MenuItem>)}
                                                </FormField>
                                            </Box>
                                            <Box sx={{ flex: 1 }}>
                                                <FormField select label="Month" value={attendance.month} onChange={handleMonthChange} required>
                                                    {months.map((m) => <MenuItem key={m} value={m}>{m}</MenuItem>)}
                                                </FormField>
                                            </Box>
                                        </Box>

                                        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 2 }}>
                                            <Box sx={{ flex: 1 }}>
                                                <FormField label="Total Working Days" type="number" value={attendance.total} onChange={(v) => setAttendance({ ...attendance, total: v })} required InputProps={{ inputProps: { min: 1, max: 31 } }} />
                                            </Box>
                                            <Box sx={{ flex: 1 }}>
                                                <FormField label="Days Present" type="number" value={attendance.present} onChange={(v) => setAttendance({ ...attendance, present: v })} required InputProps={{ inputProps: { min: 0, max: attendance.total || 31 } }} />
                                            </Box>
                                            <Box sx={{ flex: 1 }}>
                                                <FormField
                                                    label="Days Absent"
                                                    value={attendance.total && attendance.present ? attendance.total - attendance.present : 0}
                                                    disabled
                                                    InputProps={{ readOnly: true }}
                                                />
                                            </Box>
                                        </Box>

                                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
                                            <Button type="submit" variant="contained" size="large" disabled={loading} sx={{ minWidth: 120 }}>
                                                {loading ? <CircularProgress size={24} color="inherit" /> : 'Save Record'}
                                            </Button>
                                        </Box>
                                    </Box>
                                </form>
                            </CardContent>
                        </Card>
                    </Grid>

                    <Grid item xs={12}>
                        <EnhancedTable
                            data={enrichedAttendance}
                            columns={columns}
                            title="Attendance Directory"
                            renderRow={renderRow}
                            enableSelection={true}
                            onBulkDelete={bulkDeleteAttendance}
                            exportFilename="student_attendance"
                            searchFields={['studentName', 'month']}
                        />
                    </Grid>
                </Grid>

                <FormDialog
                    open={editOpen}
                    onClose={() => setEditOpen(false)}
                    title="Edit Attendance Record"
                    onSubmit={handleEditSubmit}
                    submitLabel="Update"
                    loading={loading}
                >
                    <FormField
                        select
                        label="Month"
                        value={editData.month}
                        onChange={(v) => setEditData({ ...editData, month: v })}
                        required
                    >
                        {months.map((m) => <MenuItem key={m} value={m}>{m}</MenuItem>)}
                    </FormField>
                    <FormField
                        label="Total Days"
                        type="number"
                        value={editData.total}
                        onChange={(v) => setEditData({ ...editData, total: v })}
                        required
                        sx={{ mt: 2 }}
                    />
                    <FormField
                        label="Present Days"
                        type="number"
                        value={editData.present}
                        onChange={(v) => setEditData({ ...editData, present: v })}
                        required
                        sx={{ mt: 2 }}
                    />
                </FormDialog>
            </Container>
        </SidebarLayout>
    );
}
