// import React, { useState, useMemo } from 'react';

// const DataTable = ({ 
//   data = [], 
//   columns = [], 
//   searchable = true, 
//   sortable = true, 
//   pagination = true,
//   pageSize = 10,
//   actions = null,
//   onRowClick = null,
//   loading = false,
//   emptyMessage = "No data available"
// }) => {
//   const [searchTerm, setSearchTerm] = useState('');
//   const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
//   const [currentPage, setCurrentPage] = useState(1);

//   // Filter data based on search term
//   const filteredData = useMemo(() => {
//     if (!searchTerm) return data;
    
//     return data.filter(item =>
//       Object.values(item).some(value =>
//         String(value).toLowerCase().includes(searchTerm.toLowerCase())
//       )
//     );
//   }, [data, searchTerm]);

//   // Sort data
//   const sortedData = useMemo(() => {
//     if (!sortConfig.key) return filteredData;
    
//     return [...filteredData].sort((a, b) => {
//       const aValue = a[sortConfig.key];
//       const bValue = b[sortConfig.key];
      
//       if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
//       if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
//       return 0;
//     });
//   }, [filteredData, sortConfig]);

//   // Paginate data
//   const paginatedData = useMemo(() => {
//     if (!pagination) return sortedData;
    
//     const startIndex = (currentPage - 1) * pageSize;
//     return sortedData.slice(startIndex, startIndex + pageSize);
//   }, [sortedData, currentPage, pageSize, pagination]);

//   // Handle sorting
//   const handleSort = (key) => {
//     if (!sortable) return;
    
//     setSortConfig(prev => ({
//       key,
//       direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
//     }));
//   };

//   // Handle page change
//   const handlePageChange = (page) => {
//     setCurrentPage(page);
//   };

//   // Calculate total pages
//   const totalPages = Math.ceil(filteredData.length / pageSize);

//   if (loading) {
//     return (
//       <div className="card">
//         <div className="flex items-center justify-center py-12">
//           <div className="spinner mr-3"></div>
//           <span className="text-neutral-600">Loading data...</span>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="card">
//       {/* Table Header */}
//       <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
//         <div>
//           <h3 className="text-h4 text-neutral-900">Data Table</h3>
//           <p className="text-neutral-600 mt-1">
//             Showing {filteredData.length} of {data.length} entries
//           </p>
//         </div>
        
//         <div className="flex flex-col sm:flex-row gap-3">
//           {searchable && (
//             <div className="relative">
//               <input
//                 type="text"
//                 placeholder="Search..."
//                 value={searchTerm}
//                 onChange={(e) => setSearchTerm(e.target.value)}
//                 className="form-control pl-10 pr-4 w-full sm:w-64"
//               />
//               <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
//               </svg>
//             </div>
//           )}
          
//           {actions && (
//             <div className="flex gap-2">
//               {actions}
//             </div>
//           )}
//         </div>
//       </div>

//       {/* Table */}
//       <div className="overflow-x-auto">
//         <table className="w-full">
//           <thead>
//             <tr className="border-b border-neutral-200">
//               {columns.map((column) => (
//                 <th
//                   key={column.key}
//                   className={`px-4 py-3 text-left text-sm font-semibold text-neutral-700 ${
//                     sortable && column.sortable !== false ? 'cursor-pointer hover:text-neutral-900' : ''
//                   }`}
//                   onClick={() => sortable && column.sortable !== false && handleSort(column.key)}
//                 >
//                   <div className="flex items-center gap-2">
//                     <span>{column.label}</span>
//                     {sortable && column.sortable !== false && sortConfig.key === column.key && (
//                       <svg className={`w-4 h-4 transition-transform ${
//                         sortConfig.direction === 'desc' ? 'rotate-180' : ''
//                       }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
//                       </svg>
//                     )}
//                   </div>
//                 </th>
//               ))}
//             </tr>
//           </thead>
//           <tbody>
//             {paginatedData.length === 0 ? (
//               <tr>
//                 <td colSpan={columns.length} className="px-4 py-12 text-center">
//                   <div className="flex flex-col items-center">
//                     <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mb-4">
//                       <svg className="w-8 h-8 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
//                       </svg>
//                     </div>
//                     <p className="text-neutral-600 font-medium">{emptyMessage}</p>
//                     {searchTerm && (
//                       <p className="text-neutral-500 text-sm mt-1">
//                         No results found for "{searchTerm}"
//                       </p>
//                     )}
//                   </div>
//                 </td>
//               </tr>
//             ) : (
//               paginatedData.map((row, rowIndex) => (
//                 <tr
//                   key={rowIndex}
//                   className={`border-b border-neutral-100 transition-colors ${
//                     onRowClick ? 'cursor-pointer hover:bg-neutral-50' : ''
//                   }`}
//                   onClick={() => onRowClick && onRowClick(row)}
//                 >
//                   {columns.map((column) => (
//                     <td key={column.key} className="px-4 py-4">
//                       {column.render ? (
//                         column.render(row[column.key], row, rowIndex)
//                       ) : (
//                         <span className="text-neutral-900">{row[column.key]}</span>
//                       )}
//                     </td>
//                   ))}
//                 </tr>
//               ))
//             )}
//           </tbody>
//         </table>
//       </div>

//       {/* Pagination */}
//       {pagination && totalPages > 1 && (
//         <div className="flex items-center justify-between mt-6 pt-6 border-t border-neutral-200">
//           <div className="text-sm text-neutral-600">
//             Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, filteredData.length)} of {filteredData.length} results
//           </div>
          
