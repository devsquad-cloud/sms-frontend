import { createTheme } from '@mui/material/styles';

export const getTheme = (mode) => createTheme({
    palette: {
        mode,
        ...(mode === 'light'
            ? {
                // LIGHT MODE PALETTE
                primary: {
                    main: '#1E88E5',
                    light: '#6AB7FF',
                    dark: '#005CB2',
                    contrastText: '#ffffff',
                },
                secondary: {
                    main: '#26A69A',
                    light: '#64D8CB',
                    dark: '#00766C',
                    contrastText: '#ffffff',
                },
                background: {
                    default: '#F4F6F8',
                    paper: '#ffffff',
                },
                text: {
                    primary: '#2B3445',
                    secondary: '#7D879C',
                },
            }
            : {
                // DARK MODE PALETTE
                primary: {
                    main: '#90CAF9', // Lighter blue for dark mode
                    light: '#E3F2FD',
                    dark: '#42A5F5',
                    contrastText: '#000000',
                },
                secondary: {
                    main: '#80CBC4', // Lighter teal
                    light: '#B2DFDB',
                    dark: '#4DB6AC',
                    contrastText: '#000000',
                },
                background: {
                    default: '#121212', // Standard Dark Mode BG
                    paper: '#1E1E1E',   // Slightly lighter for cards
                },
                text: {
                    primary: '#ffffff',
                    secondary: '#B0B8C4',
                },
            }),
    },
    typography: {
        fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
        h1: { fontWeight: 700 },
        h2: { fontWeight: 700 },
        h3: { fontWeight: 600 },
        h4: { fontWeight: 600 },
        h5: { fontWeight: 600 },
        h6: { fontWeight: 600 },
        button: { textTransform: 'none', fontWeight: 600 },
    },
    shape: {
        borderRadius: 12,
    },
    components: {
        MuiCard: {
            styleOverrides: {
                root: {
                    borderRadius: 16,
                    boxShadow: mode === 'light' ? '0px 10px 30px rgba(0, 0, 0, 0.05)' : '0px 10px 30px rgba(0, 0, 0, 0.5)',
                    border: mode === 'light' ? '1px solid rgba(0, 0, 0, 0.05)' : '1px solid rgba(255, 255, 255, 0.05)',
                },
            },
        },
        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: 8,
                    padding: '8px 24px',
                },
                contained: {
                    boxShadow: 'none',
                    '&:hover': {
                        boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.2)',
                    },
                },
            },
        },
        MuiPaper: {
            styleOverrides: {
                root: {
                    backgroundImage: 'none',
                },
            },
        },
        MuiTableCell: {
            styleOverrides: {
                head: {
                    fontWeight: 600,
                    backgroundColor: mode === 'light' ? '#F9FAFB' : '#272727',
                    color: mode === 'light' ? '#2B3445' : '#ffffff',
                },
            },
        },
    },
});
