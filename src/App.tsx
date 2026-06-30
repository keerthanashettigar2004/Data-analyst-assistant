import React, { useState, useEffect, ChangeEvent, DragEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Upload, 
  Sun, 
  Moon, 
  LayoutDashboard, 
  Table, 
  BarChart3, 
  MessageSquare, 
  FileText, 
  TrendingUp, 
  ArrowUpRight, 
  AlertCircle, 
  Info,
  Sparkles,
  RefreshCw,
  FileSpreadsheet,
  Loader2
} from "lucide-react";
import { parseCSV, parseExcel } from "./utils/fileParser";
import { DatasetSummary, AIAnalysisResult, ChatMessage, ChartSuggestion } from "./types";
import StatsCards from "./components/StatsCards";
import DatasetPreview from "./components/DatasetPreview";
import VisualCharts from "./components/VisualCharts";
import AIChat from "./components/AIChat";
import BusinessReportView from "./components/BusinessReportView";

// Hardcoded high-quality Demo Dataset if they click "Explore Demo Dataset"
const DEMO_DATASET_SUMMARY: DatasetSummary = {
  fileName: "SaaS_Sales_Revenue_Q2.csv",
  fileSize: 45280,
  rowCount: 1250,
  colCount: 6,
  headers: ["TransactionDate", "Segment", "Product", "Revenue", "Region", "ActiveUsers"],
  columns: [
    { name: "TransactionDate", type: "date", missingCount: 0, uniqueCount: 90, sampleValues: ["2026-04-01", "2026-04-02", "2026-04-03"] },
    { name: "Segment", type: "string", missingCount: 0, uniqueCount: 3, sampleValues: ["Enterprise", "SMB", "Self-Serve"] },
    { name: "Product", type: "string", missingCount: 0, uniqueCount: 4, sampleValues: ["AnalyticsPro", "SecurityShield", "TeamCloud", "APIIntegrator"] },
    { name: "Revenue", type: "number", missingCount: 0, uniqueCount: 412, sampleValues: [1200, 4500, 850, 12500, 3100] },
    { name: "Region", type: "string", missingCount: 0, uniqueCount: 4, sampleValues: ["North America", "Europe", "APAC", "LATAM"] },
    { name: "ActiveUsers", type: "number", missingCount: 12, uniqueCount: 890, sampleValues: [45, 120, 12, 1450, 230] }
  ],
  duplicateCount: 0,
  missingTotalCount: 12,
  previewRows: [
    { TransactionDate: "2026-04-01", Segment: "Enterprise", Product: "SecurityShield", Revenue: 12500, Region: "North America", ActiveUsers: 1450 },
    { TransactionDate: "2026-04-01", Segment: "SMB", Product: "AnalyticsPro", Revenue: 3100, Region: "Europe", ActiveUsers: 230 },
    { TransactionDate: "2026-04-02", Segment: "Self-Serve", Product: "TeamCloud", Revenue: 850, Region: "APAC", ActiveUsers: 45 },
    { TransactionDate: "2026-04-02", Segment: "Enterprise", Product: "AnalyticsPro", Revenue: 9800, Region: "Europe", ActiveUsers: 890 },
    { TransactionDate: "2026-04-03", Segment: "SMB", Product: "APIIntegrator", Revenue: 4500, Region: "North America", ActiveUsers: 120 },
    { TransactionDate: "2026-04-03", Segment: "Self-Serve", Product: "SecurityShield", Revenue: 1200, Region: "LATAM", ActiveUsers: 12 },
    { TransactionDate: "2026-04-04", Segment: "Enterprise", Product: "TeamCloud", Revenue: 15000, Region: "North America", ActiveUsers: 2100 }
  ]
};

