import { useState, useRef } from "react";
import SidebarLayout from "../components/SidebarLayout";
import FormField from "../components/FormField";
import {
    Container, Typography, Avatar, Button,
    Box, Divider, Alert, CircularProgress, Chip, IconButton, useTheme, useMediaQuery, Paper
} from "@mui/material";
import {
    CloudUpload as UploadIcon,
    Save as SaveIcon,
    Person as PersonIcon,
    Badge as BadgeIcon,
    Email as EmailIcon,
    Phone as PhoneIcon,
    Home as HomeIcon,
    Cake as CakeIcon,
    Edit as EditIcon,
    CameraAlt as CameraIcon,
    School as SchoolIcon,
    CalendarMonth as CalendarIcon
} from "@mui/icons-material";
import { compressImage } from '../utils/imageUtils';
import { useAuth } from "../hooks/useAuth";
import { useData } from "../hooks/useData";
import { validatePhone, validateName } from "../utils/validation";

export default function Profile() {
    const { user, login } = useAuth();
    const { updateStudent } = useData();
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState('');
    const [errors, setErrors] = useState({});
    const fileInputRef = useRef(null);
    const theme = useTheme();
    // Using sm breakpoint (600px) as the threshold for mobile layout
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    const [formData, setFormData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        studentId: user?.studentId || '',
        phone: user?.phone || '',
        address: user?.address || '',
        dob: user?.dob || '',
        avatar: user?.avatar || ''
    });

    const handleAvatarClick = () => fileInputRef.current.click();

    const handleImageUpload = async (event) => {
        const file = event.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                setMsg('error:Image size should be less than 5MB');
                return;
            }
            try {
                const compressedBase64 = await compressImage(file, 300, 0.7);
                setFormData(prev => ({ ...prev, avatar: compressedBase64 }));
            } catch (err) {
                console.error("Error compressing image:", err);
                setMsg("error:Failed to process image");
            }
        }
    };

    const validate = () => {
        const newErrors = {};
        const nameVal = validateName(formData.name);
        if (!nameVal.isValid) newErrors.name = nameVal.message;

        if (formData.phone) {
            const phoneVal = validatePhone(formData.phone);
            if (!phoneVal.isValid) newErrors.phone = phoneVal.message;
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSave = async () => {
        if (!validate()) return;
        setLoading(true);
        setMsg('');

        try {
            const updated = await updateStudent(user.id, formData);
            localStorage.setItem('user', JSON.stringify(updated));
            setMsg('success:Profile updated successfully!');
            setTimeout(() => window.location.reload(), 1500);
        } catch (err) {
            setMsg(`error:${err.message}`);
        } finally {
            setLoading(false);
        }
    };

    const InfoRow = ({ icon: Icon, label, value }) => (
        <Box display="flex" alignItems="center" gap={2} mb={2}>
            <Box sx={{
                p: 1,
                borderRadius: '50%',
                bgcolor: 'primary.light',
                color: 'primary.main',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                opacity: 0.15
            }}>
                <Icon fontSize="small" />
            </Box>
            <Box>
                <Typography variant="caption" color="text.secondary" display="block">
                    {label}
                </Typography>
                <Typography variant="body2" fontWeight="medium">
                    {value || 'Not set'}
                </Typography>
            </Box>
        </Box>
    );

    return (
        <SidebarLayout role="student" title="My Profile">
            <Container maxWidth="lg" sx={{ mt: 2, mb: 4 }}>
                <Paper
                    elevation={0}
                    sx={{
                        borderRadius: 4,
                        overflow: 'hidden',
                        border: '1px solid',
                        borderColor: 'divider',
                        display: 'flex',
                        flexDirection: { xs: 'column', sm: 'row' } // Flex column on mobile, row on tablet/desktop
                    }}
                >
                    {/* Left Side: Profile Summary */}
                    <Box sx={{
                        width: { xs: '100%', sm: '320px' }, // Fixed width on desktop
                        flexShrink: 0,
                        bgcolor: isMobile ? 'transparent' : 'grey.50',
                        borderRight: { xs: 'none', sm: '1px solid' },
                        borderBottom: { xs: '1px solid', sm: 'none' }, // Divider for mobile
                        borderColor: 'divider',
                        position: 'relative'
                    }}>
                        {/* Header Background for Left Pane */}
                        <Box sx={{
                            height: 140,
                            background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            zIndex: 0
                        }} />

                        <Box sx={{ position: 'relative', zIndex: 1, px: 3, pb: 4, textAlign: 'center', pt: 6 }}>
                            <Box sx={{ position: 'relative', display: 'inline-block' }}>
                                <Avatar
                                    src={formData.avatar}
                                    sx={{
                                        width: 140,
                                        height: 140,
                                        border: '5px solid white',
                                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                                        fontSize: '3.5rem',
                                        bgcolor: theme.palette.primary.main
                                    }}
                                >
                                    {formData.name?.charAt(0)}
                                </Avatar>
                                <IconButton
                                    onClick={handleAvatarClick}
                                    sx={{
                                        position: 'absolute',
                                        bottom: 5,
                                        right: 5,
                                        bgcolor: 'white',
                                        boxShadow: 2,
                                        '&:hover': { bgcolor: 'grey.100' }
                                    }}
                                    size="small"
                                >
                                    <CameraIcon color="primary" fontSize="small" />
                                </IconButton>
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    hidden
                                    accept="image/*"
                                    onChange={handleImageUpload}
                                />
                            </Box>

                            <Typography variant="h5" fontWeight="bold" sx={{ mt: 2 }}>
                                {formData.name}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" gutterBottom>
                                {formData.email}
                            </Typography>

                            <Chip
                                label={user?.studentId}
                                size="small"
                                color="primary"
                                variant="soft"
                                sx={{ mt: 1, fontWeight: 600, borderRadius: 2 }}
                            />

                            <Divider sx={{ my: 4 }} />

                            <Box sx={{ textAlign: 'left', px: 2 }}>
                                <InfoRow icon={SchoolIcon} label="Class" value={user?.studentClass || 'Class Not Assigned'} />
                                <InfoRow icon={CalendarIcon} label="Enrollment Date" value={user?.enrollmentDate} />
                                <InfoRow icon={PersonIcon} label="Role" value="Student" />
                            </Box>
                        </Box>
                    </Box>

                    {/* Right Side: Edit Form */}
                    <Box sx={{ flex: 1, p: 4 }}>
                        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                            <div>
                                <Typography variant="h6" fontWeight="bold">
                                    Personal Information
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    Manage your personal details and contact info
                                </Typography>
                            </div>
                            {loading && <CircularProgress size={24} />}
                        </Box>

                        {msg && (
                            <Alert
                                severity={msg.startsWith('success') ? 'success' : 'error'}
                                sx={{ mb: 3, borderRadius: 2 }}
                                onClose={() => setMsg('')}
                            >
                                {msg.split(':')[1]}
                            </Alert>
                        )}

                        <Box component="form" sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                            {/* Flex Row for Name and Phone */}
                            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3 }}>
                                <Box sx={{ flex: 1 }}>
                                    <FormField
                                        label="Full Name"
                                        value={formData.name}
                                        onChange={(val) => setFormData({ ...formData, name: val })}
                                        error={errors.name}
                                        required
                                        icon={<PersonIcon color="action" />}
                                    />
                                </Box>
                                <Box sx={{ flex: 1 }}>
                                    <FormField
                                        label="Phone Number"
                                        value={formData.phone}
                                        onChange={(val) => setFormData({ ...formData, phone: val })}
                                        error={errors.phone}
                                        placeholder="e.g. 1234567890"
                                        icon={<PhoneIcon color="action" />}
                                    />
                                </Box>
                            </Box>

                            {/* Flex Row for DOB and Email */}
                            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3 }}>
                                <Box sx={{ flex: 1 }}>
                                    <FormField
                                        label="Date of Birth"
                                        type="date"
                                        value={formData.dob}
                                        onChange={(val) => setFormData({ ...formData, dob: val })}
                                        InputLabelProps={{ shrink: true }}
                                        icon={<CakeIcon color="action" />}
                                    />
                                </Box>
                                <Box sx={{ flex: 1 }}>
                                    <FormField
                                        label="Email Address"
                                        value={formData.email}
                                        disabled
                                        icon={<EmailIcon color="action" />}
                                    />
                                </Box>
                            </Box>

                            {/* Full Width Address */}
                            <Box sx={{ width: '100%' }}>
                                <FormField
                                    label="Home Address"
                                    value={formData.address}
                                    onChange={(val) => setFormData({ ...formData, address: val })}
                                    multiline
                                    rows={3}
                                    placeholder="Enter your complete address..."
                                    icon={<HomeIcon color="action" sx={{ mt: 1 }} />}
                                />
                            </Box>
                        </Box>

                        <Box sx={{ mt: 5, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                            <Button
                                variant="outlined"
                                onClick={() => window.location.reload()}
                                disabled={loading}
                                sx={{ borderRadius: 2, px: 3 }}
                            >
                                Cancel
                            </Button>
                            <Button
                                variant="contained"
                                onClick={handleSave}
                                disabled={loading}
                                startIcon={<SaveIcon />}
                                sx={{
                                    px: 4,
                                    borderRadius: 2,
                                    boxShadow: 2,
                                    background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`
                                }}
                            >
                                Save Changes
                            </Button>
                        </Box>
                    </Box>
                </Paper>
            </Container>
        </SidebarLayout>
    );
}
