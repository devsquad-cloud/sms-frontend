import React from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';

export default function StatsCard({ icon, title, value, footer, color }) {
    return (
        <Card sx={{ overflow: 'visible', position: 'relative', mt: 5 }}>
            <CardContent sx={{ p: 2, position: 'relative' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Box
                        sx={{
                            width: 44,
                            height: 44,
                            background: color || 'linear-gradient(195deg, #42424a, #191919)',
                            borderRadius: 3,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 4px 20px 0 rgba(0,0,0,0.14), 0 7px 10px -5px rgba(64,64,64,0.4)',
                            color: 'white',
                            fontSize: '2rem',
                            mt: '25px'
                        }}
                    >
                        {React.cloneElement(icon, { fontSize: 'inherit' })}
                    </Box>
                    <Box sx={{ textAlign: 'right' }}>
                        <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem', textTransform: 'uppercase', fontWeight: 600 }}>
                            {title}
                        </Typography>
                        <Typography variant="h4" fontWeight="bold" sx={{ mt: 0.5 }}>
                            {value}
                        </Typography>
                    </Box>
                </Box>
            </CardContent>
            <Box sx={{ borderTop: '1px solid rgba(0,0,0,0.08)', px: 2, py: 1.5 }}>
                <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                    {footer}
                </Typography>
            </Box>
        </Card>
    );
}
