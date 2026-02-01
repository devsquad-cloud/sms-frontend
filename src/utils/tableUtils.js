/**
 * Utility functions for table operations (sorting, filtering, pagination)
 */

/**
 * Sort array of objects by a specific field
 * @param {Array} data - Array to sort
 * @param {string} field - Field to sort by
 * @param {string} direction - 'asc' or 'desc'
 * @returns {Array} Sorted array
 */
export const sortData = (data, field, direction = 'asc') => {
    if (!data || !field) return data;

    return [...data].sort((a, b) => {
        let aVal = a[field];
        let bVal = b[field];

        // Handle nested fields (e.g., 'user.name')
        if (field.includes('.')) {
            const fields = field.split('.');
            aVal = fields.reduce((obj, key) => obj?.[key], a);
            bVal = fields.reduce((obj, key) => obj?.[key], b);
        }

        // Handle null/undefined
        if (aVal == null) return 1;
        if (bVal == null) return -1;

        // Convert to string for comparison if needed
        if (typeof aVal === 'string') {
            aVal = aVal.toLowerCase();
            bVal = bVal.toLowerCase();
        }

        if (aVal < bVal) return direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return direction === 'asc' ? 1 : -1;
        return 0;
    });
};

/**
 * Filter array based on search query
 * @param {Array} data - Array to filter
 * @param {string} searchQuery - Search query string
 * @param {Array} searchFields - Fields to search in
 * @returns {Array} Filtered array
 */
export const filterData = (data, searchQuery, searchFields = []) => {
    if (!searchQuery || !data) return data;

    const query = searchQuery.toLowerCase().trim();

    return data.filter(item => {
        // If no specific fields, search all string values
        if (searchFields.length === 0) {
            return Object.values(item).some(value =>
                String(value).toLowerCase().includes(query)
            );
        }

        // Search specific fields
        return searchFields.some(field => {
            let value = item[field];

            // Handle nested fields
            if (field.includes('.')) {
                const fields = field.split('.');
                value = fields.reduce((obj, key) => obj?.[key], item);
            }

            return String(value || '').toLowerCase().includes(query);
        });
    });
};

/**
 * Paginate array
 * @param {Array} data - Array to paginate
 * @param {number} page - Current page (0-indexed)
 * @param {number} rowsPerPage - Number of rows per page
 * @returns {Array} Paginated array
 */
export const paginateData = (data, page, rowsPerPage) => {
    if (!data || rowsPerPage <= 0) return data;

    const startIndex = page * rowsPerPage;
    const endIndex = startIndex + rowsPerPage;

    return data.slice(startIndex, endIndex);
};

/**
 * Get pagination info
 * @param {number} totalItems - Total number of items
 * @param {number} page - Current page (0-indexed)
 * @param {number} rowsPerPage - Number of rows per page
 * @returns {Object} Pagination info
 */
export const getPaginationInfo = (totalItems, page, rowsPerPage) => {
    const totalPages = Math.ceil(totalItems / rowsPerPage);
    const startIndex = page * rowsPerPage + 1;
    const endIndex = Math.min((page + 1) * rowsPerPage, totalItems);

    return {
        totalPages,
        startIndex,
        endIndex,
        hasNextPage: page < totalPages - 1,
        hasPrevPage: page > 0
    };
};

/**
 * Process table data with all operations
 * @param {Array} data - Original data
 * @param {Object} options - Processing options
 * @returns {Object} Processed data and metadata
 */
export const processTableData = (data, options = {}) => {
    const {
        searchQuery = '',
        searchFields = [],
        sortField = null,
        sortDirection = 'asc',
        page = 0,
        rowsPerPage = 10
    } = options;

    let processedData = [...data];

    // 1. Filter
    if (searchQuery) {
        processedData = filterData(processedData, searchQuery, searchFields);
    }

    // 2. Sort
    if (sortField) {
        processedData = sortData(processedData, sortField, sortDirection);
    }

    // 3. Get pagination info before slicing
    const paginationInfo = getPaginationInfo(processedData.length, page, rowsPerPage);

    // 4. Paginate
    const paginatedData = paginateData(processedData, page, rowsPerPage);

    return {
        data: paginatedData,
        totalItems: processedData.length,
        filteredItems: processedData.length,
        ...paginationInfo
    };
};
