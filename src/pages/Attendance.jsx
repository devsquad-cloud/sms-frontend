import { useMemo } from "react";
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, Title } from 'chart.js';
import { Pie, Line } from 'react-chartjs-2';
import SidebarLayout from "../components/SidebarLayout";
import EnhancedTable from "../components/EnhancedTable";
import { Grid, Card, CardContent, Typography, TableRow, TableCell, Box, CircularProgress } from "@mui/material";
import { useAuth } from "../hooks/useAuth";
import { useData } from "../hooks/useData";

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, Title);

export default function Attendance() {
    const { user } = useAuth();
    const { attendance, loading } = useData();

    // Filter and enrich attendance data for the current student
    const studentAttendance = useMemo(() => {
        if (!user) return [];
        return attendance
            .filter(record => record.studentId === user.id)
            .map(row => ({
                ...row,
                percentage: ((row.present / row.total) * 100).toFixed(1)
            }));
    }, [attendance, user]);

    // Calculate totals for Chart
    const stats = useMemo(() => {
        const totalPresent = studentAttendance.reduce((acc, curr) => acc + curr.present, 0);
        const totalAbsent = studentAttendance.reduce((acc, curr) => acc + curr.absent, 0);
        return { totalPresent, totalAbsent };
    }, [studentAttendance]);

    const chartData = {
        labels: ['Present', 'Absent'],
        datasets: [
            {
                data: [stats.totalPresent, stats.totalAbsent],
                backgroundColor: ['#4caf50', '#f44336'],
                hoverBackgroundColor: ['#66bb6a', '#ef5350'],
                borderWidth: 1,
            },
        ],
    };

    const lineChartData = {
        labels: studentAttendance.map(d => d.month),
        datasets: [
            {
                label: 'Present Days',
                data: studentAttendance.map(d => d.present),
                borderColor: '#1976d2',
                backgroundColor: 'rgba(25, 118, 210, 0.1)',
                tension: 0.4,
                fill: true,
                pointBackgroundColor: '#1976d2',
            }
        ]
    };

    const columns = [
        { id: 'month', label: 'Month', sortable: true, searchable: true },
        { id: 'present', label: 'Present', align: 'right', sortable: true },
        { id: 'absent', label: 'Absent', align: 'right', sortable: true },
        { id: 'total', label: 'Total Days', align: 'right', sortable: true },
        { id: 'percentage', label: 'Percentage', align: 'right', sortable: true }
    ];

    const renderRow = (row, index) => (
        <TableRow key={row.id || index} hover>
            <TableCell>{row.month}</TableCell>
            <TableCell align="right" sx={{ color: 'success.main', fontWeight: 'bold' }}>
                {row.present}
            </TableCell>
            <TableCell align="right" sx={{ color: 'error.main', fontWeight: 'bold' }}>
                {row.absent}
            </TableCell>
            <TableCell align="right">{row.total}</TableCell>
            <TableCell align="right">{row.percentage}%</TableCell>
        </TableRow>
    );

    if (loading) return <Box display="flex" justifyContent="center" mt={5}><CircularProgress /></Box>;

    return (
        <SidebarLayout role="student" title="My Attendance">
            <Grid container spacing={3}>
                <Grid item xs={12} md={4}>
                    <Card sx={{ height: '100%', boxShadow: 2, borderRadius: 2 }}>
                        <CardContent>
                            <Typography variant="h6" fontWeight="bold" gutterBottom>
                                Overview
                            </Typography>
                            <Box sx={{ position: 'relative', height: '220px', display: 'flex', justifyContent: 'center', mt: 2 }}>
                                {studentAttendance.length > 0 ? (
                                    <Pie data={chartData} options={{ maintainAspectRatio: false }} />
                                ) : (
                                    <Box display="flex" alignItems="center" justifyContent="center" height="100%">
                                        <Typography variant="body2" color="text.secondary">
                                            No data available
                                        </Typography>
                                    </Box>
                                )}
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} md={8}>
                    <Card sx={{ height: '100%', boxShadow: 2, borderRadius: 2 }}>
                        <CardContent>
                            <Typography variant="h6" fontWeight="bold" gutterBottom>
                                Attendance Trends
                            </Typography>
                            <Box sx={{ height: '220px', mt: 2 }}>
                                {studentAttendance.length > 0 ? (
                                    <Line data={lineChartData} options={{ maintainAspectRatio: false }} />
                                ) : (
                                    <Box display="flex" alignItems="center" justifyContent="center" height="100%">
                                        <Typography variant="body2" color="text.secondary">
                                            No data available
                                        </Typography>
                                    </Box>
                                )}
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12}>
                    <EnhancedTable
                        data={studentAttendance}
                        columns={columns}
                        title="Monthly Records"
                        renderRow={renderRow}
                        exportFilename={`${user?.name || 'my'}_attendance`}
                        searchFields={['month']}
                        defaultRowsPerPage={10}
                        emptyMessage="No attendance records found yet."
                    />
                </Grid>
            </Grid>
        </SidebarLayout>
    );
}
