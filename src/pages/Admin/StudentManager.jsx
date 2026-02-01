import { useState } from "react";
import SidebarLayout from "../../components/SidebarLayout";
import EnhancedTable from "../../components/EnhancedTable";
import FormDialog from "../../components/FormDialog";
import FormField from "../../components/FormField";
import CSVImportDialog from "../../components/CSVImportDialog";
import {
    Button, IconButton, TableRow, TableCell, Box, Alert, Checkbox, Stack, Typography, MenuItem
} from "@mui/material";
import {
    Delete as DeleteIcon,
    Edit as EditIcon,
    PersonAdd as PersonAddIcon,
    CloudUpload as ImportIcon,
    PhotoCamera as PhotoIcon
} from '@mui/icons-material';
import { compressImage } from "../../utils/imageUtils";
import { Avatar } from "@mui/material";
import { useData } from "../../hooks/useData";
import { validateName, validateEmail, validatePhone } from "../../utils/validation";
import { validateStudentImport } from "../../utils/csvUtils";

export default function StudentManager() {
    const { students, addStudent, updateStudent, deleteStudent, bulkDeleteStudents, loading, error: dataError } = useData();
    const [open, setOpen] = useState(false);
    const [importOpen, setImportOpen] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [selectedStudentId, setSelectedStudentId] = useState(null);
    const [filterClass, setFilterClass] = useState('');

    const filteredStudents = filterClass
        ? students.filter(s => s.studentClass === filterClass)
        : students;

    const [formData, setFormData] = useState({ name: '', email: '', phone: '', address: '', dob: '', password: '', avatar: '', studentClass: '' });
    const [errors, setErrors] = useState({});

    const handleOpen = (student = null) => {
        if (student) {
            setEditMode(true);
            setSelectedStudentId(student.id);
            setFormData({
                name: student.name || '',
                email: student.email || '',
                phone: student.phone || '',
                address: student.address || '',
                dob: student.dob || '',
                password: '',
                avatar: student.avatar || '',
                studentClass: student.studentClass || ''
            });
        } else {
            setEditMode(false);
            setFormData({ name: '', email: '', phone: '', address: '', dob: '', password: '', avatar: '', studentClass: '' });
        }
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
        setEditMode(false);
        setSelectedStudentId(null);
        setFormData({ name: '', email: '', phone: '', address: '', dob: '', password: '', avatar: '', studentClass: '' });
        setErrors({});
    };

    const handleImport = async (data) => {
        const validatedData = validateStudentImport(data);
        for (const student of validatedData) {
            await addStudent(student);
        }
    };

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) { // 5MB check before compression
                alert("File size should be less than 5MB");
                return;
            }
            try {
                const compressedBase64 = await compressImage(file, 300, 0.7); // Resize to 300px width, 70% quality
                setFormData({ ...formData, avatar: compressedBase64 });
            } catch (error) {
                console.error("Error compressing image:", error);
                alert("Failed to process image");
            }
        }
    };

    const validate = () => {
        const newErrors = {};
        const nameVal = validateName(formData.name);
        if (!nameVal.isValid) newErrors.name = nameVal.message;

        const emailVal = validateEmail(formData.email);
        if (!emailVal.isValid) newErrors.email = emailVal.message;

        const phoneVal = validatePhone(formData.phone);
        if (!phoneVal.isValid) newErrors.phone = phoneVal.message;

        if (!editMode && !formData.password) {
            newErrors.password = 'Password is required for new students';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async () => {
        if (!validate()) return;
        try {
            if (editMode) {
                const updateData = { ...formData };
                if (!updateData.password) delete updateData.password;
                console.log("students===>",students);
                
                await updateStudent(selectedStudentId, updateData);
            } else {
                await addStudent(formData);
            }
            handleClose();
        } catch (err) { }
    };

    const columns = [
        { id: 'studentId', label: 'Student ID', sortable: true, searchable: true },
        { id: 'avatar', label: 'Photo', sortable: false },
        { id: 'name', label: 'Name', sortable: true, searchable: true },
        { id: 'studentClass', label: 'Class', sortable: true, searchable: true },
        { id: 'email', label: 'Email', sortable: true, searchable: true },
        { id: 'phone', label: 'Phone', sortable: false, searchable: true },
        { id: 'actions', label: 'Actions', align: 'center', sortable: false }
    ];

    const renderRow = (student, index, isSelected, onSelect) => (
        <TableRow key={student.id} hover selected={isSelected}>
            <TableCell padding="checkbox">
                <Checkbox checked={isSelected} onChange={onSelect} />
            </TableCell>
            <TableCell>{student.studentId}</TableCell>
            <TableCell>
                <Avatar src={student.avatar} alt={student.name}>{student.name?.charAt(0)}</Avatar>
            </TableCell>
            <TableCell>{student.name}</TableCell>
            <TableCell>{student.studentClass || '-'}</TableCell>
            <TableCell>{student.email}</TableCell>
            <TableCell>{student.phone || '-'}</TableCell>
            <TableCell align="center">
                <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1 }}>
                    <IconButton color="primary" onClick={() => handleOpen(student)} size="small"><EditIcon fontSize="small" /></IconButton>
                    <IconButton color="error" onClick={() => window.confirm('Delete this student?') && deleteStudent(student.id)} size="small"><DeleteIcon fontSize="small" /></IconButton>
                </Box>
            </TableCell>
        </TableRow>
    );

    return (
        <SidebarLayout role="admin" title="Student Directory">
            {dataError && <Alert severity="error" sx={{ mb: 3 }}>{dataError}</Alert>}

            <Box sx={{ mb: 4, display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
                <Typography variant="h5" fontWeight="bold">Students</Typography>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center" sx={{ width: { xs: '100%', sm: 'auto' } }}>
                    {/* Class Filter Dropdown */}
                    <FormField
                        select
                        label="Filter by Class"
                        value={filterClass}
                        onChange={setFilterClass}
                        sx={{ minWidth: 200, m: 0 }} // Remove default margin
                        size="small"
                    >
                        <MenuItem value="">All Classes</MenuItem>
                        {['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5'].map((cls) => (
                            <MenuItem key={cls} value={cls}>{cls}</MenuItem>
                        ))}
                    </FormField>

                    <Button variant="outlined" startIcon={<ImportIcon />} onClick={() => setImportOpen(true)}>Import CSV</Button>
                    <Button variant="contained" startIcon={<PersonAddIcon />} onClick={() => handleOpen()}>Add Student</Button>
                </Stack>
            </Box>

            <EnhancedTable
                data={filteredStudents} // Pass filtered data
                columns={columns}
                title="Active Students"
                renderRow={renderRow}
                enableSelection={true}
                onBulkDelete={bulkDeleteStudents}
                exportFilename="students"
                searchFields={['name', 'email', 'studentId']}
            />

            <FormDialog
                open={open}
                onClose={handleClose}
                title={editMode ? "Edit Student" : "Add New Student"}
                onSubmit={handleSubmit}
                submitLabel={editMode ? "Update" : "Add"}
                loading={loading}
            >
                <Box display="flex" flexDirection="column" alignItems="center" mb={2}>
                    <Avatar src={formData.avatar} sx={{ width: 80, height: 80, mb: 1 }} />
                    <Button variant="outlined" component="label" startIcon={<PhotoIcon />} size="small">
                        Upload Photo
                        <input hidden accept="image/*" type="file" onChange={handleFileChange} />
                    </Button>
                </Box>
                <FormField label="Full Name" value={formData.name} onChange={(v) => setFormData({ ...formData, name: v })} error={errors.name} required />
                <FormField label="Class" value={formData.studentClass} onChange={(v) => setFormData({ ...formData, studentClass: v })} select>
                    {['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5'].map((cls) => (
                        <MenuItem key={cls} value={cls}>{cls}</MenuItem>
                    ))}
                </FormField>
                <FormField label="Email" type="email" value={formData.email} onChange={(v) => setFormData({ ...formData, email: v })} error={errors.email} required />
                <FormField label="Phone" value={formData.phone} onChange={(v) => setFormData({ ...formData, phone: v })} error={errors.phone} />
                <FormField label="Address" value={formData.address} onChange={(v) => setFormData({ ...formData, address: v })} multiline rows={2} />
                <FormField label="DOB" type="date" value={formData.dob} onChange={(v) => setFormData({ ...formData, dob: v })} InputLabelProps={{ shrink: true }} />
                <FormField label={editMode ? "New Password (Optional)" : "Password"} type="password" value={formData.password} onChange={(v) => setFormData({ ...formData, password: v })} error={errors.password} required={!editMode} />
            </FormDialog>

            <CSVImportDialog
                open={importOpen}
                onClose={() => setImportOpen(false)}
                onImport={handleImport}
                title="Bulk Student Import"
                template="name, email, phone, address, dob, password"
            />
        </SidebarLayout>
    );
}
