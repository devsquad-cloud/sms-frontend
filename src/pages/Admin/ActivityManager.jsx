import { useState } from 'react';
import SidebarLayout from '../../components/SidebarLayout';
import EnhancedTable from '../../components/EnhancedTable';
import FormDialog from '../../components/FormDialog';
import FormField from '../../components/FormField';
import {
    Button, IconButton, Chip, Box, Typography, TableRow, TableCell, MenuItem,
    Checkbox
} from '@mui/material';
import { Add, Edit, Delete } from '@mui/icons-material';
import { useData } from '../../hooks/useData';

export default function ActivityManager() {
    const { activities, addActivity, updateActivity, deleteActivity, loading } = useData();
    const [open, setOpen] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [currentActivity, setCurrentActivity] = useState({ title: '', description: '', date: '', priority: 'medium', targetClass: '' });

    const handleOpen = (activity = null) => {
        if (activity) {
            setCurrentActivity(activity);
            setEditMode(true);
        } else {
            setCurrentActivity({ title: '', description: '', date: '', priority: 'medium', targetClass: '' });
            setEditMode(false);
        }
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
        setCurrentActivity({ title: '', description: '', date: '', priority: 'medium', targetClass: '' });
    };

    const handleSave = async () => {
        try {
            if (editMode) {
                await updateActivity(currentActivity.id, currentActivity);
            } else {
                await addActivity(currentActivity);
            }
            handleClose();
        } catch (err) {
            console.error('Save failed:', err);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this activity?')) {
            try {
                await deleteActivity(id);
            } catch (err) {
                console.error('Delete failed:', err);
            }
        }
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'high': return 'error';
            case 'medium': return 'warning';
            case 'low': return 'success';
            default: return 'default';
        }
    };

    const columns = [
        { id: 'title', label: 'Title', sortable: true, searchable: true },
        { id: 'target', label: 'Target', align: 'center', sortable: true },
        { id: 'description', label: 'Description', sortable: true, searchable: true },
        { id: 'date', label: 'Date', sortable: true },
        { id: 'priority', label: 'Priority', align: 'center', sortable: true },
        { id: 'actions', label: 'Actions', align: 'right' }
    ];

    const renderRow = (activity, index, isSelected, onSelect) => (
        <TableRow key={activity.id} hover selected={isSelected}>
            <TableCell padding="checkbox">
                <Checkbox checked={isSelected} onChange={onSelect} />
            </TableCell>
            <TableCell>{activity.title}</TableCell>
            <TableCell align="center">
                <Chip label={activity.targetClass || "All"} size="small" color={activity.targetClass ? "primary" : "default"} variant="outlined" />
            </TableCell>
            <TableCell>{activity.description}</TableCell>
            <TableCell>{activity.date}</TableCell>
            <TableCell align="center">
                <Chip
                    label={activity.priority?.toUpperCase()}
                    color={getPriorityColor(activity.priority)}
                    size="small"
                    variant="outlined"
                />
            </TableCell>
            <TableCell align="right">
                <IconButton color="primary" onClick={() => handleOpen(activity)} size="small">
                    <Edit fontSize="small" />
                </IconButton>
                <IconButton color="error" onClick={() => handleDelete(activity.id)} size="small">
                    <Delete fontSize="small" />
                </IconButton>
            </TableCell>
        </TableRow>
    );

    return (
        <SidebarLayout role="admin" title="Activity Management">
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h5" fontWeight="bold">Recent Activities</Typography>
                <Button variant="contained" startIcon={<Add />} onClick={() => handleOpen()}>
                    Add Activity
                </Button>
            </Box>

            <EnhancedTable
                data={activities}
                columns={columns}
                title="Activity List"
                renderRow={renderRow}
                enableSelection={true}
                // Bulk delete for activities not yet in useData but could be added easily
                // For now just pass null or handle locally
                exportFilename="activities"
                searchFields={['title', 'description']}
                defaultRowsPerPage={5}
            />

            <FormDialog
                open={open}
                onClose={handleClose}
                title={editMode ? 'Edit Activity' : 'Add New Activity'}
                onSubmit={handleSave}
                submitLabel={editMode ? 'Update' : 'Add'}
                loading={loading}
            >
                <FormField
                    label="Title"
                    value={currentActivity.title}
                    onChange={(val) => setCurrentActivity({ ...currentActivity, title: val })}
                    required
                />
                <FormField
                    label="Description"
                    multiline
                    rows={3}
                    value={currentActivity.description}
                    onChange={(val) => setCurrentActivity({ ...currentActivity, description: val })}
                    required
                />
                <FormField
                    label="Date"
                    type="date"
                    value={currentActivity.date}
                    onChange={(val) => setCurrentActivity({ ...currentActivity, date: val })}
                    InputLabelProps={{ shrink: true }}
                    required
                />
                <FormField
                    select
                    label="Target Audience"
                    value={currentActivity.targetClass ? 'class' : 'all'}
                    onChange={(val) => setCurrentActivity({ ...currentActivity, targetClass: val === 'all' ? '' : 'Class 1' })}
                    required
                >
                    <MenuItem value="all">All Students</MenuItem>
                    <MenuItem value="class">Specific Class</MenuItem>
                </FormField>

                {currentActivity.targetClass && (
                    <FormField
                        select
                        label="Select Class"
                        value={currentActivity.targetClass}
                        onChange={(val) => setCurrentActivity({ ...currentActivity, targetClass: val })}
                        required={!!currentActivity.targetClass}
                    >
                        {['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5'].map((cls) => (
                            <MenuItem key={cls} value={cls}>{cls}</MenuItem>
                        ))}
                    </FormField>
                )}

                <FormField
                    select
                    label="Priority"
                    value={currentActivity.priority}
                    onChange={(val) => setCurrentActivity({ ...currentActivity, priority: val })}
                    required
                >
                    <MenuItem value="low">Low</MenuItem>
                    <MenuItem value="medium">Medium</MenuItem>
                    <MenuItem value="high">High</MenuItem>
                </FormField>
            </FormDialog>
        </SidebarLayout>
    );
}
