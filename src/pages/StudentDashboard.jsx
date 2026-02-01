import { useMemo } from 'react';
import SidebarLayout from "../components/SidebarLayout";
import StatsCard from "../components/StatsCard";
import { Grid, Card, Typography, Box, CircularProgress, Divider, List, ListItem, ListItemText, LinearProgress } from "@mui/material";
import {
    Notifications,
    AccountCircle,
    Timeline,
    School,
    EventAvailable,
    TrendingUp,
    Payment as PaymentIcon
} from "@mui/icons-material";
import { useAuth } from "../hooks/useAuth";
import { useData } from "../hooks/useData";
import { Radar } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    RadialLinearScale,
    PointElement,
    LineElement,
    Filler,
    Tooltip,
    Legend,
} from 'chart.js';
import { calculateGPA } from "../utils/analyticsUtils";

ChartJS.register(
    RadialLinearScale,
    PointElement,
    LineElement,
    Filler,
    Tooltip,
    Legend
);

export default function StudentDashboard() {
    const { user } = useAuth();
    const { activities, marks, attendance, fees, loading } = useData(); // Added fees

    if (loading) return <Box display="flex" justifyContent="center" mt={5}><CircularProgress /></Box>;

    const studentMarks = useMemo(() => marks.filter(m => m.studentId === user?.id), [marks, user?.id]);
    const studentAttendance = useMemo(() => attendance.filter(a => a.studentId === user?.id), [attendance, user?.id]);
    const myFee = useMemo(() => fees.find(f => f.studentId === user?.id), [fees, user?.id]);

    // Filter activities for this student: Global, Personal, or Class-based
    const myActivities = useMemo(() =>
        activities.filter(a =>
            (!a.studentId && !a.targetClass) || // Global
            (a.studentId === user?.id) || // Personal
            (a.targetClass && user.studentClass && a.targetClass === user.studentClass) // Class Target
        ),
        [activities, user?.id, user?.studentClass]
    );

    const gpa = useMemo(() => calculateGPA(user?.id, marks), [user?.id, marks]);

    const avgAttendance = useMemo(() => studentAttendance.length > 0
        ? ((studentAttendance.reduce((acc, curr) => acc + (curr.present / curr.total), 0) / studentAttendance.length) * 100).toFixed(0)
        : 0, [studentAttendance]);

    const radarData = useMemo(() => ({
        labels: studentMarks.map(m => m.subject),
        datasets: [{
            label: 'Scores',
            data: studentMarks.map(m => (m.score / (m.total || 100)) * 100),
            backgroundColor: 'rgba(26, 115, 232, 0.2)',
            borderColor: '#1A73E8',
            pointBackgroundColor: '#1A73E8',
            pointBorderColor: '#fff',
        }]
    }), [studentMarks]);

    return (
        <SidebarLayout role="student" title="Academic Overview">
            <Box sx={{ mt: 2 }}>
                <Grid container spacing={4}>
                    {/* Top Row: Quick Stats */}
                    <Grid item xs={12} sm={6} md={3}>
                        <StatsCard
                            title="Current GPA"
                            value={gpa}
                            icon={<School />}
                            color="linear-gradient(195deg, #66BB6A, #43A047)"
                            footer={`${studentMarks.length} subjects recorded`}
                        />
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <StatsCard
                            title="Attendance"
                            value={`${avgAttendance}%`}
                            icon={<EventAvailable />}
                            color="linear-gradient(195deg, #49a3f1, #1A73E8)"
                            footer="Average presence"
                        />
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <StatsCard
                            title="Fee Status"
                            value={myFee ? (myFee.status === 'Paid' ? 'Paid' : `$${myFee.totalAmount - myFee.paidAmount} Due`) : 'N/A'}
                            icon={<PaymentIcon />}
                            color={myFee?.status === 'Overdue' ? "linear-gradient(195deg, #EF5350, #E53935)" : "linear-gradient(195deg, #EC407A, #D81B60)"}
                            footer={myFee ? `Total: $${myFee.totalAmount}` : 'No records'}
                        />
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <StatsCard
                            title="New Activities"
                            value={myActivities.length}
                            icon={<Notifications />}
                            color="linear-gradient(195deg, #ffa726, #fb8c00)"
                            footer="Updates & Reminders"
                        />
                    </Grid>

                    {/* Middle Row: Performance & Announcements */}
                    <Grid item xs={12} md={8}>
                        <Card sx={{ borderRadius: 3, boxShadow: 3, height: '100%' }}>
                            <Box sx={{ p: 3 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                    <TrendingUp sx={{ color: 'primary.main', mr: 1 }} />
                                    <Typography variant="h6" fontWeight="bold">Subject-wise Analysis</Typography>
                                </Box>
                                <Divider />
                                <Box sx={{ height: 400, display: 'flex', alignItems: 'center', justifyContent: 'center', mt: 2 }}>
                                    {studentMarks.length > 0 ? (
                                        <Radar
                                            data={radarData}
                                            options={{
                                                responsive: true,
                                                maintainAspectRatio: false,
                                                scales: { r: { min: 0, max: 100, ticks: { display: false } } }
                                            }}
                                        />
                                    ) : (
                                        <Typography color="text.secondary">No performance data available yet.</Typography>
                                    )}
                                </Box>
                            </Box>
                        </Card>
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <Card sx={{ borderRadius: 3, boxShadow: 3, height: '100%' }}>
                            <Box sx={{ p: 3 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                    <Timeline sx={{ color: 'primary.main', mr: 1 }} />
                                    <Typography variant="h6" fontWeight="bold">Recent Activity</Typography>
                                </Box>
                                <Divider />
                                <List sx={{ mt: 1 }}>
                                    {myActivities.slice(0, 5).map((activity) => (
                                        <ListItem key={activity.id} disableGutters sx={{ flexDirection: 'column', alignItems: 'flex-start', mb: 2 }}>
                                            <Typography variant="subtitle2" fontWeight="bold">{activity.title}</Typography>
                                            <Typography variant="caption" color="text.secondary">{activity.description}</Typography>
                                            <Typography variant="caption" color="text.disabled">{activity.date}</Typography>
                                        </ListItem>
                                    ))}
                                    {myActivities.length === 0 && <Typography variant="body2" color="text.secondary">No recent activities</Typography>}
                                </List>
                            </Box>
                        </Card>
                    </Grid>

                    {/* Bottom Row: Progress */}
                    <Grid item xs={12}>
                        <Card sx={{ borderRadius: 3, boxShadow: 3, p: 4 }}>
                            <Typography variant="h6" fontWeight="bold" gutterBottom>Learning Progress</Typography>
                            <Grid container spacing={4} sx={{ mt: 1 }}>
                                {studentMarks.map((m) => (
                                    <Grid item xs={12} sm={6} md={4} key={m.id}>
                                        <Box>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                                <Typography variant="body2" fontWeight="bold">{m.subject}</Typography>
                                                <Typography variant="body2">{m.score}%</Typography>
                                            </Box>
                                            <LinearProgress
                                                variant="determinate"
                                                value={(m.score / (m.total || 100)) * 100}
                                                sx={{ height: 8, borderRadius: 5, bgcolor: '#eee' }}
                                            />
                                        </Box>
                                    </Grid>
                                ))}
                                {studentMarks.length === 0 && (
                                    <Grid item xs={12}><Typography variant="body2" color="text.secondary">Start recording marks to see progress.</Typography></Grid>
                                )}
                            </Grid>
                        </Card>
                    </Grid>
                </Grid>
            </Box>
        </SidebarLayout>
    );
}
