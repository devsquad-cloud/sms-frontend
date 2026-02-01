import { TextField } from "@mui/material";

export default function FormField({
    label,
    value,
    onChange,
    type = "text",
    required = false,
    error = null,
    helperText = "",
    ...props
}) {
    return (
        <TextField
            margin="dense"
            label={label}
            type={type}
            fullWidth
            variant="outlined"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            required={required}
            error={!!error}
            helperText={error || helperText}
            inputProps={{ 'aria-label': label }}
            sx={{ mb: 2 }}
            {...props}
        />
    );
}