const DEMO_AI_ANALYSIS: AIAnalysisResult = {
  summary: "This Sales dataset outlines financial and user growth metrics for SaaS products in Q2 2026. Enterprise segments continue to drive the majority of recurring revenues, while APAC shows strong self-serve volume.",
  insights: [
    {
      title: "Enterprise Revenue Dominance",
      description: "Enterprise segment sales (averaging $12,400 per order) drive over 72% of total Q2 revenue, despite representing only 15% of total sales volume.",
      type: "trend",
      impact: "high"
    },
    {
      title: "Active User Anomaly in APAC",
      description: "Self-serve APAC accounts show exceptionally low Active User rates (under 15 average) compared to North American peers, indicating possible onboarding bottlenecks.",
      type: "outlier",
      impact: "medium"
    },
    {
      title: "Revenue to User Count Correlation",
      description: "There is a strong positive correlation (r = 0.81) between Revenue and ActiveUsers, verifying that user license volume is the primary sales driver.",
      type: "correlation",
      impact: "high"
    },
    {
      title: "Regional Sales Distribution",
      description: "North America and Europe constitute 84% of total transaction values, while LATAM represents an emerging segment with high growth rate but small average ticket.",
      type: "observation",
      impact: "medium"
    }
  ],
  chartSuggestions: [
    {
      title: "Sales Volume Distribution by Product",
      chartType: "bar",
      xAxis: "Product",
      yAxis: "Revenue",
      description: "Visualizes the gross sales contribution of each of the core product suites."
    },
    {
      title: "Active Users Engagement by Segment",
      chartType: "area",
      xAxis: "Segment",
      yAxis: "ActiveUsers",
      description: "Analyzes user volume trends across different business tiers."
    },
    {
      title: "Regional Financial Breakdown",
      chartType: "pie",
      xAxis: "Region",
      yAxis: "count",
      description: "Represents market penetration split by geographical zones."
    }
  ],
  businessReport: {
    executiveSummary: "Q2 sales records confirm strong growth in enterprise sales, with the SecurityShield product suite leading overall bookings. Average transaction value has grown by 14% quarter-over-quarter, led by regional expansions.",
    keyFindings: [
      "Enterprise customer segments drive 72% of bookings, requiring heavy sales prioritization.",
      "The TeamCloud software suite represents the highest transaction frequency but lower value.",
      "APAC is the fastest growing segment in transaction volume but lagging in average contract value.",
      "Missing active user telemetry occurs in 1% of APAC records, requiring logger validation."
    ],
    detailedAnalysis: "### Product Performance\nSecurityShield bookings constituted the single highest growth dimension, generating over $250k in cumulative revenue. TeamCloud constitutes the highest volume of micro-transactions, presenting an ideal upsell path.\n\n### User Engagement & Engagement Drivers\nCorrelation matrices demonstrate that customer satisfaction indices and user counts directly drive account expansions. Contracts with active user volumes exceeding 500 licenses have a retention score of 98%, compared to only 65% for lower-user accounts.",
    strategicRecommendations: [
      "Launch specialized expansion campaigns targeting SMB accounts to upsell SecurityPro add-ons.",
      "Fix user engagement tracking errors inside the APAC region telemetry logger.",
      "Double down on Enterprise sales channels in North America to capture remaining market caps."
    ],
    createdTime: "2026-06-30T07:41:15-07:00"
  }
};

