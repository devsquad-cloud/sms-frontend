import { useMemo } from 'react';
import SidebarLayout from "../components/SidebarLayout";
import StatsCard from "../components/StatsCard";
import { Grid, Typography, Box, CircularProgress, Card, CardContent, Divider, List, ListItem, ListItemText, ListItemAvatar, Avatar } from "@mui/material";
import { People, Assessment, EventAvailable, EmojiEvents } from "@mui/icons-material";
import { useData } from "../hooks/useData";
import { Bar, Pie } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement
} from 'chart.js';
import { getSubjectAverages, getTopPerformers, getAttendanceDistribution } from "../utils/analyticsUtils";

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement
);

export default function AdminDashboard() {
    const { students, marks, attendance, loading } = useData();

    if (loading) return <Box display="flex" justifyContent="center" mt={5}><CircularProgress /></Box>;

    const subjectAverages = useMemo(() => getSubjectAverages(marks), [marks]);
    const topPerformers = useMemo(() => getTopPerformers(students, marks, 5), [students, marks]);
    const attendanceStats = useMemo(() => getAttendanceDistribution(attendance), [attendance]);

    const stats = useMemo(() => [
        {
            title: 'Total Students',
            value: students.length,
            icon: <People fontSize="medium" />,
            color: 'linear-gradient(195deg, #42424a, #191919)',
            footer: <span style={{ color: '#4caf50', fontWeight: 'bold' }}>Active </span>
        },
        {
            title: 'Avg Score',
            value: marks.length > 0 ? (marks.reduce((a, b) => a + b.score, 0) / marks.length).toFixed(1) : '0',
            icon: <Assessment fontSize="medium" />,
            color: 'linear-gradient(195deg, #49a3f1, #1A73E8)',
            footer: 'Academic Average'
        },
        {
            title: 'Attendance',
            value: attendance.length > 0 ? `${((attendance.reduce((a, b) => a + (b.present / b.total), 0) / attendance.length) * 100).toFixed(0)}%` : '0%',
            icon: <EventAvailable fontSize="medium" />,
            color: 'linear-gradient(195deg, #66bb6a, #43a047)',
            footer: 'Overall Presence'
        },
    ], [students.length, marks, attendance]);

    const barData = useMemo(() => ({
        labels: subjectAverages.map(s => s.subject),
        datasets: [{
            label: 'Average Score',
            data: subjectAverages.map(s => s.average),
            backgroundColor: 'rgba(26, 115, 232, 0.8)',
            borderRadius: 6
        }]
    }), [subjectAverages]);

    const pieData = useMemo(() => ({
        labels: ['Excellent (>90%)', 'Good (75-90%)', 'Average (50-75%)', 'Poor (<50%)'],
        datasets: [{
            data: attendanceStats,
            backgroundColor: [
                '#66bb6a',
                '#49a3f1',
                '#ffa726',
                '#ef5350'
            ]
        }]
    }), [attendanceStats]);

    return (
        <SidebarLayout role="admin" title="System Overview">
            <Box sx={{ mt: 2 }}>
                <Grid container spacing={4}>
                    {/* Stats Section */}
                    {stats.map((stat, index) => (
                        <Grid item xs={12} sm={6} md={4} key={index}>
                            <StatsCard
                                title={stat.title}
                                value={stat.value}
                                icon={stat.icon}
                                color={stat.color}
                                footer={stat.footer}
                            />
                        </Grid>
                    ))}

                    {/* Charts Section */}
                    <Grid item xs={12} md={8}>
                        <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
                            <CardContent>
                                <Typography variant="h6" fontWeight="bold" gutterBottom>Subject Performance</Typography>
                                <Box sx={{ height: 350 }}>
                                    <Bar
                                        data={barData}
                                        options={{
                                            responsive: true,
                                            maintainAspectRatio: false,
                                            plugins: { legend: { display: false } },
                                            scales: { y: { beginAtZero: true, max: 100 } }
                                        }}
                                    />
                                </Box>
                            </CardContent>
                        </Card>
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
                            <CardContent>
                                <Typography variant="h6" fontWeight="bold" gutterBottom>Attendance Distribution</Typography>
                                <Box sx={{ height: 350, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Pie
                                        data={pieData}
                                        options={{
                                            responsive: true,
                                            maintainAspectRatio: false,
                                            plugins: { legend: { position: 'bottom' } }
                                        }}
                                    />
                                </Box>
                            </CardContent>
                        </Card>
                    </Grid>

                    {/* Top Performers Section */}
                    <Grid item xs={12}>
                        <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
                            <CardContent sx={{ p: 4 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                    <EmojiEvents sx={{ color: '#D4AF37', mr: 1 }} />
                                    <Typography variant="h6" fontWeight="bold">Top Performing Students</Typography>
                                </Box>
                                <Divider sx={{ mb: 2 }} />
                                <List>
                                    {topPerformers.length > 0 ? topPerformers.map((performer, idx) => (
                                        <ListItem key={idx} sx={{ py: 1.5 }}>
                                            <ListItemAvatar>
                                                <Avatar sx={{ bgcolor: idx === 0 ? '#FFD700' : idx === 1 ? '#C0C0C0' : idx === 2 ? '#CD7F32' : '#e0e0e0' }}>
                                                    {idx + 1}
                                                </Avatar>
                                            </ListItemAvatar>
                                            <ListItemText
                                                primary={performer.name}
                                                secondary={`${performer.studentClass} • Avg: ${performer.average}%`}
                                                primaryTypographyProps={{ fontWeight: 'bold' }}
                                            />
                                            <Typography variant="h6" sx={{ color: 'primary.main', fontWeight: 'bold' }}>
                                                {performer.average}%
                                            </Typography>
                                        </ListItem>
                                    )) : (
                                        <Typography color="text.secondary" align="center">No mark records available.</Typography>
                                    )}
                                </List>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            </Box>
        </SidebarLayout>
    );
}
