import {
    Dialog, DialogTitle, DialogContent, DialogActions, Button, Box, CircularProgress
} from "@mui/material";

export default function FormDialog({
    open,
    onClose,
    title,
    children,
    onSubmit,
    submitLabel = "Save",
    cancelLabel = "Cancel",
    loading = false
}) {
    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>{title}</DialogTitle>
            <DialogContent>
                <Box sx={{ mt: 1 }}>
                    {children}
                </Box>
            </DialogContent>
            <DialogActions sx={{ p: 2, px: 3 }}>
                <Button onClick={onClose} disabled={loading}>{cancelLabel}</Button>
                <Button
                    onClick={onSubmit}
                    variant="contained"
                    disabled={loading}
                    sx={{ minWidth: 100 }}
                >
                    {loading ? <CircularProgress size={24} color="inherit" /> : submitLabel}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
