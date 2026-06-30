import { useState } from "react";
import { motion } from "motion/react";
import { Search, Info, HelpCircle, AlertCircle, CheckCircle } from "lucide-react";
import { DatasetSummary } from "../types";

interface DatasetPreviewProps {
  summary: DatasetSummary;
}

export default function DatasetPreview({ summary }: DatasetPreviewProps) {
  const [activeTab, setActiveTab] = useState<'table' | 'dictionary'>('table');
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;

  // Filter preview rows based on search
  const filteredRows = summary.previewRows.filter(row => {
    if (!searchQuery) return true;
    const lowerQuery = searchQuery.toLowerCase();
    return Object.values(row).some(val => 
      String(val).toLowerCase().includes(lowerQuery)
    );
  });

  // Paginated Rows
  const totalPages = Math.ceil(filteredRows.length / rowsPerPage);
  const paginatedRows = filteredRows.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const getTypeColor = (type: string) => {
    switch (type) {
      case "number": return "bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/25";
      case "string": return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25";
      case "boolean": return "bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/25";
      case "date": return "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/25";
      default: return "bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 border border-zinc-500/25";
    }
  };

  return (
    <div className="bg-[#121212] border border-[#222] rounded-2xl shadow-md overflow-hidden" id="dataset-preview-panel">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between p-5 border-b border-[#222] gap-4">
        <div className="flex items-center space-x-2">
          <button
            onClick={() => { setActiveTab('table'); setSearchQuery(""); setCurrentPage(1); }}
            className={`px-4 py-2 text-xs sm:text-sm font-bold border rounded-xl transition-all ${
              activeTab === 'table'
                ? "bg-indigo-600/10 text-indigo-400 border-indigo-500/30 shadow-xs"
                : "text-zinc-400 border-transparent hover:text-zinc-100 hover:bg-white/5"
            }`}
            id="tab-preview-table"
          >
            Data Preview Grid
          </button>
          <button
            onClick={() => { setActiveTab('dictionary'); setSearchQuery(""); }}
            className={`px-4 py-2 text-xs sm:text-sm font-bold border rounded-xl transition-all ${
              activeTab === 'dictionary'
                ? "bg-indigo-600/10 text-indigo-400 border-indigo-500/30 shadow-xs"
                : "text-zinc-400 border-transparent hover:text-zinc-100 hover:bg-white/5"
            }`}
            id="tab-data-dictionary"
          >
            Schema Dictionary
          </button>
        </div>

        {activeTab === 'table' && (
          <div className="relative w-full sm:w-64">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-zinc-500">
              <Search className="h-4 w-4" />
            </span>
            <input
              type="text"
              placeholder="Search records..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              className="w-full pl-9 pr-4 py-2.5 text-xs bg-[#0a0a0a] border border-[#222] rounded-xl focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-hidden text-white placeholder-zinc-500 transition-all font-mono"
              id="search-preview-input"
            />
          </div>
        )}
      </div>

      {/* Main Content Pane */}
      <div className="p-0">
        {activeTab === 'table' ? (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs sm:text-sm" id="preview-grid-table">
              <thead>
                <tr className="bg-[#0a0a0a] border-b border-[#222] text-[10px] sm:text-xs font-bold text-zinc-400 uppercase tracking-widest font-mono">
                  <th className="py-3.5 px-4 w-12 text-center select-none border-r border-[#222]/30">#</th>
                  {summary.headers.map(header => (
                    <th key={header} className="py-3.5 px-4 font-bold text-zinc-350 tracking-wide">
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1c1c1c]">
                {paginatedRows.length > 0 ? (
                  paginatedRows.map((row, index) => (
                    <tr 
                      key={index} 
                      className="hover:bg-white/5 transition-colors"
                    >
                      <td className="py-3.5 px-4 text-center font-mono text-[11px] text-zinc-500 select-none border-r border-[#222]/30 bg-[#0a0a0a]/30">
                        {(currentPage - 1) * rowsPerPage + index + 1}
                      </td>
                      {summary.headers.map(header => {
                        const cellValue = row[header];
                        const isMissing = cellValue === null || cellValue === undefined || String(cellValue).trim() === "";
                        return (
                          <td 
                            key={header} 
                            className={`py-3 px-4 truncate max-w-xs font-normal ${
                              isMissing 
                                ? "text-rose-450 italic bg-rose-500/5 font-mono text-xs" 
                                : "text-zinc-300"
                            }`}
                          >
                            {isMissing ? "null" : String(cellValue)}
                          </td>
                        );
                      })}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={summary.headers.length + 1} className="py-12 text-center text-zinc-500">
                      <div className="flex flex-col items-center justify-center space-y-2">
                        <AlertCircle className="h-8 w-8 text-zinc-600" />
                        <span className="font-bold text-zinc-300">No records match search queries</span>
                        <span className="text-xs text-zinc-550">Try searching for other attributes or values</span>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between p-4 border-t border-[#222] bg-[#0a0a0a]/50">
                <p className="text-xs text-zinc-500 font-mono">
                  Showing <span className="font-bold text-zinc-300">{(currentPage - 1) * rowsPerPage + 1}</span> to{" "}
                  <span className="font-bold text-zinc-300">{Math.min(filteredRows.length, currentPage * rowsPerPage)}</span> of{" "}
                  <span className="font-bold text-zinc-300">{filteredRows.length}</span> preview rows (showing first 100 max)
                </p>
                <div className="flex items-center space-x-2">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    className="px-3 py-1.5 text-xs font-bold border border-[#222] rounded-xl hover:bg-white/5 disabled:opacity-30 disabled:hover:bg-transparent text-zinc-300 transition-colors cursor-pointer"
                  >
                    Previous
                  </button>
                  <span className="text-xs font-bold text-zinc-400 font-mono">
                    {currentPage} / {totalPages}
                  </span>
                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    className="px-3 py-1.5 text-xs font-bold border border-[#222] rounded-xl hover:bg-white/5 disabled:opacity-30 disabled:hover:bg-transparent text-zinc-300 transition-colors cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="p-6">
            <div className="flex items-center space-x-2.5 text-xs text-zinc-400 mb-6 bg-[#0a0a0a] p-3.5 rounded-xl border border-[#222] font-mono leading-relaxed">
              <Info className="h-4 w-4 text-indigo-400 shrink-0" />
              <span>
                Data types are automatically inferred based on cell content scanning. Sample values depict actual random non-null instances loaded.
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {summary.columns.map((col) => {
                const missingPercentage = summary.rowCount > 0 
                  ? ((col.missingCount / summary.rowCount) * 100).toFixed(1)
                  : "0";
                
                const completeness = 100 - parseFloat(missingPercentage);

                return (
                  <div 
                    key={col.name}
                    className="p-5 border border-[#222] rounded-2xl bg-[#0a0a0a]/40 space-y-3.5 hover:border-[#333] transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <span className="font-bold text-sm text-white select-all font-mono tracking-tight">
                          {col.name}
                        </span>
                        <div className="flex items-center gap-1.5 pt-0.5">
                          <span className={`px-2 py-0.5 text-[9px] font-bold uppercase rounded-md tracking-widest ${getTypeColor(col.type)}`}>
                            {col.type}
                          </span>
                          <span className="text-[10px] font-mono text-zinc-500 font-semibold uppercase tracking-wider">
                            Uniqueness: {Math.round((col.uniqueCount / summary.rowCount) * 100)}%
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Completion bar */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-zinc-500">Completeness:</span>
                        <span className={completeness > 95 ? "text-indigo-400 font-bold" : "text-amber-400 font-bold"}>
                          {completeness}% ({col.missingCount === 0 ? "100% complete" : `${col.missingCount} null`})
                        </span>
                      </div>
                      <div className="w-full bg-[#121212] border border-[#222]/30 rounded-full h-1.5 overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${
                            completeness > 95 ? "bg-indigo-500" : completeness > 70 ? "bg-amber-500" : "bg-rose-500"
                          }`}
                          style={{ width: `${completeness}%` }}
                        />
                      </div>
                    </div>

                    {/* Sample values chips */}
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest font-mono block">
                        Sample Instances
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {col.sampleValues.length > 0 ? (
                          col.sampleValues.map((sample, sIdx) => (
                            <span 
                              key={sIdx} 
                              className="px-2 py-0.5 text-xs bg-[#121212] rounded-lg text-zinc-350 truncate max-w-[120px] font-mono border border-[#222] font-normal"
                            >
                              {String(sample)}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-zinc-500 italic font-mono">No valid values found</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
