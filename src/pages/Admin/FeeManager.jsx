import React, { useState } from 'react';
import SidebarLayout from "../../components/SidebarLayout";
import EnhancedTable from "../../components/EnhancedTable";
import FormDialog from "../../components/FormDialog";
import FormField from "../../components/FormField";
import {
    Box, Chip, Button, IconButton, Typography, Alert, MenuItem,
    TableRow, TableCell
} from '@mui/material';
import {
    Receipt as ReceiptIcon,
    Payment as PaymentIcon,
    Notifications as RemindIcon
} from '@mui/icons-material';
import { useData } from "../../hooks/useData";
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export default function FeeManager() {
    const { fees, addFeePayment, addActivity, loading } = useData();
    const [msg, setMsg] = useState('');

    // Payment Dialog State
    const [open, setOpen] = useState(false);
    const [selectedFee, setSelectedFee] = useState(null);
    const [paymentData, setPaymentData] = useState({ amount: '', method: 'Cash' });

    const handlePaymentOpen = (row) => {
        setSelectedFee(row);
        setPaymentData({ amount: '', method: 'Cash' });
        setOpen(true);
    };

    const handlePaymentSubmit = async () => {
        try {
            await addFeePayment(selectedFee.id, paymentData);
            setMsg('success:Payment recorded successfully');
            setOpen(false);
        } catch (err) {
            setMsg(`error:${err.message}`);
        }
        setTimeout(() => setMsg(''), 5000);
    };

    const handleReceipt = (row) => {
        const doc = new jsPDF();

        // Header
        doc.setFontSize(22);
        doc.text("School Management System", 105, 20, { align: "center" });
        doc.setFontSize(16);
        doc.text("Fee Receipt", 105, 30, { align: "center" });

        // Student Details
        doc.setFontSize(12);
        doc.text(`Student Name: ${row.studentName}`, 20, 50);
        doc.text(`Class: ${row.studentClass}`, 20, 60);
        doc.text(`Date: ${new Date().toLocaleDateString()}`, 140, 50);
        doc.text(`Receipt ID: ${row.id}`, 140, 60);

        // Fee Details Table
        doc.autoTable({
            startY: 70,
            head: [['Description', 'Amount']],
            body: [
                ['Total Annual Fee', `$${row.totalAmount}`],
                ['Total Paid', `$${row.paidAmount}`],
                ['Balance Due', `$${row.totalAmount - row.paidAmount}`]
            ],
            theme: 'grid'
        });

        // Transaction History
        if (row.transactions && row.transactions.length > 0) {
            doc.text("Payment History:", 20, doc.lastAutoTable.finalY + 10);
            doc.autoTable({
                startY: doc.lastAutoTable.finalY + 15,
                head: [['Date', 'Method', 'Amount']],
                body: row.transactions.map(t => [t.date, t.method, `$${t.amount}`]),
                theme: 'striped'
            });
        }

        // Footer
        doc.text("Thank you for your payment!", 105, doc.lastAutoTable.finalY + 20, { align: "center" });

        doc.save(`${row.studentName}_Receipt.pdf`);
    };

    const handleRemind = async (row) => {
        try {
            await addActivity({
                title: 'Fee Reminder',
                description: `Dear ${row.studentName}, you have a pending fee balance of $${row.totalAmount - row.paidAmount}. Please pay at your earliest convenience.`,
                date: new Date().toISOString().split('T')[0],
                priority: 'high',
                studentId: row.studentId
            });
            setMsg(`success:Reminder sent to ${row.studentName}`);
        } catch (err) {
            setMsg('error:Failed to send reminder');
        }
        setTimeout(() => setMsg(''), 3000);
    };

    const columns = [
        { id: 'studentName', label: 'Student Name', sortable: true, searchable: true },
        { id: 'studentClass', label: 'Class', sortable: true, searchable: true },
        { id: 'totalAmount', label: 'Total Fee', align: 'right', sortable: true },
        { id: 'paidAmount', label: 'Paid', align: 'right', sortable: true },
        { id: 'status', label: 'Status', align: 'center', sortable: true },
        { id: 'dueDate', label: 'Due Date', sortable: true },
        { id: 'actions', label: 'Actions', align: 'center', sortable: false }
    ];

    const renderRow = (row, index, isSelected) => (
        <TableRow key={row.id || index} hover selected={isSelected}>
            <TableCell>{row.studentName}</TableCell>
            <TableCell>{row.studentClass}</TableCell>
            <TableCell align="right">${row.totalAmount}</TableCell>
            <TableCell align="right">${row.paidAmount}</TableCell>
            <TableCell align="center">
                <Chip
                    label={row.status}
                    color={row.status === 'Paid' ? 'success' : row.status === 'Overdue' ? 'error' : 'warning'}
                    size="small"
                />
            </TableCell>
            <TableCell>{row.dueDate}</TableCell>
            <TableCell align="center">
                <Box display="flex" justifyContent="center" gap={1}>
                    {row.status !== 'Paid' && (
                        <IconButton
                            size="small"
                            color="primary"
                            onClick={(e) => {
                                e.stopPropagation();
                                console.log('Pay clicked for:', row);
                                handlePaymentOpen(row);
                            }}
                            title="Pay"
                        >
                            <PaymentIcon fontSize="small" />
                        </IconButton>
                    )}
                    <IconButton
                        size="small"
                        color="secondary"
                        onClick={(e) => {
                            e.stopPropagation();
                            console.log('Receipt clicked for:', row);
                            handleReceipt(row);
                        }}
                        title="Receipt"
                    >
                        <ReceiptIcon fontSize="small" />
                    </IconButton>
                    {row.status !== 'Paid' && (
                        <IconButton
                            size="small"
                            color="warning"
                            onClick={(e) => {
                                e.stopPropagation();
                                console.log('Remind clicked for:', row);
                                handleRemind(row);
                            }}
                            title="Remind"
                        >
                            <RemindIcon fontSize="small" />
                        </IconButton>
                    )}
                </Box>
            </TableCell>
        </TableRow>
    );

    return (
        <SidebarLayout role="admin" title="Fee Management">
            {msg && <Alert severity={msg.startsWith('success') ? 'success' : 'error'} sx={{ mb: 2 }}>{msg.split(':')[1]}</Alert>}

            <EnhancedTable
                data={fees}
                columns={columns}
                title="Student Fee Records"
                renderRow={renderRow}
                exportFilename="fee_records"
                searchFields={['studentName', 'studentClass']}
            />

            <FormDialog
                open={open}
                onClose={() => setOpen(false)}
                title={`Record Payment for ${selectedFee?.studentName}`}
                onSubmit={handlePaymentSubmit}
                submitLabel="Record Payment"
                loading={loading}
            >
                <Typography variant="body2" sx={{ mb: 2 }}>
                    Total Due: ${selectedFee ? selectedFee.totalAmount - selectedFee.paidAmount : 0}
                </Typography>
                <FormField
                    label="Amount"
                    type="number"
                    value={paymentData.amount}
                    onChange={(v) => setPaymentData({ ...paymentData, amount: v })}
                    required
                    InputProps={{ inputProps: { min: 1, max: selectedFee ? selectedFee.totalAmount - selectedFee.paidAmount : 100000 } }}
                />
                <FormField
                    select
                    label="Payment Method"
                    value={paymentData.method}
                    onChange={(v) => setPaymentData({ ...paymentData, method: v })}
                >
                    <MenuItem value="Cash">Cash</MenuItem>
                    <MenuItem value="Online">Online</MenuItem>
                    <MenuItem value="Cheque">Cheque</MenuItem>
                </FormField>
            </FormDialog>
        </SidebarLayout>
    );
}
