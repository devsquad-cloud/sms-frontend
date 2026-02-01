import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import {
    Container, Card, CardContent, Typography, TextField, Button, Box, MenuItem, Alert, CircularProgress
} from "@mui/material";
import { validateEmail, validateName } from "../utils/validation";
import { validatePasswordStrength } from "../utils/passwordUtils";

export default function Register() {
    const [formData, setFormData] = useState({
        name: '', email: '', password: '', role: 'student'
    });
    const [errors, setErrors] = useState({});
    const { register, loading, error: authError } = useAuth();
    const navigate = useNavigate();

    const validate = () => {
        const newErrors = {};
        const nameVal = validateName(formData.name);
        if (!nameVal.isValid) newErrors.name = nameVal.message;

        const emailVal = validateEmail(formData.email);
        if (!emailVal.isValid) newErrors.email = emailVal.message;

        const passVal = validatePasswordStrength(formData.password);
        if (!passVal.isValid) newErrors.password = passVal.message;

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        if (!validate()) return;

        const success = await register(formData);
        if (success) {
            alert('Registration successful! Please login.');
            navigate('/');
        }
    };

    return (
        <Box sx={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, #1E88E5 0%, #26A69A 100%)',
            padding: 2
        }}>
            <Container maxWidth="xs">
                <Card sx={{
                    width: '100%',
                    boxShadow: '0px 20px 40px rgba(0,0,0,0.15)',
                    p: 2
                }}>
                    <CardContent sx={{ p: 4 }}>
                        <Typography variant="h4" align="center" gutterBottom color="primary.main" fontWeight="800">
                            Create Account
                        </Typography>
                        <Typography variant="body1" align="center" color="text.secondary" sx={{ mb: 4 }}>
                            Join the Student Management System
                        </Typography>

                        {authError && <Alert severity="error" sx={{ mb: 3 }}>{authError}</Alert>}

                        <form onSubmit={handleRegister}>
                            <TextField
                                fullWidth label="Full Name" margin="normal" variant="outlined"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                error={!!errors.name}
                                helperText={errors.name}
                                InputProps={{ sx: { borderRadius: 2 } }}
                                disabled={loading}
                            />
                            <TextField
                                fullWidth label="Email Address" margin="normal"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                error={!!errors.email}
                                helperText={errors.email}
                                InputProps={{ sx: { borderRadius: 2 } }}
                                disabled={loading}
                            />
                            <TextField
                                fullWidth label="Password" type="password" margin="normal"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                error={!!errors.password}
                                helperText={errors.password}
                                InputProps={{ sx: { borderRadius: 2 } }}
                                disabled={loading}
                            />
                            <TextField
                                select fullWidth label="Role" margin="normal"
                                value={formData.role}
                                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                InputProps={{ sx: { borderRadius: 2 } }}
                                disabled={loading}
                            >
                                <MenuItem value="student">Student</MenuItem>
                                <MenuItem value="admin">Admin</MenuItem>
                            </TextField>

                            <Button
                                type="submit" fullWidth variant="contained" color="primary" size="large"
                                sx={{ mt: 4, mb: 2, height: 48, fontSize: '1rem' }}
                                disabled={loading}
                            >
                                {loading ? <CircularProgress size={24} /> : 'Register Now'}
                            </Button>

                            <Box textAlign="center" mt={2}>
                                <Link to="/" style={{ textDecoration: 'none', color: '#1E88E5', fontWeight: 600 }}>
                                    Already have an account? Sign In
                                </Link>
                            </Box>
                        </form>
                    </CardContent>
                </Card>
            </Container>
        </Box>
    );
}