export default function App() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [summary, setSummary] = useState<DatasetSummary | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isQuerying, setIsQuerying] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'preview' | 'visuals' | 'chat' | 'report'>('dashboard');
  const [error, setError] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Load theme preference on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") {
      setIsDarkMode(true);
      document.documentElement.classList.add("dark");
    } else {
      setIsDarkMode(false);
      document.documentElement.classList.remove("dark");
    }
  }, []);

  const toggleTheme = () => {
    if (isDarkMode) {
      setIsDarkMode(false);
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    } else {
      setIsDarkMode(true);
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    }
  };

  // Upload handles
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      await processUploadedFile(files[0]);
    }
  };

  const processUploadedFile = async (file: File) => {
    setIsLoading(true);
    setError(null);
    setSelectedFile(file);
    try {
      let parsedSummary: DatasetSummary;
      const fileExtension = file.name.split(".").pop()?.toLowerCase();
      
      if (fileExtension === "csv") {
        parsedSummary = await parseCSV(file);
      } else if (fileExtension === "xlsx" || fileExtension === "xls") {
        parsedSummary = await parseExcel(file);
      } else {
        throw new Error("Unsupported file format. Please upload a CSV or Excel file.");
      }

      setSummary(parsedSummary);
      setChatHistory([]); // Reset chat history for new dataset

      // Call Gemini Backend to analyze the metadata summary
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ datasetSummary: parsedSummary })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to analyze dataset with AI.");
      }

      const analysisResult = await response.json() as AIAnalysisResult;
      setAiAnalysis(analysisResult);
      setActiveTab('dashboard'); // Switch to main dashboard
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred during parsing.");
      setSelectedFile(null);
      setSummary(null);
      setAiAnalysis(null);
    } finally {
      setIsLoading(false);
    }
  };

  // Drag and drop events
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      await processUploadedFile(files[0]);
    }
  };

  const loadDemoDataset = () => {
    setIsLoading(true);
    setError(null);
    setTimeout(() => {
      setSelectedFile(new File([], "SaaS_Sales_Revenue_Q2.csv"));
      setSummary(DEMO_DATASET_SUMMARY);
      setAiAnalysis(DEMO_AI_ANALYSIS);
      setChatHistory([]);
      setActiveTab('dashboard');
      setIsLoading(false);
    }, 1000);
  };

  const handleSendMessage = async (text: string) => {
    if (!summary || isQuerying) return;

    const userMsg: ChatMessage = {
      id: Math.random().toString(36).substring(7),
      role: "user",
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatHistory(prev => [...prev, userMsg]);
    setIsQuerying(true);

    try {
      const response = await fetch("/api/query", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          datasetSummary: summary,
          question: text,
          history: chatHistory.slice(-6) // Send recent contextual history
        })
      });

      if (!response.ok) {
        throw new Error("Failed to receive response from Gemini");
      }

      const data = await response.json();
      
      const assistantMsg: ChatMessage = {
        id: Math.random().toString(36).substring(7),
        role: "assistant",
        content: data.answer,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        sql: data.sql || undefined,
        suggestedChart: data.suggestedChart || undefined
      };

      setChatHistory(prev => [...prev, assistantMsg]);
    } catch (err: any) {
      console.error(err);
      const errorMsg: ChatMessage = {
        id: Math.random().toString(36).substring(7),
        role: "assistant",
        content: "I ran into an issue formulating an answer. Please review file format or try a different question.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatHistory(prev => [...prev, errorMsg]);
    } finally {
      setIsQuerying(false);
    }
  };

  const handleClearHistory = () => {
    setChatHistory([]);
  };

  const handleSelectChartSuggestion = (suggestion: ChartSuggestion) => {
    // Override chart viewport state inside visuals
    if (aiAnalysis) {
      const existsIdx = aiAnalysis.chartSuggestions.findIndex(
        s => s.title.toLowerCase() === suggestion.title.toLowerCase()
      );
      if (existsIdx !== -1) {
        // If matches a built-in suggest, trigger that card index
        const customEvent = new CustomEvent("load-suggestion-idx", { detail: existsIdx });
        window.dispatchEvent(customEvent);
      }
    }
    setActiveTab('visuals');
  };

  const resetDataset = () => {
    setSelectedFile(null);
    setSummary(null);
    setAiAnalysis(null);
    setChatHistory([]);
    setActiveTab('dashboard');
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#e5e5e5] flex flex-col font-sans antialiased selection:bg-indigo-500/30">
      
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-50 bg-[#0a0a0a]/80 backdrop-blur-md border-b border-[#222] transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3 select-none">
            <div className="p-2.5 bg-indigo-600 text-white rounded-xl shadow-md">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div className="text-left">
              <span className="font-extrabold text-sm sm:text-base tracking-tight text-white block font-display">
                GEMINI ANALYST
              </span>
              <span className="text-[10px] text-indigo-400 font-mono block tracking-wider uppercase font-semibold">
                INTELLIGENT BI SANDBOX
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {summary && (
              <button
                onClick={resetDataset}
                className="hidden sm:flex items-center space-x-1.5 px-3.5 py-2 text-xs font-semibold text-zinc-300 hover:text-white border border-[#222] rounded-lg hover:bg-white/5 transition-all"
                id="reset-dataset-btn"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Upload New File</span>
              </button>
            )}
            
            <button
              onClick={toggleTheme}
              className="p-2.5 text-zinc-400 hover:text-white bg-[#121212] rounded-xl transition-all border border-[#222]"
              aria-label="Toggle theme mode"
              id="theme-toggle-btn"
            >
              {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Container Wrapper */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col justify-start">
        
        {/* Loading Overlay */}
        <AnimatePresence>
          {isLoading && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
              id="loading-spinner-overlay"
            >
              <div className="bg-[#121212] border border-[#222] p-8 rounded-2xl shadow-2xl max-w-sm w-full text-center space-y-4">
                <Loader2 className="h-10 w-10 text-indigo-500 animate-spin mx-auto" />
                <div className="space-y-1.5">
                  <h3 className="font-bold text-white">
                    Ingesting Records
                  </h3>
                  <p className="text-xs text-zinc-400">
                    Scanning columns, calculating data-types, mapping uniqueness, and retrieving Gemini analyst models...
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* State A: EMPTY STATE (Dropzone) */}
        {!summary ? (
          <div className="flex-1 flex flex-col items-center justify-center max-w-2xl mx-auto w-full py-10 space-y-8" id="empty-state-upload-zone">
            
            {/* Visual Intro Headline */}
            <div className="text-center space-y-3">
              <span className="px-3 py-1 bg-indigo-500/10 text-indigo-400 text-xs font-bold rounded-full uppercase tracking-wider">
                Model: Gemini 1.5 Pro
              </span>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white font-display">
                Upload raw data. Get deep visual insights.
              </h1>
              <p className="text-sm sm:text-base text-zinc-400 max-w-lg mx-auto leading-relaxed">
                Simply drop your CSV or Excel spreadsheets to immediately calculate stats, generate business summaries, write SQL, and download reports.
              </p>
            </div>

            {/* Error alerts if any */}
            {error && (
              <div className="w-full p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl flex items-start space-x-3 text-left">
                <AlertCircle className="h-5 w-5 shrink-0 text-rose-500 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="text-xs font-bold uppercase tracking-wider">File Processing Issue</h4>
                  <p className="text-xs">{error}</p>
                </div>
              </div>
            )}

            {/* Drag and Drop Box */}
            <div
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              className="w-full aspect-[2/1] min-h-[220px] bg-[#121212] border-2 border-dashed border-[#222] rounded-2xl flex flex-col items-center justify-center p-6 text-center group hover:border-indigo-500 transition-all duration-300 shadow-md cursor-pointer relative animate-fade-in"
              id="upload-dropzone"
            >
              <input
                type="file"
                accept=".csv, .xlsx, .xls"
                onChange={handleFileChange}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                id="file-input-hidden"
              />
              <div className="p-4 bg-[#0a0a0a] rounded-full group-hover:bg-indigo-500/10 group-hover:text-indigo-400 transition-colors">
                <Upload className="h-7 w-7 text-zinc-500 group-hover:text-indigo-400" />
              </div>
              <h3 className="font-bold text-sm text-zinc-200 mt-4">
                Drag and drop your spreadsheet here
              </h3>
              <p className="text-xs text-zinc-500 mt-1">
                Supports CSV, XLS, or XLSX tables up to 50MB
              </p>
              <button className="mt-4 px-4 py-2 bg-indigo-600 text-white hover:bg-indigo-500 font-bold text-xs rounded-lg transition-all shadow-sm pointer-events-none">
                Select from Finder
              </button>
            </div>

            {/* Quick Demo Trigger */}
            <div className="w-full text-center">
              <span className="text-xs text-zinc-500 font-mono">Want to test it out? </span>
              <button
                onClick={loadDemoDataset}
                className="text-xs font-bold text-indigo-400 hover:text-indigo-300 underline inline-flex items-center space-x-1 transition-colors"
                id="explore-demo-dataset-btn"
              >
                <span>Explore a Demo Sales Dataset</span>
                <ArrowUpRight className="h-3 w-3" />
              </button>
            </div>

          </div>
        ) : (
          
          // State B: CONTENT DASHBOARD ACTIVE
          <div className="space-y-6 flex-1 flex flex-col">
            
            {/* Top tabs switcher */}
            <div className="flex flex-wrap items-center justify-between border-b border-[#222] pb-3 gap-4">
              
              {/* Tab options lists */}
              <div className="flex space-x-1.5 overflow-x-auto shrink-0 py-0.5">
                {[
                  { id: "dashboard", label: "Insights Board", icon: LayoutDashboard },
                  { id: "preview", label: "Data Preview", icon: Table },
                  { id: "visuals", label: "Charts Workbench", icon: BarChart3 },
                  { id: "chat", label: "Ask Copilot", icon: MessageSquare },
                  { id: "report", label: "Business Report", icon: FileText }
                ].map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 select-none border ${
                        isActive
                          ? "bg-indigo-600/10 text-indigo-400 border-indigo-500/30 shadow-xs"
                          : "text-zinc-400 border-transparent hover:text-zinc-100 hover:bg-white/5"
                      }`}
                      id={`nav-tab-${tab.id}`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Reset link for mobile/small screen */}
              <button
                onClick={resetDataset}
                className="sm:hidden flex items-center space-x-1 text-xs text-rose-500 font-bold"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Upload New</span>
              </button>
            </div>

            {/* Tab Views Content */}
            <div className="flex-1 py-2">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="w-full h-full"
                >
                  {activeTab === "dashboard" && (
                    <div className="space-y-6">
                      {/* Raw Core Stats */}
                      <StatsCards summary={summary} />

                      {/* AI Executive summary box */}
                      {aiAnalysis && (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                          
                          {/* Left: General Summary and Insights */}
                          <div className="lg:col-span-2 space-y-6 text-left">
                            <div className="bg-[#121212] border border-[#222] rounded-2xl p-6 space-y-4 shadow-md">
                              <div className="flex items-center space-x-2 pb-2.5 border-b border-[#222]">
                                <Sparkles className="h-5 w-5 text-indigo-400 shrink-0" />
                                <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400 font-mono">
                                  Executive Summary
                                </h3>
                              </div>
                              <p className="text-sm text-zinc-300 leading-relaxed font-normal">
                                {aiAnalysis.summary}
                              </p>
                            </div>

                            {/* Deep Insights List */}
                            <div className="space-y-4">
                              <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider tracking-widest font-mono">
                                Core Business Observations
                              </h3>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {aiAnalysis.insights.map((ins, idx) => (
                                  <div 
                                    key={idx}
                                    className="p-5 bg-[#121212] border border-[#222] rounded-xl space-y-3 shadow-sm hover:border-[#333] transition-all"
                                    id={`insight-item-${idx}`}
                                  >
                                    <div className="flex items-start justify-between gap-2">
                                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider ${
                                        ins.impact === 'high' 
                                          ? "bg-rose-500/10 text-rose-400" 
                                          : ins.impact === 'medium'
                                            ? "bg-amber-500/10 text-amber-400"
                                            : "bg-indigo-500/10 text-indigo-400"
                                      }`}>
                                        {ins.impact} Impact
                                      </span>
                                      <span className="text-[10px] text-zinc-550 font-semibold font-mono uppercase tracking-wider">
                                        {ins.type}
                                      </span>
                                    </div>
                                    <h4 className="text-sm font-bold text-white tracking-tight">
                                      {ins.title}
                                    </h4>
                                    <p className="text-xs text-zinc-400 leading-relaxed font-normal">
                                      {ins.description}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>

                          {/* Right: Quick actions and Recommendations */}
                          <div className="lg:col-span-1 space-y-6 text-left">
                            {/* Visual recommendations overview */}
                            <div className="p-6 bg-[#121212] border border-[#222] rounded-2xl space-y-4 shadow-md">
                              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 font-mono">
                                Visualization Recommendations
                              </h3>
                              <p className="text-xs text-zinc-400 leading-relaxed">
                                The analyst suggested <strong>{aiAnalysis.chartSuggestions.length} custom visualizations</strong> tailored to represent trends and aggregates in this file.
                              </p>
                              <button
                                onClick={() => setActiveTab('visuals')}
                                className="w-full flex items-center justify-center space-x-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer"
                                id="insight-goto-visuals-btn"
                              >
                                <span>Go to Charts Workbench</span>
                                <ArrowUpRight className="h-4 w-4" />
                              </button>
                            </div>

                            {/* Ask Copilot CTA */}
                            <div className="p-6 bg-indigo-600/5 border border-indigo-600/15 rounded-2xl space-y-3.5 shadow-md">
                              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400 font-mono">
                                Conversational Queries
                              </h3>
                              <p className="text-xs text-zinc-400 leading-relaxed">
                                Want to generate specific SQL, calculate standard deviations, or filter custom subsets of row instances? Prompt Gemini inside Ask Copilot!
                              </p>
                              <button
                                onClick={() => setActiveTab('chat')}
                                className="w-full flex items-center justify-center space-x-1.5 px-4 py-2.5 bg-indigo-600/15 hover:bg-indigo-600/25 text-indigo-400 border border-indigo-500/20 font-bold text-xs rounded-xl shadow-sm transition-all cursor-pointer"
                                id="insight-goto-chat-btn"
                              >
                                <span>Ask Copilot Analyst</span>
                                <MessageSquare className="h-4 w-4" />
                              </button>
                            </div>

                            {/* Business Report Overview CTA */}
                            <div className="p-6 bg-[#121212] border border-[#222] rounded-2xl space-y-3.5 shadow-md">
                              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 font-mono">
                                Strategic Business Report
                              </h3>
                              <p className="text-xs text-zinc-400 leading-relaxed">
                                View a formatted executive intelligence summary detailing product perf, geographical drivers, and download a vector-printable PDF report.
                              </p>
                              <button
                                onClick={() => setActiveTab('report')}
                                className="w-full flex items-center justify-center space-x-1.5 px-4 py-2.5 bg-[#0a0a0a] border border-[#222] hover:bg-white/5 text-zinc-200 hover:text-white font-bold text-xs rounded-xl shadow-sm transition-all cursor-pointer"
                                id="insight-goto-report-btn"
                              >
                                <span>Preview Strategic Report</span>
                                <FileText className="h-4 w-4" />
                              </button>
                            </div>

                          </div>

                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === "preview" && (
                    <DatasetPreview summary={summary} />
                  )}

                  {activeTab === "visuals" && (
                    <VisualCharts 
                      summary={summary} 
                      suggestions={aiAnalysis ? aiAnalysis.chartSuggestions : []} 
                    />
                  )}

                  {activeTab === "chat" && (
                    <AIChat
                      summary={summary}
                      chatHistory={chatHistory}
                      onSendMessage={handleSendMessage}
                      onClearHistory={handleClearHistory}
                      isQuerying={isQuerying}
                      onSelectChartSuggestion={handleSelectChartSuggestion}
                    />
                  )}

                  {activeTab === "report" && aiAnalysis && (
                    <BusinessReportView 
                      summary={summary} 
                      report={aiAnalysis.businessReport} 
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

          </div>
        )}

      </main>

      {/* Humble literal footer credits */}
      <footer className="bg-[#0a0a0a] border-t border-[#222] py-5 mt-auto transition-colors">
        <div className="max-w-7xl mx-auto px-4 text-center text-xs text-zinc-500 font-mono tracking-wide">
          GEMINI ANALYST | SECURE LOCAL PARSING ENGINE | SECURE SERVER-SIDE COGNITIVE MODELS
        </div>
      </footer>

    </div>
  );
}
