import { motion } from "motion/react";
import { Table, Columns, AlertTriangle, Copy, FileText, CheckCircle2 } from "lucide-react";
import { DatasetSummary } from "../types";

interface StatsCardsProps {
  summary: DatasetSummary;
}

export default function StatsCards({ summary }: StatsCardsProps) {
  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const totalCells = summary.rowCount * summary.colCount;
  const healthScore = totalCells > 0
    ? Math.round(100 - (summary.missingTotalCount / totalCells) * 100)
    : 100;

  const cardVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.1, duration: 0.4, ease: "easeOut" }
    })
  };

  const stats = [
    {
      title: "Total Records (Rows)",
      value: summary.rowCount.toLocaleString(),
      desc: `Total row entries across all dimensions`,
      icon: Table,
      color: "text-indigo-400 bg-indigo-500/10"
    },
    {
      title: "Attributes (Columns)",
      value: summary.colCount.toLocaleString(),
      desc: `${summary.columns.filter(c => c.type === 'number').length} numeric, ${summary.columns.filter(c => c.type === 'string').length} text dimensions`,
      icon: Columns,
      color: "text-emerald-400 bg-emerald-500/10"
    },
    {
      title: "Missing Data Cells",
      value: summary.missingTotalCount.toLocaleString(),
      desc: totalCells > 0 
        ? `${((summary.missingTotalCount / totalCells) * 100).toFixed(2)}% of total data is null`
        : "0% missing",
      icon: AlertTriangle,
      color: summary.missingTotalCount > 0 ? "text-amber-400 bg-amber-500/10" : "text-green-400 bg-green-500/10"
    },
    {
      title: "Duplicate Rows",
      value: summary.duplicateCount.toLocaleString(),
      desc: summary.rowCount > 0
        ? `${((summary.duplicateCount / summary.rowCount) * 100).toFixed(1)}% redundancy rate`
        : "0% duplicates",
      icon: Copy,
      color: summary.duplicateCount > 0 ? "text-rose-400 bg-rose-500/10" : "text-green-400 bg-green-500/10"
    }
  ];

  return (
    <div className="space-y-6" id="stats-dashboard-panel">
      {/* File Overview Bar */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col md:flex-row md:items-center justify-between p-5 bg-[#121212] border border-[#222] rounded-2xl shadow-md gap-4"
      >
        <div className="flex items-center space-x-3.5">
          <div className="p-2.5 bg-indigo-500/10 text-indigo-400 rounded-xl">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white font-display" id="filename-heading">
              {summary.fileName}
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              File size: {formatBytes(summary.fileSize)} | Secure client parser ingestion
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="text-right">
            <div className="flex items-center justify-end space-x-1.5">
              <CheckCircle2 className="h-4 w-4 text-indigo-400" />
              <span className="text-sm font-bold text-zinc-300 font-mono tracking-tight uppercase">
                Data Health Score
              </span>
            </div>
            <p className="text-[10px] text-zinc-500 font-mono mt-0.5">
              Weighted by row completeness
            </p>
          </div>
          <div className="relative flex items-center justify-center bg-[#0a0a0a] border border-[#222] rounded-xl px-3 py-1.5 min-w-[70px]">
            <div className="text-xl font-bold text-indigo-400 font-mono">
              {healthScore}/100
            </div>
          </div>
        </div>
      </motion.div>

      {/* Grid of 4 Core metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, idx) => (
          <motion.div
            key={stat.title}
            custom={idx}
            initial="hidden"
            animate="visible"
            variants={cardVariants}
            className="flex flex-col justify-between p-5 bg-[#121212] border border-[#222] rounded-2xl shadow-sm hover:border-[#333] hover:shadow-md transition-all duration-300"
            id={`stat-card-${idx}`}
          >
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 font-mono">
                  {stat.title}
                </p>
                <h4 className="text-2xl font-bold text-white font-mono tracking-tight">
                  {stat.value}
                </h4>
              </div>
              <div className={`p-2 rounded-xl ${stat.color}`}>
                <stat.icon className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-[#222]">
              <p className="text-xs text-zinc-400 font-normal leading-relaxed">
                {stat.desc}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
