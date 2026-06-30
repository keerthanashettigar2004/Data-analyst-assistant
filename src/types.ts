export interface ColumnMetadata {
  name: string;
  type: 'number' | 'string' | 'boolean' | 'date' | 'unknown';
  missingCount: number;
  uniqueCount: number;
  sampleValues: any[];
}

export interface DatasetSummary {
  fileName: string;
  fileSize: number; // in bytes
  rowCount: number;
  colCount: number;
  headers: string[];
  columns: ColumnMetadata[];
  duplicateCount: number;
  missingTotalCount: number;
  previewRows: Record<string, any>[]; // First 50-100 rows
}

export interface AIInsight {
  title: string;
  description: string;
  type: 'trend' | 'outlier' | 'correlation' | 'observation';
  impact: 'high' | 'medium' | 'low';
}

export interface ChartSuggestion {
  title: string;
  chartType: 'bar' | 'line' | 'scatter' | 'pie' | 'area';
  xAxis: string;
  yAxis: string;
  description: string;
}

export interface BusinessReport {
  executiveSummary: string;
  keyFindings: string[];
  detailedAnalysis: string; // Markdown formatted
  strategicRecommendations: string[];
  createdTime: string;
}

export interface AIAnalysisResult {
  summary: string;
  insights: AIInsight[];
  chartSuggestions: ChartSuggestion[];
  businessReport: BusinessReport;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  sql?: string;
  suggestedChart?: ChartSuggestion;
}
