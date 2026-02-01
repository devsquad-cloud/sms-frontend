import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import {
    Container, Card, CardContent, Typography, TextField, Button, Alert, Box, CircularProgress
} from "@mui/material";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const { user, login, loading, error: authError } = useAuth();
    const [localError, setLocalError] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        if (user) {
            navigate(user.role === 'admin' ? '/admin' : '/student', { replace: true });
        }
    }, [user, navigate]);

    const handleLogin = async (e) => {
        e.preventDefault();
        setLocalError("");

        if (!email || !password) {
            setLocalError("Please enter both email and password");
            return;
        }

        const success = await login(email, password);
        if (!success && !authError) {
            setLocalError("Login failed. Please try again.");
        }
    };

    const displayError = localError || authError;

    return (
        <Box sx={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, #1E88E5 0%, #26A69A 100%)',
            padding: 2
        }}>
            <Container maxWidth="xs" sx={{ display: 'flex', justifyContent: 'center' }}>
                <Card sx={{
                    width: '100%',
                    boxShadow: '0px 20px 40px rgba(0,0,0,0.15)',
                    p: 2
                }}>
                    <CardContent sx={{ p: 4 }}>
                        <Typography variant="h4" align="center" gutterBottom color="primary.main" fontWeight="800">
                            Welcome Back
                        </Typography>
                        <Typography variant="body1" align="center" color="text.secondary" sx={{ mb: 4 }}>
                            Sign in to Student Management System
                        </Typography>

                        {displayError && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{displayError}</Alert>}

                        <form onSubmit={handleLogin}>
                            <TextField
                                fullWidth
                                label="Email Address"
                                variant="outlined"
                                margin="normal"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                InputProps={{ sx: { borderRadius: 2 } }}
                                disabled={loading}
                                required
                            />
                            <TextField
                                fullWidth
                                label="Password"
                                type="password"
                                variant="outlined"
                                margin="normal"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                InputProps={{ sx: { borderRadius: 2 } }}
                                disabled={loading}
                                required
                            />

                            <p>
                                Email:admin@gmail.com
                                Password:admin123<br></br>
                                Student Login (Example)<br></br>
                                Email:alice@gmail.com
                                Password:123456
                            </p>

                            <Button
                                type="submit"
                                fullWidth
                                variant="contained"
                                size="large"
                                sx={{ mt: 4, mb: 2, height: 48, fontSize: '1rem' }}
                                disabled={loading}
                            >
                                {loading ? <CircularProgress size={24} color="inherit" /> : 'Sign In'}
                            </Button>

                            <Box textAlign="center" mt={2}>
                                <Link to="/register" style={{ textDecoration: 'none', color: '#1E88E5', fontWeight: 600 }}>
                                    Need an account? Register here
                                </Link>
                            </Box>
                        </form>
                    </CardContent>
                </Card>
            </Container>
        </Box>
    );
}
