import { useState, useMemo } from "react";
import SidebarLayout from "../../components/SidebarLayout";
import EnhancedTable from "../../components/EnhancedTable";
import FormField from "../../components/FormField";
import FormDialog from "../../components/FormDialog";
import CSVImportDialog from "../../components/CSVImportDialog";
import {
    Container, Card, CardContent, Typography, Button, MenuItem,
    Grid, Alert, Box, TableRow, TableCell, Chip, CircularProgress,
    IconButton, Checkbox, Stack
} from "@mui/material";
import {
    Delete as DeleteIcon,
    Edit as EditIcon,
    CloudUpload as ImportIcon
} from '@mui/icons-material';
import { useData } from "../../hooks/useData";
import { validateMarksImport } from "../../utils/csvUtils";

export default function MarksManager() {
    const { students, marks: allMarks, addMark, updateMark, deleteMark, bulkDeleteMarks, loading, error: dataError } = useData();
    const [selectedStudent, setSelectedStudent] = useState('');

    // Define subjects per class
    const CLASS_SUBJECTS = {
        'Class 1': ['Mathematics', 'English', 'Science', 'Drawing', 'EVS'],
        'Class 2': ['Mathematics', 'English', 'Science', 'Drawing', 'EVS', 'GK'],
        'Class 3': ['Mathematics', 'English', 'Science', 'Social Studies', 'Computer', 'Hindi'],
        'Class 4': ['Mathematics', 'English', 'Science', 'Social Studies', 'Computer', 'Hindi', 'GK'],
        'Class 5': ['Mathematics', 'English', 'Science', 'Social Studies', 'Computer', 'Hindi', 'GK', 'Sanskrit']
    };
    const DEFAULT_SUBJECTS = ['Mathematics', 'Science', 'English', 'History', 'Computer Science'];

    const [currentSubjects, setCurrentSubjects] = useState(DEFAULT_SUBJECTS);
    const [marks, setMarks] = useState({});

    // Handle student selection
    const handleStudentChange = (studentId) => {
        setSelectedStudent(studentId);
        const student = students.find(s => s.id === studentId);
        const subjects = student && CLASS_SUBJECTS[student.studentClass]
            ? CLASS_SUBJECTS[student.studentClass]
            : DEFAULT_SUBJECTS;

        setCurrentSubjects(subjects);
        setMarks(subjects.reduce((acc, subject) => ({ ...acc, [subject]: '' }), {}));
    };

    const [msg, setMsg] = useState('');
    const [importOpen, setImportOpen] = useState(false);

    const [editOpen, setEditOpen] = useState(false);
    const [editData, setEditData] = useState({ id: '', subject: '', score: '' });

    const handleBulkSubmit = async (e) => {
        e.preventDefault();
        setMsg('');
        if (!selectedStudent) { setMsg('Please select a student'); return; }

        try {
            const subjects = Object.keys(marks);
            let added = false;
            for (const subject of subjects) {
                if (marks[subject] !== '') {
                    await addMark({ studentId: selectedStudent, subject, score: parseInt(marks[subject]), total: 100 });
                    added = true;
                }
            }
            if (added) {
                setMsg('success:Marks assigned successfully!');
                // Reset form with current subjects
                setMarks(currentSubjects.reduce((acc, subject) => ({ ...acc, [subject]: '' }), {}));
                setSelectedStudent('');
                setCurrentSubjects(DEFAULT_SUBJECTS);
            } else { setMsg('Please enter marks for at least one subject'); }
        } catch (err) { setMsg(`error:${err.message}`); }
        setTimeout(() => setMsg(''), 5000);
    };

    const handleImport = async (data) => {
        const validatedData = validateMarksImport(data, students);
        for (const mark of validatedData) {
            await addMark(mark);
        }
    };

    const handleEditOpen = (mark) => {
        setEditData({ id: mark.id, subject: mark.subject, score: mark.score, total: mark.total });
        setEditOpen(true);
    };

    const handleEditSubmit = async () => {
        try {
            await updateMark(editData.id, { score: parseInt(editData.score) });
            setEditOpen(false);
        } catch (err) { console.error(err); }
    };

    const enrichedMarks = useMemo(() => {
        return allMarks.map(mark => {
            const student = students.find(s => s.id === mark.studentId);
            return {
                ...mark,
                studentName: student?.name || 'Unknown',
                studentClass: student?.studentClass || 'N/A', // Add student class
                percentage: ((mark.score / (mark.total || 100)) * 100).toFixed(1),
                isPass: ((mark.score / (mark.total || 100)) * 100) >= 40
            };
        });
    }, [allMarks, students]);

    const columns = [
        { id: 'studentName', label: 'Student Name', sortable: true, searchable: true },
        { id: 'studentClass', label: 'Class', sortable: true, searchable: true }, // Add Class column
        { id: 'subject', label: 'Subject', sortable: true, searchable: true },
        { id: 'score', label: 'Score', align: 'right', sortable: true },
        { id: 'percentage', label: 'Percentage', align: 'right', sortable: true },
        { id: 'status', label: 'Status', align: 'center', sortable: true },
        { id: 'actions', label: 'Actions', align: 'center', sortable: false }
    ];

    const renderRow = (row, index, isSelected, onSelect) => (
        <TableRow key={row.id || index} hover selected={isSelected}>
            <TableCell padding="checkbox">
                <Checkbox checked={isSelected} onChange={onSelect} />
            </TableCell>
            <TableCell>{row.studentName}</TableCell>
            <TableCell>{row.studentClass}</TableCell>
            <TableCell>{row.subject}</TableCell>
            <TableCell align="right">{row.score}</TableCell>
            <TableCell align="right">{row.percentage}%</TableCell>
            <TableCell align="center">
                <Chip label={row.isPass ? "PASS" : "FAIL"} color={row.isPass ? "success" : "error"} size="small" variant="outlined" />
            </TableCell>
            <TableCell align="center">
                <Box display="flex" justifyContent="center" gap={1}>
                    <IconButton size="small" color="primary" onClick={() => handleEditOpen(row)}><EditIcon fontSize="small" /></IconButton>
                    <IconButton size="small" color="error" onClick={() => window.confirm('Delete this record?') && deleteMark(row.id)}><DeleteIcon fontSize="small" /></IconButton>
                </Box>
            </TableCell>
        </TableRow>
    );

    return (
        <SidebarLayout role="admin" title="Marks Management">
            <Container maxWidth="lg">
                <Grid container spacing={4}>
                    <Grid item xs={12}>
                        <Card sx={{ boxShadow: 2, borderRadius: 2 }}>
                            <CardContent sx={{ p: 4 }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                                    <Typography variant="h6" fontWeight="bold">Assign Marks</Typography>
                                    <Button variant="outlined" startIcon={<ImportIcon />} onClick={() => setImportOpen(true)}>Import CSV</Button>
                                </Box>
                                {msg && <Alert severity={msg.startsWith('success') ? 'success' : 'error'} sx={{ mb: 3 }}>{msg.split(':')[1] || msg}</Alert>}
                                <form onSubmit={handleBulkSubmit}>
                                    <Grid container spacing={2} alignItems="center">
                                        <Grid item xs={12} md={4}>
                                            <FormField select label="Select Student" value={selectedStudent} onChange={handleStudentChange} required>
                                                {students.map((s) => <MenuItem key={s.id} value={s.id}>{s.name} ({s.studentClass || 'N/A'})</MenuItem>)}
                                            </FormField>
                                        </Grid>
                                        {currentSubjects.map((subject) => (
                                            <Grid item xs={6} md={2} key={subject}>
                                                <FormField
                                                    label={subject}
                                                    type="number"
                                                    value={marks[subject] || ''}
                                                    onChange={(v) => setMarks({ ...marks, [subject]: v })}
                                                    InputProps={{ inputProps: { min: 0, max: 100 } }}
                                                />
                                            </Grid>
                                        ))}
                                        <Grid item xs={12} md={2}>
                                            <Button type="submit" variant="contained" fullWidth size="large" disabled={loading}>
                                                {loading ? <CircularProgress size={24} color="inherit" /> : 'Assign'}
                                            </Button>
                                        </Grid>
                                    </Grid>
                                </form>
                            </CardContent>
                        </Card>
                    </Grid>

                    <Grid item xs={12}>
                        <EnhancedTable
                            data={enrichedMarks}
                            columns={columns}
                            title="Student Performance Record"
                            renderRow={renderRow}
                            enableSelection={true}
                            onBulkDelete={bulkDeleteMarks}
                            exportFilename="student_marks"
                            searchFields={['studentName', 'subject']}
                        />
                    </Grid>
                </Grid>

                <CSVImportDialog
                    open={importOpen}
                    onClose={() => setImportOpen(false)}
                    onImport={handleImport}
                    title="Bulk Marks Import"
                    template="studentId (Email or ID), subject, score, total"
                />

                <FormDialog
                    open={editOpen}
                    onClose={() => setEditOpen(false)}
                    title={`Edit ${editData.subject} Mark`}
                    onSubmit={handleEditSubmit}
                    submitLabel="Update"
                    loading={loading}
                >
                    <FormField
                        label="Score"
                        type="number"
                        value={editData.score}
                        onChange={(v) => setEditData({ ...editData, score: v })}
                        InputProps={{ inputProps: { min: 0, max: editData.total || 100 } }}
                        required
                    />
                </FormDialog>
            </Container>
        </SidebarLayout>
    );
}
