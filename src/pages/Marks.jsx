import { useMemo } from "react";
import SidebarLayout from "../components/SidebarLayout";
import EnhancedTable from "../components/EnhancedTable";
import { TableRow, TableCell, Chip, Box, CircularProgress } from "@mui/material";
import { useAuth } from "../hooks/useAuth";
import { useData } from "../hooks/useData";

export default function Marks() {
    const { user } = useAuth();
    const { marks, loading } = useData();

    // Filter and enrich marks for the current student
    const enrichedData = useMemo(() => {
        if (!user) return [];
        return marks
            .filter(m => m.studentId === user.id)
            .map(row => ({
                ...row,
                studentClass: user.studentClass || 'N/A', // Add student class
                percentage: ((row.score / row.total) * 100).toFixed(1),
                isPass: ((row.score / row.total) * 100) >= 40
            }));
    }, [marks, user]);

    const columns = [
        { id: 'subject', label: 'Subject', sortable: true, searchable: true },
        { id: 'studentClass', label: 'Class', sortable: true }, // Add Class column
        { id: 'score', label: 'Score', align: 'right', sortable: true },
        { id: 'total', label: 'Total', align: 'right', sortable: true },
        { id: 'percentage', label: 'Percentage', align: 'right', sortable: true },
        { id: 'status', label: 'Status', align: 'center', sortable: true }
    ];

    const renderRow = (row, index) => (
        <TableRow key={row.id || index} hover>
            <TableCell>{row.subject}</TableCell>
            <TableCell>{row.studentClass}</TableCell>
            <TableCell align="right">{row.score}</TableCell>
            <TableCell align="right">{row.total}</TableCell>
            <TableCell align="right">{row.percentage}%</TableCell>
            <TableCell align="center">
                <Chip
                    label={row.isPass ? "PASS" : "FAIL"}
                    color={row.isPass ? "success" : "error"}
                    size="small"
                    variant="outlined"
                />
            </TableCell>
        </TableRow>
    );

    if (loading) return <Box display="flex" justifyContent="center" mt={5}><CircularProgress /></Box>;

    return (
        <SidebarLayout role="student" title="My Marks">
            <EnhancedTable
                data={enrichedData}
                columns={columns}
                title="Academic Performance"
                renderRow={renderRow}
                exportFilename={`${user?.name || 'my'}_marks`}
                searchFields={['subject']}
                defaultRowsPerPage={10}
                emptyMessage="No marks records found yet."
            />
        </SidebarLayout>
    );
}
