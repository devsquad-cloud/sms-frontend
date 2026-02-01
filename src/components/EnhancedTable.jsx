import { useState, useRef } from 'react';
import {
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper,
    TablePagination, TextField, IconButton, Toolbar, Typography, Box, Tooltip,
    TableSortLabel, InputAdornment, Checkbox, alpha
} from '@mui/material';
import {
    Search as SearchIcon,
    FileDownload as DownloadIcon,
    PictureAsPdf as PdfIcon,
    Delete as DeleteIcon
} from '@mui/icons-material';
import { processTableData } from '../utils/tableUtils';
import { exportData } from '../utils/exportUtils';

export default function EnhancedTable({
    data = [],
    columns = [],
    title = '',
    renderRow,
    exportFilename = 'export',
    searchFields = [],
    defaultRowsPerPage = 10,
    enableSearch = true,
    enableExport = true,
    enablePagination = true,
    enableSelection = false,
    onBulkDelete,
    emptyMessage = 'No data available'
}) {
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(defaultRowsPerPage);
    const [searchQuery, setSearchQuery] = useState('');
    const [sortField, setSortField] = useState(null);
    const [sortDirection, setSortDirection] = useState('asc');
    const [selected, setSelected] = useState([]);

    const tableRef = useRef(null);

    const processedResult = processTableData(data, {
        searchQuery,
        searchFields: searchFields.length > 0 ? searchFields : columns.filter(c => c.searchable !== false).map(c => c.id),
        sortField,
        sortDirection,
        page,
        rowsPerPage: enablePagination ? rowsPerPage : data.length
    });

    const { data: displayData, totalItems } = processedResult;

    const handleChangePage = (event, newPage) => setPage(newPage);
    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const handleSort = (columnId) => {
        const isAsc = sortField === columnId && sortDirection === 'asc';
        setSortDirection(isAsc ? 'desc' : 'asc');
        setSortField(columnId);
    };

    const handleSearch = (event) => {
        setSearchQuery(event.target.value);
        setPage(0);
    };

    const handleSelectAll = (event) => {
        if (event.target.checked) {
            setSelected(displayData.map(n => n.id));
            return;
        }
        setSelected([]);
    };

    const handleSelect = (id) => {
        const selectedIndex = selected.indexOf(id);
        let newSelected = [];

        if (selectedIndex === -1) {
            newSelected = newSelected.concat(selected, id);
        } else if (selectedIndex === 0) {
            newSelected = newSelected.concat(selected.slice(1));
        } else if (selectedIndex === selected.length - 1) {
            newSelected = newSelected.concat(selected.slice(0, -1));
        } else if (selectedIndex > 0) {
            newSelected = newSelected.concat(selected.slice(0, selectedIndex), selected.slice(selectedIndex + 1));
        }
        setSelected(newSelected);
    };

    const handleBulkDelete = () => {
        if (onBulkDelete && selected.length > 0) {
            if (window.confirm(`Are you sure you want to delete ${selected.length} items?`)) {
                onBulkDelete(selected);
                setSelected([]);
            }
        }
    };

    const handleExportCSV = () => {
        const exportColumns = columns.map(col => ({
            header: col.label,
            accessor: (row) => col.accessor ? col.accessor(row) : row[col.id]
        }));
        exportData(data, exportColumns, exportFilename, 'csv');
    };

    const handleExportPDF = () => {
        if (tableRef.current) exportData(data, [], exportFilename, 'pdf', tableRef.current);
    };

    const numSelected = selected.length;

    return (
        <Paper sx={{ width: '100%', mb: 2, borderRadius: 2, overflow: 'hidden' }}>
            <Toolbar
                sx={{
                    pl: { sm: 2 },
                    pr: { xs: 1, sm: 1 },
                    ...(numSelected > 0 && {
                        bgcolor: (theme) => alpha(theme.palette.primary.main, theme.palette.action.activatedOpacity),
                    }),
                    flexWrap: 'wrap',
                    gap: 2,
                    py: 1
                }}
            >
                {numSelected > 0 ? (
                    <Typography sx={{ flex: '1 1 100%' }} color="inherit" variant="subtitle1" component="div">
                        {numSelected} selected
                    </Typography>
                ) : (
                    title && (
                        <Typography sx={{ flex: '1 1 100%', minWidth: '200px', fontWeight: 600 }} variant="h6" component="div">
                            {title}
                        </Typography>
                    )
                )}

                {numSelected > 0 ? (
                    <Tooltip title="Delete">
                        <IconButton onClick={handleBulkDelete}>
                            <DeleteIcon color="error" />
                        </IconButton>
                    </Tooltip>
                ) : (
                    <>
                        {enableSearch && (
                            <TextField
                                size="small"
                                placeholder="Search..."
                                value={searchQuery}
                                onChange={handleSearch}
                                sx={{ minWidth: '250px', flex: '1 1 auto' }}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SearchIcon fontSize="small" />
                                        </InputAdornment>
                                    ),
                                }}
                            />
                        )}
                        {enableExport && (
                            <Box sx={{ display: 'flex', gap: 1 }}>
                                <Tooltip title="Export to CSV">
                                    <IconButton onClick={handleExportCSV} size="small"><DownloadIcon /></IconButton>
                                </Tooltip>
                                <Tooltip title="Export to PDF">
                                    <IconButton onClick={handleExportPDF} size="small"><PdfIcon /></IconButton>
                                </Tooltip>
                            </Box>
                        )}
                    </>
                )}
            </Toolbar>

            <TableContainer sx={{ maxHeight: 600 }}>
                <Table stickyHeader aria-label={title || 'table'} ref={tableRef}>
                    <TableHead>
                        <TableRow>
                            {enableSelection && (
                                <TableCell padding="checkbox">
                                    <Checkbox
                                        indeterminate={numSelected > 0 && numSelected < displayData.length}
                                        checked={displayData.length > 0 && numSelected === displayData.length}
                                        onChange={handleSelectAll}
                                    />
                                </TableCell>
                            )}
                            {columns.map((column) => (
                                <TableCell
                                    key={column.id}
                                    align={column.align || 'left'}
                                    sx={{ fontWeight: 'bold' }}
                                >
                                    {column.sortable !== false ? (
                                        <TableSortLabel
                                            active={sortField === column.id}
                                            direction={sortField === column.id ? sortDirection : 'asc'}
                                            onClick={() => handleSort(column.id)}
                                        >
                                            {column.label}
                                        </TableSortLabel>
                                    ) : (
                                        column.label
                                    )}
                                </TableCell>
                            ))}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {displayData.length > 0 ? (
                            displayData.map((row, index) => renderRow(row, index, selected.includes(row.id), () => handleSelect(row.id)))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={columns.length + (enableSelection ? 1 : 0)} align="center">
                                    {searchQuery ? `No results found for "${searchQuery}"` : emptyMessage}
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            {enablePagination && data.length > 0 && (
                <TablePagination
                    rowsPerPageOptions={[5, 10, 25, 50]}
                    component="div"
                    count={totalItems}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                />
            )}
        </Paper>
    );
}
