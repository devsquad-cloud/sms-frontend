import { useState, useContext } from 'react';
import {
    Box, Drawer, AppBar, Toolbar, List, Typography, Divider, IconButton,
    ListItem, ListItemButton, ListItemIcon, ListItemText, Avatar, Menu, MenuItem,
    Button, Paper
} from '@mui/material';
import {
    Menu as MenuIcon, Dashboard as DashboardIcon,
    Assessment as MarksIcon, EventNote as AttendanceIcon,
    Logout as LogoutIcon, Person as PersonIcon, People as GroupIcon,
    CheckCircle as CheckIcon, GradeOutlined as GradesIcon, Campaign as AnnouncementIcon,
    ReceiptLong as ReceiptIcon, Brightness4, Brightness7
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { ThemeContext } from '../contexts/ThemeContext';

const DRAWER_WIDTH = 250;

const MENU_ITEMS = {
    student: [
        { text: 'Dashboard', icon: <DashboardIcon />, path: '/student' },
        { text: 'My Profile', icon: <PersonIcon />, path: '/student/profile' },
        { text: 'Marks', icon: <MarksIcon />, path: '/student/marks' },
        { text: 'Attendance', icon: <AttendanceIcon />, path: '/student/attendance' },
    ],
    admin: [
        { text: 'Dashboard', icon: <DashboardIcon />, path: '/admin' },
        { text: 'Students', icon: <GroupIcon />, path: '/admin/students' },
        { text: 'Assign Marks', icon: <GradesIcon />, path: '/admin/marks' },
        { text: 'Attendance', icon: <CheckIcon />, path: '/admin/attendance' },
        { text: 'Activities', icon: <AnnouncementIcon />, path: '/admin/activities' },
        { text: 'Fees', icon: <ReceiptIcon />, path: '/admin/fees' },
    ]
};

export default function SidebarLayout({ children, role, title }) {
    const { logout, user } = useAuth();
    const { mode, toggleTheme } = useContext(ThemeContext);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [anchorEl, setAnchorEl] = useState(null);
    const navigate = useNavigate();
    const location = useLocation();

    const handleDrawerToggle = () => setMobileOpen(!mobileOpen);
    const handleMenu = (event) => setAnchorEl(event.currentTarget);
    const handleClose = () => setAnchorEl(null);

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/');
        } catch (err) {
            console.error('Logout failed:', err);
        }
    };

    const menu = MENU_ITEMS[role] || [];

    const drawer = (
        <Box sx={{ height: '100%', bgcolor: '#1a2035', color: 'white', position: 'relative' }}>
            <Toolbar sx={{ justifyContent: 'center', mb: 1 }}>
                <Typography variant="h6" noWrap component="div" sx={{ fontWeight: 'bold', fontSize: '1rem', letterSpacing: '1px' }}>
                    {role === 'admin' ? 'ADMIN PANEL' : 'STUDENT PANEL'}
                </Typography>
            </Toolbar>
            <Divider sx={{ bgcolor: 'rgba(255,255,255,0.2)', mx: 2, mb: 2 }} />
            <List sx={{ px: 2 }}>
                {menu.map((item) => {
                    const isActive = location.pathname === item.path;
                    return (
                        <ListItem key={item.text} disablePadding sx={{ mb: 1 }}>
                            <ListItemButton
                                onClick={() => navigate(item.path)}
                                sx={{
                                    borderRadius: 1,
                                    background: isActive
                                        ? 'linear-gradient(195deg, #49a3f1, #1A73E8)'
                                        : 'transparent',
                                    boxShadow: isActive
                                        ? '0 4px 20px 0 rgba(0,0,0,0.14), 0 7px 10px -5px rgba(244, 67, 54, 0.4)'
                                        : 'none',
                                    '&:hover': {
                                        bgcolor: isActive ? 'transparent' : 'rgba(255,255,255,0.1)'
                                    }
                                }}
                            >
                                <ListItemIcon sx={{ color: 'white', minWidth: 40 }}>
                                    {item.icon}
                                </ListItemIcon>
                                <ListItemText primary={item.text} primaryTypographyProps={{ fontSize: '0.875rem', fontWeight: isActive ? 600 : 400 }} />
                            </ListItemButton>
                        </ListItem>
                    );
                })}
            </List>
            <Box sx={{ position: 'absolute', bottom: 20, width: '100%', px: 2, textAlign: 'center' }}>
                <Button
                    variant="contained"
                    size="small"
                    color="error"
                    fullWidth
                    startIcon={<LogoutIcon fontSize="small" />}
                    onClick={handleLogout}
                    sx={{ background: 'linear-gradient(195deg, #EF5350, #E53935)', borderRadius: 2 }}
                >
                    Logout
                </Button>
            </Box>
        </Box>
    );

    return (
        <Box sx={{ display: 'flex' }}>
            <AppBar
                position="fixed"
                color="inherit"
                elevation={0}
                sx={{
                    width: { sm: `calc(100% - ${DRAWER_WIDTH}px)` },
                    ml: { sm: `${DRAWER_WIDTH}px` },
                    bgcolor: 'rgba(255, 255, 255, 0.8)',
                    backdropFilter: 'blur(10px)',
                    zIndex: (theme) => theme.zIndex.drawer + 1
                }}
            >
                <Toolbar>
                    <IconButton
                        color="inherit"
                        edge="start"
                        onClick={handleDrawerToggle}
                        sx={{ mr: 2, display: { sm: 'none' } }}
                    >
                        <MenuIcon />
                    </IconButton>
                    <Box sx={{ flexGrow: 1 }}>
                        <Typography variant="h6" noWrap component="div" fontWeight="bold">
                            {title}
                        </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <IconButton onClick={toggleTheme} color="inherit">
                            {mode === 'dark' ? <Brightness7 /> : <Brightness4 />}
                        </IconButton>
                        <Box sx={{ textAlign: 'right', display: { xs: 'none', md: 'block' } }}>
                            <Typography variant="body2" fontWeight="600">{user?.name}</Typography>
                            <Typography variant="caption" color="text.secondary">{user?.role?.toUpperCase()}</Typography>
                        </Box>
                        <IconButton size="small" onClick={handleMenu}>
                            <Avatar
                                src={user?.avatar}
                                sx={{ bgcolor: '#1A73E8', width: 36, height: 36 }}
                            >
                                {user?.name?.charAt(0)}
                            </Avatar>
                        </IconButton>
                    </Box>
                    <Menu
                        anchorEl={anchorEl}
                        open={Boolean(anchorEl)}
                        onClose={handleClose}
                        PaperProps={{
                            sx: { mt: 1.5, width: 200, borderRadius: 2, boxShadow: '0 4px 20px 0 rgba(0,0,0,0.1)' }
                        }}
                    >
                        <Box sx={{ px: 2, py: 1 }}>
                            <Typography variant="subtitle2" noWrap>{user?.name}</Typography>
                            <Typography variant="caption" color="text.secondary" noWrap>{user?.email}</Typography>
                        </Box>
                        <Divider />
                        {role === 'student' && (
                            <MenuItem onClick={() => { navigate('/student/profile'); handleClose(); }}>
                                <ListItemIcon><PersonIcon fontSize="small" /></ListItemIcon>
                                My Profile
                            </MenuItem>
                        )}
                        <MenuItem onClick={handleLogout}>
                            <ListItemIcon><LogoutIcon fontSize="small" /></ListItemIcon>
                            Logout
                        </MenuItem>
                    </Menu>
                </Toolbar>
            </AppBar>

            <Box
                component="nav"
                sx={{ width: { sm: DRAWER_WIDTH } }}
            >
                <Drawer
                    variant="temporary"
                    open={mobileOpen}
                    onClose={handleDrawerToggle}
                    ModalProps={{ keepMounted: true }}
                    sx={{
                        display: { xs: 'block', sm: 'none' },
                        '& .MuiDrawer-paper': { boxSizing: 'border-box', width: DRAWER_WIDTH, bgcolor: '#1a2035', border: 'none' },
                    }}
                >
                    {drawer}
                </Drawer>
                <Drawer
                    variant="permanent"
                    sx={{
                        display: { xs: 'none', sm: 'block' },
                        '& .MuiDrawer-paper': { boxSizing: 'border-box', width: DRAWER_WIDTH, bgcolor: 'transparent', border: 'none', p: 2 },
                    }}
                    open
                >
                    <Paper
                        elevation={4}
                        sx={{
                            height: 'calc(100vh - 32px)',
                            borderRadius: '12px',
                            overflow: 'hidden',
                            bgcolor: '#1a2035'
                        }}
                    >
                        {drawer}
                    </Paper>
                </Drawer>
            </Box>

            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    p: { xs: 2, sm: 3 },
                    width: { sm: `calc(100% - ${DRAWER_WIDTH}px)` },
                    minHeight: '100vh',
                    mt: { xs: 7, sm: 8 },
                    bgcolor: 'background.default'
                }}
            >
                {children}
            </Box>
        </Box>
    );
}