//           <div className="flex items-center gap-2">
//             <button
//               onClick={() => handlePageChange(currentPage - 1)}
//               disabled={currentPage === 1}
//               className="btn btn-ghost btn-sm disabled:opacity-50 disabled:cursor-not-allowed"
//             >
//               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
//               </svg>
//               Previous
//             </button>
            
//             <div className="flex items-center gap-1">
//               {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
//                 <button
//                   key={page}
//                   onClick={() => handlePageChange(page)}
//                   className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
//                     page === currentPage
//                       ? 'bg-primary-500 text-white'
//                       : 'text-neutral-600 hover:bg-neutral-100'
//                   }`}
//                 >
//                   {page}
//                 </button>
//               ))}
//             </div>
            
//             <button
//               onClick={() => handlePageChange(currentPage + 1)}
//               disabled={currentPage === totalPages}
//               className="btn btn-ghost btn-sm disabled:opacity-50 disabled:cursor-not-allowed"
//             >
//               Next
//               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
//               </svg>
//             </button>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default DataTable;









import React, { useState, useMemo } from 'react';

const DataTable = ({ 
  data = [], 
  columns = [], 
  searchable = true, 
  sortable = true, 
  pagination = true,
  pageSize = 10,
  actions = null,
  onRowClick = null,
  loading = false,
  emptyMessage = "No data available",
  title = "Data Table",
  striped = true,
  hoverable = true
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [currentPage, setCurrentPage] = useState(1);

  const filteredData = useMemo(() => {
    if (!searchTerm) return data;
    
    return data.filter(item =>
      columns.some(col => {
        const value = item[col.key];
        return String(value).toLowerCase().includes(searchTerm.toLowerCase());
      })
    );
  }, [data, searchTerm, columns]);

  const sortedData = useMemo(() => {
    if (!sortConfig.key) return filteredData;
    
    return [...filteredData].sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];
      
      if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filteredData, sortConfig]);

  const paginatedData = useMemo(() => {
    if (!pagination) return sortedData;
    
    const startIndex = (currentPage - 1) * pageSize;
    return sortedData.slice(startIndex, startIndex + pageSize);
  }, [sortedData, currentPage, pageSize, pagination]);

  const handleSort = (key) => {
    if (!sortable) return;
    
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const totalPages = Math.ceil(filteredData.length / pageSize);

  if (loading) {
    return (
      <div className="eci-datatable-loading">
        <div className="eci-loading-spinner"></div>
        <div className="eci-loading-text">Loading data from ECI servers...</div>
      </div>
    );
  }

  return (
    <div className="eci-datatable">
      {/* Header */}
      <div className="eci-datatable-header">
        <div className="eci-datatable-title">
          <h3>{title}</h3>
          <span className="eci-datatable-subtitle">
            Showing {filteredData.length} of {data.length} records
          </span>
        </div>
        
        <div className="eci-datatable-controls">
          {searchable && (
            <div className="eci-datatable-search">
              <span className="eci-search-icon">🔍</span>
              <input
                type="text"
                placeholder="Search records..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="eci-search-input"
              />
            </div>
          )}
          
          {actions && (
            <div className="eci-datatable-actions">
              {actions}
            </div>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="eci-datatable-container">
        <table className="eci-datatable-table">
          <thead>
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={`eci-table-header ${sortable && column.sortable !== false ? 'eci-sortable' : ''} ${
                    sortConfig.key === column.key ? `eci-sorted-${sortConfig.direction}` : ''
                  }`}
                  onClick={() => sortable && column.sortable !== false && handleSort(column.key)}
                >
                  <div className="eci-header-content">
                    <span>{column.label}</span>
                    {sortable && column.sortable !== false && (
                      <span className="eci-sort-indicator">
                        {sortConfig.key === column.key ? (
                          sortConfig.direction === 'asc' ? '↑' : '↓'
                        ) : '↕'}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="eci-table-empty">
                  <div className="eci-empty-state">
                    <div className="eci-empty-icon">📋</div>
                    <div className="eci-empty-title">{emptyMessage}</div>
                    {searchTerm && (
                      <div className="eci-empty-hint">
                        No results found for "<strong>{searchTerm}</strong>"
                      </div>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              paginatedData.map((row, rowIndex) => (
                <tr
                  key={rowIndex}
                  className={`eci-table-row ${striped && rowIndex % 2 === 0 ? 'eci-striped' : ''} ${
                    hoverable ? 'eci-hoverable' : ''
                  }`}
                  onClick={() => onRowClick && onRowClick(row)}
                >
                  {columns.map((column) => (
                    <td key={column.key} className="eci-table-cell">
                      {column.render ? (
                        column.render(row[column.key], row, rowIndex)
                      ) : (
                        <span className="eci-cell-value">{row[column.key]}</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination && totalPages > 1 && (
        <div className="eci-datatable-pagination">
          <div className="eci-pagination-info">
            Page {currentPage} of {totalPages} • {filteredData.length} records
          </div>
          
          <div className="eci-pagination-controls">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="eci-pagination-btn eci-pagination-prev"
            >
              ← Previous
            </button>
            
            <div className="eci-pagination-numbers">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }
                
                return (
                  <button
                    key={pageNum}
                    onClick={() => handlePageChange(pageNum)}
                    className={`eci-pagination-btn eci-pagination-number ${
                      pageNum === currentPage ? 'eci-active' : ''
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>
            
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="eci-pagination-btn eci-pagination-next"
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataTable;