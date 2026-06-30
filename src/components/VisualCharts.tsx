import { useState, useMemo } from "react";
import { motion } from "motion/react";
import { BarChart2, TrendingUp, Sparkles, Sliders, ChevronRight, HelpCircle } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  ScatterChart,
  Scatter,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts";
import { DatasetSummary, ChartSuggestion } from "../types";

interface VisualChartsProps {
  summary: DatasetSummary;
  suggestions: ChartSuggestion[];
}

const PALETTE = ["#6366f1", "#10b981", "#8b5cf6", "#f59e0b", "#ec4899", "#06b6d4", "#ef4444", "#a855f7"];

export default function VisualCharts({ summary, suggestions }: VisualChartsProps) {
  // Workbench states
  const [selectedX, setSelectedX] = useState<string>(summary.headers[0] || "");
  const [selectedY, setSelectedY] = useState<string>("count"); // "count" or column name
  const [chartType, setChartType] = useState<'bar' | 'line' | 'scatter' | 'pie' | 'area'>('bar');
  const [activeSuggestionIdx, setActiveSuggestionIdx] = useState<number | null>(
    suggestions && suggestions.length > 0 ? 0 : null
  );

  // If there's an active suggestion, override the workbench states
  const activeSuggestion = useMemo(() => {
    if (activeSuggestionIdx !== null && suggestions[activeSuggestionIdx]) {
      const sug = suggestions[activeSuggestionIdx];
      return sug;
    }
    return null;
  }, [activeSuggestionIdx, suggestions]);

  // Sync workbench state with selected suggestion
  const currentX = activeSuggestion ? activeSuggestion.xAxis : selectedX;
  const currentY = activeSuggestion ? activeSuggestion.yAxis : selectedY;
  const currentType = activeSuggestion ? activeSuggestion.chartType : chartType;
  const currentTitle = activeSuggestion ? activeSuggestion.title : `Distribution of ${currentY === 'count' ? 'Records' : currentY} by ${currentX}`;

  // Process data for the charts based on current selection
  const chartData = useMemo(() => {
    if (!currentX || !summary.previewRows || summary.previewRows.length === 0) return [];

    const rows = summary.previewRows;

    // Mode A: Frequency Count (Grouping by X-axis)
    if (currentY === "count") {
      const frequencyMap: Record<string, number> = {};
      rows.forEach(row => {
        const xVal = String(row[currentX] !== undefined && row[currentX] !== null ? row[currentX] : "N/A").trim();
        // Limit x-axis label length for cleanliness
        const displayLabel = xVal.length > 25 ? xVal.substring(0, 25) + "..." : xVal;
        frequencyMap[displayLabel] = (frequencyMap[displayLabel] || 0) + 1;
      });

      // Convert map to array and sort by frequency or label
      return Object.entries(frequencyMap)
        .map(([label, count]) => ({ name: label, value: count }))
        // Limit to top 15 values to prevent chart visual clutter
        .sort((a, b) => b.value - a.value)
        .slice(0, 15);
    } 
    
    // Mode B: Value Mapping (Numeric Y-axis values against X-axis keys)
    else {
      // Create a list of { name, value } pairs
      const mapped = rows.map((row, idx) => {
        const xVal = String(row[currentX] !== undefined && row[currentX] !== null ? row[currentX] : `Row ${idx + 1}`).trim();
        const displayLabel = xVal.length > 25 ? xVal.substring(0, 25) + "..." : xVal;

        // Parse Y-value safely as float
        const rawY = row[currentY];
        const sanitizedY = typeof rawY === "string" ? rawY.replace(/[$,]/g, "") : rawY;
        const numY = isNaN(Number(sanitizedY)) ? 0 : Number(sanitizedY);

        return {
          name: displayLabel,
          value: numY,
          rawX: xVal // Keep original for sorting if needed
        };
      });

      // Filter out invalid records, slice to top 25 records to keep it readable
      return mapped.slice(0, 25);
    }
  }, [currentX, currentY, summary.previewRows]);

  const numericColumns = useMemo(() => {
    return summary.columns.filter(c => c.type === 'number').map(c => c.name);
  }, [summary.columns]);

  const handleSuggestionClick = (idx: number) => {
    setActiveSuggestionIdx(idx);
  };

  const handleCustomChangeX = (val: string) => {
    setActiveSuggestionIdx(null); // break suggestion link
    setSelectedX(val);
  };

  const handleCustomChangeY = (val: string) => {
    setActiveSuggestionIdx(null);
    setSelectedY(val);
  };

  const handleCustomChangeType = (type: 'bar' | 'line' | 'scatter' | 'pie' | 'area') => {
    setActiveSuggestionIdx(null);
    setChartType(type);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="visualizations-tab-panel">
      {/* Recommended Suggestions Panel (Left side / Col 1) */}
      <div className="space-y-4 lg:col-span-1 text-left">
        <div className="flex items-center space-x-2 pb-1">
          <Sparkles className="h-5 w-5 text-indigo-400" />
          <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-widest font-mono">
            AI Suggested Charts
          </h3>
        </div>

        <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
          {suggestions && suggestions.length > 0 ? (
            suggestions.map((sug, idx) => (
              <div
                key={idx}
                onClick={() => handleSuggestionClick(idx)}
                className={`p-4 rounded-xl border text-left cursor-pointer transition-all duration-300 ${
                  activeSuggestionIdx === idx
                    ? "bg-indigo-600/10 border-indigo-500/40 text-white shadow-md"
                    : "bg-[#121212] border-[#222] text-zinc-300 hover:border-[#333] hover:shadow-xs"
                }`}
                id={`suggestion-card-${idx}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider font-mono ${
                    activeSuggestionIdx === idx 
                      ? "bg-indigo-500/20 text-indigo-350 border border-indigo-500/30" 
                      : "bg-[#0a0a0a] text-zinc-400 border border-[#222]"
                  }`}>
                    {sug.chartType}
                  </span>
                </div>
                <h4 className="text-sm font-bold mt-2 leading-snug text-white">
                  {sug.title}
                </h4>
                <p className={`text-xs mt-1 font-normal leading-relaxed ${
                  activeSuggestionIdx === idx ? "text-zinc-300" : "text-zinc-400"
                }`}>
                  {sug.description}
                </p>
                <div className="flex items-center space-x-1.5 mt-3 text-[10px] font-mono opacity-80 text-zinc-500">
                  <span>X: {sug.xAxis}</span>
                  <ChevronRight className="h-3 w-3 shrink-0" />
                  <span>Y: {sug.yAxis}</span>
                </div>
              </div>
            ))
          ) : (
            <div className="p-4 border border-[#222] rounded-xl bg-[#121212] text-center text-xs text-zinc-500 font-mono">
              No recommendations generated yet. Try analyzing the dataset.
            </div>
          )}
        </div>

        {/* Custom Controller Workbench */}
        <div className="p-5 bg-[#121212] border border-[#222] rounded-2xl space-y-4 shadow-md">
          <div className="flex items-center space-x-2 border-b border-[#222] pb-3">
            <Sliders className="h-4 w-4 text-indigo-400" />
            <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-widest font-mono">
              Visual Workbench
            </h4>
          </div>

          {/* Dimension selectors */}
          <div className="space-y-4 text-left">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-mono block">Chart Type</label>
              <select
                value={currentType}
                onChange={(e) => handleCustomChangeType(e.target.value as any)}
                className="w-full text-xs bg-[#0a0a0a] border border-[#222] rounded-xl p-2.5 text-white focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                id="workbench-chart-type-select"
              >
                <option value="bar">Bar Chart</option>
                <option value="line">Line Chart</option>
                <option value="area">Area Chart</option>
                <option value="scatter">Scatter Plot</option>
                <option value="pie">Pie Chart</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-mono block">X-Axis Label (Grouping)</label>
              <select
                value={currentX}
                onChange={(e) => handleCustomChangeX(e.target.value)}
                className="w-full text-xs bg-[#0a0a0a] border border-[#222] rounded-xl p-2.5 text-white focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                id="workbench-x-axis-select"
              >
                {summary.headers.map(h => (
                  <option key={h} value={h}>{h}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-mono block">Y-Axis Metric (Value)</label>
              <select
                value={currentY}
                onChange={(e) => handleCustomChangeY(e.target.value)}
                className="w-full text-xs bg-[#0a0a0a] border border-[#222] rounded-xl p-2.5 text-white focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                id="workbench-y-axis-select"
              >
                <option value="count">Count (Record Frequency)</option>
                {numericColumns.map(h => (
                  <option key={h} value={h}>{h} (Value)</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Primary Chart Viewport (Right side / Cols 2 & 3) */}
      <div className="lg:col-span-2 space-y-4 text-left">
        <div className="p-6 bg-[#121212] border border-[#222] rounded-2xl flex flex-col justify-between shadow-md min-h-[520px]">
          {/* Chart Header */}
          <div className="border-b border-[#222] pb-4 mb-4">
            <h3 className="text-base sm:text-lg font-bold text-white tracking-tight font-display" id="chart-viewport-title">
              {currentTitle}
            </h3>
            {activeSuggestion && (
              <p className="text-xs text-indigo-400 mt-1 flex items-center gap-1.5 font-mono uppercase tracking-wider font-semibold">
                <Sparkles className="h-3 w-3" />
                Active AI Template Model Configured
              </p>
            )}
          </div>

          {/* Chart Graphic Render */}
          <div className="flex-1 w-full min-h-[360px] flex items-center justify-center">
            {chartData.length === 0 ? (
              <div className="text-center space-y-2">
                <BarChart2 className="h-10 w-10 text-zinc-700 mx-auto" />
                <p className="text-sm font-medium text-zinc-400">
                  No numerical or plottable data parsed
                </p>
                <p className="text-xs text-zinc-550">
                  Select a different Y-axis or clean up rows.
                </p>
              </div>
            ) : (
              <div className="w-full h-[360px]" id="rendered-recharts-container">
                <ResponsiveContainer width="100%" height="100%">
                  {currentType === "line" ? (
                    <LineChart data={chartData} margin={{ top: 10, right: 30, left: 10, bottom: 40 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#222" />
                      <XAxis 
                        dataKey="name" 
                        tick={{ fill: '#a1a1aa', fontSize: 10, fontFamily: 'monospace' }} 
                        tickLine={{ stroke: '#333' }}
                        angle={-30} 
                        textAnchor="end"
                      />
                      <YAxis tick={{ fill: '#a1a1aa', fontSize: 10, fontFamily: 'monospace' }} tickLine={{ stroke: '#333' }} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#121212', color: '#fff', borderRadius: '12px', border: '1px solid #333', fontSize: '12px', fontFamily: 'monospace' }} 
                        labelStyle={{ fontWeight: 'bold', color: '#818cf8' }}
                      />
                      <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace' }} />
                      <Line 
                        type="monotone" 
                        dataKey="value" 
                        name={currentY === 'count' ? 'Records' : currentY} 
                        stroke="#6366f1" 
                        strokeWidth={2.5} 
                        activeDot={{ r: 6 }} 
                      />
                    </LineChart>
                  ) : currentType === "area" ? (
                    <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 10, bottom: 40 }}>
                      <defs>
                        <linearGradient id="colorArea" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#222" />
                      <XAxis 
                        dataKey="name" 
                        tick={{ fill: '#a1a1aa', fontSize: 10, fontFamily: 'monospace' }} 
                        tickLine={{ stroke: '#333' }}
                        angle={-30} 
                        textAnchor="end"
                      />
                      <YAxis tick={{ fill: '#a1a1aa', fontSize: 10, fontFamily: 'monospace' }} tickLine={{ stroke: '#333' }} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#121212', color: '#fff', borderRadius: '12px', border: '1px solid #333', fontSize: '12px', fontFamily: 'monospace' }} 
                        labelStyle={{ fontWeight: 'bold', color: '#818cf8' }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="value" 
                        name={currentY === 'count' ? 'Records' : currentY} 
                        stroke="#6366f1" 
                        fillOpacity={1} 
                        fill="url(#colorArea)" 
                        strokeWidth={2}
                      />
                    </AreaChart>
                  ) : currentType === "pie" ? (
                    <PieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        labelLine={true}
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        outerRadius={95}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={PALETTE[index % PALETTE.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#121212', color: '#fff', borderRadius: '12px', border: '1px solid #333', fontSize: '12px', fontFamily: 'monospace' }} 
                      />
                    </PieChart>
                  ) : currentType === "scatter" ? (
                    <ScatterChart margin={{ top: 20, right: 20, bottom: 40, left: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                      <XAxis 
                        dataKey="name" 
                        name={currentX} 
                        tick={{ fill: '#a1a1aa', fontSize: 10, fontFamily: 'monospace' }} 
                        tickLine={{ stroke: '#333' }}
                        angle={-30} 
                        textAnchor="end"
                      />
                      <YAxis 
                        dataKey="value" 
                        name={currentY === 'count' ? 'Records' : currentY} 
                        tick={{ fill: '#a1a1aa', fontSize: 10, fontFamily: 'monospace' }} 
                        tickLine={{ stroke: '#333' }}
                      />
                      <Tooltip 
                        cursor={{ strokeDasharray: '3 3' }} 
                        contentStyle={{ backgroundColor: '#121212', color: '#fff', borderRadius: '12px', border: '1px solid #333', fontSize: '12px', fontFamily: 'monospace' }} 
                      />
                      <Scatter name={currentTitle} data={chartData} fill="#8b5cf6" />
                    </ScatterChart>
                  ) : (
                    // Default: Bar Chart
                    <BarChart data={chartData} margin={{ top: 10, right: 30, left: 10, bottom: 40 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#222" />
                      <XAxis 
                        dataKey="name" 
                        tick={{ fill: '#a1a1aa', fontSize: 10, fontFamily: 'monospace' }} 
                        tickLine={{ stroke: '#333' }}
                        angle={-30} 
                        textAnchor="end"
                      />
                      <YAxis tick={{ fill: '#a1a1aa', fontSize: 10, fontFamily: 'monospace' }} tickLine={{ stroke: '#333' }} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#121212', color: '#fff', borderRadius: '12px', border: '1px solid #333', fontSize: '12px', fontFamily: 'monospace' }} 
                        labelStyle={{ fontWeight: 'bold', color: '#818cf8' }}
                      />
                      <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace' }} />
                      <Bar 
                        dataKey="value" 
                        name={currentY === 'count' ? 'Records' : currentY} 
                        fill="#6366f1" 
                        radius={[4, 4, 0, 0]}
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={PALETTE[index % PALETTE.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  )}
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Footer Metadata */}
          <div className="pt-4 border-t border-[#222] text-left text-[10px] text-zinc-500 font-mono uppercase tracking-wider">
            Showing results calculated from preview data rows (top 100 entries). Grouping aggregates missing attributes dynamically as "null" entries.
          </div>
        </div>
      </div>
    </div>
  );
}
