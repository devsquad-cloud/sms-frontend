/**
 * Utility functions for exporting data to CSV and PDF formats
 */

/**
 * Convert array of objects to CSV string
 * @param {Array} data - Array of objects to convert
 * @param {Array} columns - Column definitions with header and accessor
 * @returns {string} CSV formatted string
 */
export const convertToCSV = (data, columns) => {
    if (!data || data.length === 0) return '';

    // Create header row
    const headers = columns.map(col => col.header).join(',');

    // Create data rows
    const rows = data.map(row => {
        return columns.map(col => {
            const value = col.accessor(row);
            // Escape quotes and wrap in quotes if contains comma
            const stringValue = String(value || '');
            return stringValue.includes(',') ? `"${stringValue.replace(/"/g, '""')}"` : stringValue;
        }).join(',');
    });

    return [headers, ...rows].join('\n');
};

/**
 * Download CSV file
 * @param {string} csvContent - CSV formatted string
 * @param {string} filename - Name of the file to download
 */
export const downloadCSV = (csvContent, filename = 'export.csv') => {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

/**
 * Generate and download PDF (using browser print)
 * @param {string} title - Title of the document
 * @param {HTMLElement} element - Element to print
 */
export const downloadPDF = (title, element) => {
    const printWindow = window.open('', '_blank');

    const styles = `
        <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            h1 { color: #1976d2; margin-bottom: 20px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
            th { background-color: #f5f5f5; font-weight: bold; }
            tr:nth-child(even) { background-color: #f9f9f9; }
            @media print {
                button { display: none; }
            }
        </style>
    `;

    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
            <head>
                <title>${title}</title>
                ${styles}
            </head>
            <body>
                <h1>${title}</h1>
                ${element.innerHTML}
                <script>
                    window.onload = function() {
                        window.print();
                        window.onafterprint = function() {
                            window.close();
                        };
                    };
                </script>
            </body>
        </html>
    `);

    printWindow.document.close();
};

/**
 * Export table data with multiple format options
 * @param {Array} data - Data to export
 * @param {Array} columns - Column definitions
 * @param {string} filename - Base filename
 * @param {string} format - 'csv' or 'pdf'
 * @param {HTMLElement} tableElement - Table element for PDF export
 */
export const exportData = (data, columns, filename, format = 'csv', tableElement = null) => {
    const timestamp = new Date().toISOString().split('T')[0];
    const fullFilename = `${filename}_${timestamp}`;

    if (format === 'csv') {
        const csvContent = convertToCSV(data, columns);
        downloadCSV(csvContent, `${fullFilename}.csv`);
    } else if (format === 'pdf' && tableElement) {
        downloadPDF(filename, tableElement);
    }
};
