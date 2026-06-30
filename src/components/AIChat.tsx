import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Send, Sparkles, Terminal, Copy, Check, BarChart2, Loader2, Bot, User, Trash2 } from "lucide-react";
import { DatasetSummary, ChatMessage, ChartSuggestion } from "../types";

interface AIChatProps {
  summary: DatasetSummary;
  chatHistory: ChatMessage[];
  onSendMessage: (text: string) => Promise<void>;
  onClearHistory: () => void;
  isQuerying: boolean;
  onSelectChartSuggestion: (suggestion: ChartSuggestion) => void;
}

const CONVERSATION_SUGGESTIONS = [
  "What is the average distribution of unique values across attributes?",
  "Write a SQL query to count records grouped by the first column.",
  "Identify columns with missing data and suggest remediation steps.",
  "What are some interesting correlations or business conclusions?"
];

export default function AIChat({
  summary,
  chatHistory,
  onSendMessage,
  onClearHistory,
  isQuerying,
  onSelectChartSuggestion
}: AIChatProps) {
  const [inputText, setInputText] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to latest messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, isQuerying]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isQuerying) return;
    const msg = inputText;
    setInputText("");
    onSendMessage(msg);
  };

  const handleSuggestionClick = (suggestionText: string) => {
    if (isQuerying) return;
    onSendMessage(suggestionText);
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="bg-[#121212] border border-[#222] rounded-2xl shadow-md overflow-hidden flex flex-col h-[600px]" id="ai-analyst-chat-panel">
      {/* Panel Top bar */}
      <div className="flex items-center justify-between p-4 border-b border-[#222] bg-[#0a0a0a]/50">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl">
            <Bot className="h-5 w-5 animate-pulse" />
          </div>
          <div className="text-left">
            <h3 className="text-sm font-bold text-white font-display">
              AI Analyst Copilot
            </h3>
            <p className="text-[11px] text-zinc-550 font-mono">
              Query metrics, write clean SQL, or prompt chart insights
            </p>
          </div>
        </div>

        {chatHistory.length > 0 && (
          <button
            onClick={onClearHistory}
            className="p-2 text-zinc-500 hover:text-rose-400 hover:bg-white/5 rounded-xl transition-colors cursor-pointer"
            title="Clear conversation history"
            id="clear-chat-history-btn"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Messages Pane */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4 min-h-0 bg-[#0a0a0a]/10">
        {chatHistory.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-6">
            <div className="p-4 bg-indigo-500/10 text-indigo-400 rounded-full">
              <Bot className="h-10 w-10" />
            </div>
            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white font-display">
                Start Conversing with Gemini
              </h4>
              <p className="text-xs text-zinc-400 leading-relaxed font-normal">
                Ask natural language questions like: <span className="italic text-indigo-400">"Are there outliers in the numeric variables?"</span> or <span className="italic text-indigo-400">"Write a query to calculate monthly aggregates."</span>
              </p>
            </div>

            {/* Suggestions Chips */}
            <div className="w-full space-y-2 text-left pt-2">
              <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-mono">
                Instant Queries:
              </p>
              <div className="grid grid-cols-1 gap-2">
                {CONVERSATION_SUGGESTIONS.map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="w-full text-left text-xs p-3 bg-[#0a0a0a] border border-[#222] rounded-xl text-zinc-300 hover:bg-[#121212] hover:border-indigo-500/50 hover:text-white shadow-sm transition-all duration-200 cursor-pointer"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {chatHistory.map((msg) => {
              const isAssistant = msg.role === "assistant";
              return (
                <div
                  key={msg.id}
                  className={`flex ${isAssistant ? "justify-start" : "justify-end"} items-start space-x-3`}
                  id={`chat-msg-${msg.id}`}
                >
                  {isAssistant && (
                    <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg shrink-0 mt-0.5">
                      <Bot className="h-4 w-4" />
                    </div>
                  )}

                  <div className={`max-w-[82%] rounded-2xl p-4 text-left ${
                    isAssistant
                      ? "bg-[#121212] border border-[#222] text-zinc-200 rounded-tl-none shadow-xs"
                      : "bg-indigo-600/10 border border-indigo-500/25 text-white rounded-tr-none shadow-xs"
                  }`}>
                    {/* Message Header/Sender */}
                    <div className={`flex items-center justify-between gap-4 pb-1.5 mb-1.5 border-b ${
                      isAssistant ? "border-[#222]" : "border-indigo-500/10"
                    }`}>
                      <span className="text-[10px] font-bold uppercase tracking-widest font-mono opacity-80 text-indigo-400">
                        {isAssistant ? "Copilot Analyst" : "User Client"}
                      </span>
                      <span className="text-[10px] opacity-40 font-mono">
                        {msg.timestamp}
                      </span>
                    </div>

                    {/* Content text */}
                    <p className="text-sm leading-relaxed whitespace-pre-line font-normal text-zinc-200">
                      {msg.content}
                    </p>

                    {/* SQL Container block */}
                    {isAssistant && msg.sql && (
                      <div className="mt-4 border border-[#222] rounded-xl overflow-hidden bg-black/60 shadow-inner">
                        <div className="flex items-center justify-between px-3.5 py-2 bg-[#0a0a0a] border-b border-[#222] text-zinc-400">
                          <span className="text-xs font-bold font-mono flex items-center space-x-1.5 text-zinc-300">
                            <Terminal className="h-3.5 w-3.5 text-indigo-400" />
                            <span>Generated SQL Query</span>
                          </span>
                          <button
                            onClick={() => copyToClipboard(msg.sql || "", `sql-${msg.id}`)}
                            className="p-1 text-zinc-500 hover:text-white rounded-md hover:bg-white/5 transition-colors cursor-pointer"
                            title="Copy query code"
                          >
                            {copiedId === `sql-${msg.id}` ? (
                              <Check className="h-3.5 w-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                        <pre className="p-4 overflow-x-auto text-[11px] font-mono text-emerald-400 text-left whitespace-pre-wrap select-all">
                          {msg.sql}
                        </pre>
                      </div>
                    )}

                    {/* Suggested Chart Card */}
                    {isAssistant && msg.suggestedChart && (
                      <div className="mt-3 p-3 bg-indigo-500/5 border border-indigo-500/15 rounded-xl flex items-center justify-between gap-3">
                        <div className="flex items-center space-x-2">
                          <div className="p-1.5 bg-indigo-500/10 text-indigo-400 rounded-lg">
                            <BarChart2 className="h-4 w-4" />
                          </div>
                          <div>
                            <h5 className="text-xs font-bold text-white font-mono">
                              {msg.suggestedChart.title}
                            </h5>
                            <p className="text-[10px] text-zinc-500 font-mono">
                              Suggested: {msg.suggestedChart.chartType} chart (X: {msg.suggestedChart.xAxis})
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => onSelectChartSuggestion(msg.suggestedChart!)}
                          className="px-2.5 py-1 text-[11px] font-bold bg-indigo-600 text-white hover:bg-indigo-500 rounded-lg transition-colors shrink-0 cursor-pointer"
                        >
                          Visualize
                        </button>
                      </div>
                    )}
                  </div>

                  {!isAssistant && (
                    <div className="p-2 bg-[#121212] border border-[#222] text-zinc-300 rounded-lg shrink-0 mt-0.5">
                      <User className="h-4 w-4" />
                    </div>
                  )}
                </div>
              );
            })}

            {isQuerying && (
              <div className="flex justify-start items-start space-x-3">
                <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg shrink-0 mt-0.5">
                  <Bot className="h-4 w-4 animate-bounce" />
                </div>
                <div className="bg-[#121212] border border-[#222] rounded-2xl rounded-tl-none p-4 text-left">
                  <div className="flex items-center space-x-2 text-xs sm:text-sm text-zinc-400">
                    <Loader2 className="h-4 w-4 animate-spin text-indigo-400" />
                    <span className="font-mono text-xs">Gemini is scanning metadata records...</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input Submit Bar */}
      <div className="p-4 border-t border-[#222] bg-[#0a0a0a]">
        <form onSubmit={handleSubmit} className="flex items-center space-x-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={isQuerying}
            placeholder={isQuerying ? "Please wait..." : "Ask about columns, trends, or query queries..."}
            className="flex-1 bg-[#121212] border border-[#222] rounded-xl px-4 py-3 text-xs sm:text-sm text-white outline-hidden focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 placeholder-zinc-500 disabled:opacity-50 font-mono"
            id="chat-input-text-field"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || isQuerying}
            className="p-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white rounded-xl shadow-md transition-all cursor-pointer"
            id="chat-submit-btn"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
