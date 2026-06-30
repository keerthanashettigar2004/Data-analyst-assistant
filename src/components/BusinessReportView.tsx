import { useState } from "react";
import { motion } from "motion/react";
import { FileDown, Calendar, HardDrive, CheckCircle2, TrendingUp, Compass, FileText, ArrowUpRight } from "lucide-react";
import { jsPDF } from "jspdf";
import { DatasetSummary, BusinessReport } from "../types";

interface BusinessReportViewProps {
  summary: DatasetSummary;
  report: BusinessReport;
}

export default function BusinessReportView({ summary, report }: BusinessReportViewProps) {
  const [isExporting, setIsExporting] = useState(false);

  const handleExportPDF = () => {
    setIsExporting(true);
    try {
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4"
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 20;
      const contentWidth = pageWidth - (margin * 2);

      let currentY = 20;

      // Helper for header branding
      const drawHeader = (pageNum: number) => {
        doc.setFillColor(24, 24, 27); // Dark gray header banner
        doc.rect(0, 0, pageWidth, 12, "F");
        
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8);
        doc.setTextColor(255, 255, 255);
        doc.text("AI-POWERED DATA ANALYST ASSISTANT", margin, 7.5);
        
        doc.setFont("helvetica", "normal");
        doc.setTextColor(200, 200, 200);
        doc.text(`CONFIDENTIAL REPORT | ${summary.fileName}`, pageWidth - margin - 60, 7.5, { align: "right" });
      };

      // Helper for footer
      const drawFooter = (pageNum: number, totalPagesPlaceholder: string) => {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(115, 115, 115);
        doc.text(`Generated on ${new Date().toLocaleDateString()} | Analyst Copilot`, margin, pageHeight - 10);
        doc.text(`Page ${pageNum}`, pageWidth - margin, pageHeight - 10, { align: "right" });
      };

      // Draw first page header
      drawHeader(1);
      currentY = 25;

      // Document Title
      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.setTextColor(15, 23, 42); // slate-900
      doc.text("EXECUTIVE DATA INTELLIGENCE REPORT", margin, currentY);
      currentY += 8;

      // Report metadata bar
      doc.setDrawColor(226, 232, 240); // slate-200
      doc.setLineWidth(0.5);
      doc.line(margin, currentY, pageWidth - margin, currentY);
      currentY += 6;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(100, 116, 139); // slate-500
      doc.text(`Dataset: ${summary.fileName}`, margin, currentY);
      doc.text(`Total Records: ${summary.rowCount.toLocaleString()} Rows`, margin + 65, currentY);
      doc.text(`Attributes: ${summary.colCount} Columns`, margin + 120, currentY);
      currentY += 5;
      doc.text(`Report Date: ${new Date().toLocaleDateString()}`, margin, currentY);
      currentY += 10;

      // Helper to add sections with safety page breaks
      const checkPageBreak = (neededHeight: number) => {
        if (currentY + neededHeight > pageHeight - 20) {
          doc.addPage();
          drawHeader(doc.getNumberOfPages());
          currentY = 25; // Reset currentY on new page
          return true;
        }
        return false;
      };

      // Section 1: Executive Summary
      checkPageBreak(35);
      doc.setFillColor(241, 245, 249); // slate-100 banner bg
      doc.rect(margin, currentY, contentWidth, 8, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(15, 23, 42); // slate-900
      doc.text("1. EXECUTIVE SUMMARY", margin + 3, currentY + 5.5);
      currentY += 12;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      doc.setTextColor(51, 65, 85); // slate-700
      const execLines = doc.splitTextToSize(report.executiveSummary, contentWidth);
      doc.text(execLines, margin, currentY);
      currentY += (execLines.length * 4.5) + 10;

      // Section 2: Key Findings
      checkPageBreak(40);
      doc.setFillColor(241, 245, 249);
      doc.rect(margin, currentY, contentWidth, 8, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(15, 23, 42);
      doc.text("2. KEY BUSINESS FINDINGS", margin + 3, currentY + 5.5);
      currentY += 12;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      doc.setTextColor(51, 65, 85);

      report.keyFindings.forEach((finding, idx) => {
        const bulletText = `•  ${finding}`;
        const bulletLines = doc.splitTextToSize(bulletText, contentWidth - 4);
        checkPageBreak(bulletLines.length * 5);
        doc.text(bulletLines, margin, currentY);
        currentY += (bulletLines.length * 4.5) + 3;
      });
      currentY += 6;

      // Section 3: Detailed Analysis
      checkPageBreak(40);
      doc.setFillColor(241, 245, 249);
      doc.rect(margin, currentY, contentWidth, 8, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(15, 23, 42);
      doc.text("3. IN-DEPTH MULTI-DIMENSIONAL ANALYSIS", margin + 3, currentY + 5.5);
      currentY += 12;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      doc.setTextColor(51, 65, 85);

      // Simple cleaning of markdown elements for raw jspdf text output
      const cleanMarkdownText = report.detailedAnalysis
        .replace(/###/g, "")
        .replace(/##/g, "")
        .replace(/#/g, "")
        .replace(/\*\*/g, "")
        .replace(/\*/g, "");

      const paragraphs = cleanMarkdownText.split("\n\n");
      paragraphs.forEach(para => {
        if (!para.trim()) return;
        const paraLines = doc.splitTextToSize(para.trim(), contentWidth);
        
        // Render paragraphs with check for page break
        let lineIdx = 0;
        while (lineIdx < paraLines.length) {
          const linesLeft = paraLines.length - lineIdx;
          const linesToPrint = Math.min(linesLeft, Math.floor((pageHeight - 20 - currentY) / 5));
          
          if (linesToPrint <= 0) {
            doc.addPage();
            drawHeader(doc.getNumberOfPages());
            currentY = 25;
            continue;
          }

          const subset = paraLines.slice(lineIdx, lineIdx + linesToPrint);
          doc.text(subset, margin, currentY);
          currentY += (linesToPrint * 4.5);
          lineIdx += linesToPrint;
        }
        currentY += 5; // space between paragraphs
      });
      currentY += 5;

      // Section 4: Strategic Recommendations
      checkPageBreak(45);
      doc.setFillColor(241, 245, 249);
      doc.rect(margin, currentY, contentWidth, 8, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(15, 23, 42);
      doc.text("4. DATA-DRIVEN STRATEGIC RECOMMENDATIONS", margin + 3, currentY + 5.5);
      currentY += 12;

      report.strategicRecommendations.forEach((rec, idx) => {
        checkPageBreak(20);
        // Draw small numeric icon indicator in PDF
        doc.setFillColor(241, 245, 249);
        doc.circle(margin + 3, currentY - 1, 3, "F");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8.5);
        doc.setTextColor(2, 132, 199); // lightBlue-600
        doc.text(String(idx + 1), margin + 2.1, currentY);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(9.5);
        doc.setTextColor(51, 65, 85);
        const recLines = doc.splitTextToSize(rec, contentWidth - 12);
        doc.text(recLines, margin + 10, currentY);
        currentY += (recLines.length * 4.5) + 6;
      });

      // Add footers on all pages
      const totalPages = doc.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        drawFooter(i, String(totalPages));
      }

      // Trigger download
      doc.save(`Business_Data_Report_${summary.fileName.split(".")[0]}.pdf`);
    } catch (error) {
      console.error("PDF Export Failure:", error);
      alert("Failed to export PDF. Please check details.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6" id="business-report-panel">
      {/* Action Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between p-6 bg-[#121212] border border-[#222] text-white rounded-2xl gap-4 shadow-md text-left">
        <div className="space-y-1.5">
          <span className="px-2.5 py-0.5 bg-indigo-500/15 text-indigo-400 text-[10px] font-bold uppercase tracking-widest rounded-md border border-indigo-500/20 font-mono">
            AI Synthesis Complete
          </span>
          <h2 className="text-xl font-bold tracking-tight font-display text-white">
            Executive Intelligence Report
          </h2>
          <p className="text-xs text-zinc-400 font-mono">
            A comprehensive Business Intelligence analysis generated directly by Google's Gemini models.
          </p>
        </div>

        <button
          onClick={handleExportPDF}
          disabled={isExporting}
          className="flex items-center justify-center space-x-2 px-5 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-bold text-sm rounded-xl hover:shadow-lg transition-all duration-200 cursor-pointer"
          id="export-report-pdf-btn"
        >
          {isExporting ? (
            <>
              <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              <span>Formatting Layout...</span>
            </>
          ) : (
            <>
              <FileDown className="h-4 w-4" />
              <span>Export Report to PDF</span>
            </>
          )}
        </button>
      </div>

      {/* Grid: Summary Metrics & Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Col 1 & 2: Main Report Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Section 1: Executive Summary */}
          <div className="bg-[#121212] border border-[#222] rounded-2xl p-6 text-left space-y-4 shadow-md">
            <div className="flex items-center space-x-2 pb-2 border-b border-[#222]">
              <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
                <FileText className="h-5 w-5" />
              </div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400 font-mono">
                1. Executive Summary
              </h3>
            </div>
            <p className="text-sm text-zinc-300 leading-relaxed font-normal">
              {report.executiveSummary}
            </p>
          </div>

          {/* Section 2: Detailed Analysis */}
          <div className="bg-[#121212] border border-[#222] rounded-2xl p-6 text-left space-y-4 shadow-md">
            <div className="flex items-center space-x-2 pb-2 border-b border-[#222]">
              <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
                <TrendingUp className="h-5 w-5" />
              </div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400 font-mono">
                2. Dimensional Analysis
              </h3>
            </div>
            <div className="prose prose-zinc dark:prose-invert max-w-none text-sm text-zinc-300 leading-relaxed font-normal">
              {/* Detailed Markdown output rendered safely with linebreaks */}
              {report.detailedAnalysis.split("\n").map((line, lIdx) => {
                if (line.startsWith("###")) {
                  return (
                    <h4 key={lIdx} className="text-xs font-bold text-indigo-400 pt-3 pb-1 uppercase tracking-widest font-mono">
                      {line.replace("###", "").trim()}
                    </h4>
                  );
                } else if (line.startsWith("##")) {
                  return (
                    <h4 key={lIdx} className="text-sm font-bold text-white pt-4 pb-2 uppercase tracking-wider font-display border-b border-[#222]">
                      {line.replace("##", "").trim()}
                    </h4>
                  );
                } else if (line.trim().startsWith("-") || line.trim().startsWith("*")) {
                  return (
                    <div key={lIdx} className="flex items-start space-x-2 pl-4 py-0.5 text-zinc-350">
                      <span className="text-indigo-400 shrink-0 select-none">•</span>
                      <span>{line.replace(/^-\s*|^\*\s*/, "").trim()}</span>
                    </div>
                  );
                }
                return line.trim() ? (
                  <p key={lIdx} className="py-1 text-zinc-300">
                    {line}
                  </p>
                ) : null;
              })}
            </div>
          </div>
        </div>

        {/* Col 3: Side cards */}
        <div className="lg:col-span-1 space-y-6">
          {/* Key Findings Card */}
          <div className="bg-[#121212] border border-[#222] rounded-2xl p-6 text-left space-y-4 shadow-md">
            <div className="flex items-center space-x-2 pb-2 border-b border-[#222]">
              <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400 font-mono">
                Critical Findings
              </h3>
            </div>
            <div className="space-y-4">
              {report.keyFindings.map((finding, fIdx) => (
                <div key={fIdx} className="flex items-start space-x-3">
                  <div className="p-0.5 bg-[#0a0a0a] text-indigo-400 border border-[#222] rounded-full shrink-0 mt-0.5">
                    <CheckCircle2 className="h-3 w-3" />
                  </div>
                  <p className="text-xs text-zinc-350 leading-relaxed font-normal">
                    {finding}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Strategic Recommendations Card */}
          <div className="bg-[#121212] border border-[#222] rounded-2xl p-6 text-left space-y-4 shadow-md">
            <div className="flex items-center space-x-2 pb-2 border-b border-[#222]">
              <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
                <Compass className="h-5 w-5" />
              </div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400 font-mono">
                Action Recommendations
              </h3>
            </div>
            <div className="space-y-4">
              {report.strategicRecommendations.map((rec, rIdx) => (
                <div key={rIdx} className="p-3 bg-[#0a0a0a] border border-[#222] rounded-xl space-y-1">
                  <div className="flex items-center space-x-1.5">
                    <span className="font-bold text-[10px] text-indigo-400 font-mono uppercase tracking-widest">Rec 0{rIdx + 1}</span>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed font-normal pt-1">
                    {rec}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
