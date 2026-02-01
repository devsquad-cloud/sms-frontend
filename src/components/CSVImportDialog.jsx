import { useState, useRef } from 'react';
import {
    Dialog, DialogTitle, DialogContent, DialogActions,
    Button, Typography, Box, Alert, LinearProgress,
    List, ListItem, ListItemIcon, ListItemText, Divider
} from '@mui/material';
import {
    CloudUpload as UploadIcon,
    Description as FileIcon,
    CheckCircle as CheckIcon,
    Error as ErrorIcon
} from '@mui/icons-material';
import { parseCSV } from '../utils/csvUtils';

export default function CSVImportDialog({ open, onClose, onImport, title, template }) {
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const fileInputRef = useRef(null);

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            if (!selectedFile.name.endsWith('.csv')) {
                setError('Please select a valid CSV file.');
                return;
            }
            setFile(selectedFile);
            setError('');

            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const data = parseCSV(event.target.result);
                    setPreview(data.slice(0, 5)); // Show first 5 rows as preview
                } catch (err) {
                    setError('Failed to parse CSV file.');
                }
            };
            reader.readAsText(selectedFile);
        }
    };

    const handleImport = async () => {
        if (!file) return;
        setLoading(true);
        setError('');

        const reader = new FileReader();
        reader.onload = async (event) => {
            try {
                const data = parseCSV(event.target.result);
                await onImport(data);
                handleClose();
            } catch (err) {
                setError(err.message || 'Import failed.');
                setLoading(false);
            }
        };
        reader.readAsText(file);
    };

    const handleClose = () => {
        setFile(null);
        setPreview([]);
        setError('');
        setLoading(false);
        onClose();
    };

    return (
        <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
            <DialogTitle sx={{ fontWeight: 'bold' }}>{title}</DialogTitle>
            <DialogContent>
                <Box sx={{ mt: 1 }}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                        Import data using a CSV file. Make sure your file follows the required format.
                    </Typography>

                    {template && (
                        <Alert severity="info" sx={{ mb: 2 }}>
                            Required columns: <strong>{template}</strong>
                        </Alert>
                    )}

                    {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

                    <Box
                        sx={{
                            border: '2px dashed #ccc',
                            borderRadius: 2,
                            p: 4,
                            textAlign: 'center',
                            cursor: 'pointer',
                            bgcolor: '#fcfcfc',
                            '&:hover': { border: '2px dashed #1A73E8', bgcolor: '#f0f7ff' }
                        }}
                        onClick={() => fileInputRef.current.click()}
                    >
                        <UploadIcon sx={{ fontSize: 48, color: 'action.active', mb: 1 }} />
                        <Typography variant="h6">
                            {file ? file.name : 'Click to Upload CSV'}
                        </Typography>
                        <input
                            type="file"
                            ref={fileInputRef}
                            hidden
                            accept=".csv"
                            onChange={handleFileChange}
                        />
                    </Box>

                    {preview.length > 0 && (
                        <Box sx={{ mt: 3 }}>
                            <Typography variant="subtitle2" gutterBottom>Preview (first 5 rows):</Typography>
                            <List dense sx={{ bgcolor: '#f5f5f5', borderRadius: 1 }}>
                                {preview.map((row, idx) => (
                                    <ListItem key={idx}>
                                        <ListItemIcon><FileIcon fontSize="small" /></ListItemIcon>
                                        <ListItemText
                                            primary={Object.values(row).join(' | ')}
                                            primaryTypographyProps={{ variant: 'caption', noWrap: true }}
                                        />
                                    </ListItem>
                                ))}
                            </List>
                        </Box>
                    )}

                    {loading && <LinearProgress sx={{ mt: 2 }} />}
                </Box>
            </DialogContent>
            <DialogActions sx={{ p: 3 }}>
                <Button onClick={handleClose} disabled={loading}>Cancel</Button>
                <Button
                    variant="contained"
                    onClick={handleImport}
                    disabled={!file || loading}
                    startIcon={<CheckIcon />}
                >
                    {loading ? 'Importing...' : 'Start Import'}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
