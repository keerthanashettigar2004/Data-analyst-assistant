import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

// Increase request size limits for dataset summaries
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Middleware to log requests
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Endpoint to analyze the dataset summary and generate insights
app.post("/api/analyze", async (req, res) => {
  try {
    const { datasetSummary } = req.body;
    if (!datasetSummary) {
      return res.status(400).json({ error: "Missing dataset summary" });
    }

    console.log(`Analyzing dataset: ${datasetSummary.fileName} (${datasetSummary.rowCount} rows, ${datasetSummary.colCount} columns)`);

    const systemInstruction = `You are an elite, professional Data Analyst and Business Intelligence Expert.
Your task is to analyze the provided dataset summary metadata (column names, data types, missing values, duplicates, and sample records) and generate deep, actionable business insights.

Provide a response matching this strict schema:
- summary: A 2-3 sentence high-level executive summary of the dataset.
- insights: Array of 4-6 deep business insights. Each insight must have:
  - title: A punchy, descriptive headline.
  - description: A detailed analytical observation, explaining the business impact or what the data indicates.
  - type: One of 'trend', 'outlier', 'correlation', 'observation'.
  - impact: One of 'high', 'medium', 'low'.
- chartSuggestions: Array of 3-4 suggested data visualizations that are highly relevant to this dataset. Each must have:
  - title: Name of the chart (e.g., "Monthly Revenue Trend").
  - chartType: One of 'bar', 'line', 'scatter', 'pie', 'area'.
  - xAxis: Must be an EXACT column name from the dataset (e.g., matching the keys provided in column list).
  - yAxis: Must be an EXACT column name from the dataset, or 'count' for frequency distribution.
  - description: Short explanation of what this chart helps to visualize.
- businessReport: A detailed business report with:
  - executiveSummary: Key takeaways and overview.
  - keyFindings: 4 bullet points of critical business findings.
  - detailedAnalysis: Rich markdown text including subheadings, analyzing dimensions, distributions, and potential drivers.
  - strategicRecommendations: 3-4 concrete, data-driven strategic actions the company or user should take.

Ensure the column names recommended in 'xAxis' and 'yAxis' match the headers in the dataset exactly.`;

    const prompt = `Here is the dataset metadata:
File Name: ${datasetSummary.fileName}
File Size: ${datasetSummary.fileSize} bytes
Row Count: ${datasetSummary.rowCount}
Column Count: ${datasetSummary.colCount}
Duplicate Records: ${datasetSummary.duplicateCount}
Total Missing Values: ${datasetSummary.missingTotalCount}

Columns:
${JSON.stringify(datasetSummary.columns.map((c: any) => ({
      name: c.name,
      type: c.type,
      missingCount: c.missingCount,
      uniqueCount: c.uniqueCount,
      sampleValues: c.sampleValues
    })), null, 2)}

Preview of first few rows:
${JSON.stringify(datasetSummary.previewRows, null, 2)}

Based on this information, perform a comprehensive business analysis. Remember to suggest suitable chart structures using actual column headers.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            insights: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  type: { type: Type.STRING, description: "Must be 'trend', 'outlier', 'correlation', or 'observation'" },
                  impact: { type: Type.STRING, description: "Must be 'high', 'medium', or 'low'" }
                },
                required: ["title", "description", "type", "impact"]
              }
            },
            chartSuggestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  chartType: { type: Type.STRING, description: "Must be 'bar', 'line', 'scatter', 'pie', or 'area'" },
                  xAxis: { type: Type.STRING, description: "EXACT column header name from dataset" },
                  yAxis: { type: Type.STRING, description: "EXACT column header name from dataset, or 'count'" },
                  description: { type: Type.STRING }
                },
                required: ["title", "chartType", "xAxis", "yAxis", "description"]
              }
            },
            businessReport: {
              type: Type.OBJECT,
              properties: {
                executiveSummary: { type: Type.STRING },
                keyFindings: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                },
                detailedAnalysis: { type: Type.STRING, description: "Rich markdown string summarizing the dimensions and data distribution" },
                strategicRecommendations: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                }
              },
              required: ["executiveSummary", "keyFindings", "detailedAnalysis", "strategicRecommendations"]
            }
          },
          required: ["summary", "insights", "chartSuggestions", "businessReport"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("No response from Gemini");
    }

    const parsedResult = JSON.parse(resultText);
    res.json(parsedResult);
  } catch (error: any) {
    console.error("Analysis Error:", error);
    res.status(500).json({ error: error.message || "Failed to analyze dataset" });
  }
});

// Endpoint to answer user questions about the dataset in natural language, write SQL, and suggest charts
app.post("/api/query", async (req, res) => {
  try {
    const { datasetSummary, question, history } = req.body;
    if (!datasetSummary || !question) {
      return res.status(400).json({ error: "Missing datasetSummary or question" });
    }

    console.log(`Answering question about ${datasetSummary.fileName}: "${question}"`);

    const systemInstruction = `You are a conversational, expert Data Analyst Chatbot.
The user is asking a question about their uploaded dataset.
Your goals:
1. Answer their question accurately using the metadata, types, unique value counts, and row preview provided.
2. If the user asks for query structure, calculations, or filters, write a professional standard SQL query to perform the request. Assume the table is called 'dataset'.
3. If their question suggests a visual query, suggest a suitable chart.
4. Keep the answer professional, clear, and highly insightful.

Provide your response in JSON format matching this schema:
- answer: A clear, helpful, and formatted response (can use markdown lists or bolding). Give actual estimations where possible based on the preview values.
- sql: (Optional) A SQL query answering the question, assuming the table name is 'dataset'. Keep empty string if a SQL query is not relevant.
- suggestedChart: (Optional) A single chart suggestion if the user asks to see or visualize a trend, distribution, or comparison.
  - title: Name of chart.
  - chartType: One of 'bar', 'line', 'scatter', 'pie', 'area'.
  - xAxis: EXACT column header name from the dataset.
  - yAxis: EXACT column header name from the dataset, or 'count'.
  - description: Why this chart is perfect for this query.`;

    const chatHistoryContext = history && history.length > 0
      ? `Chat history:\n${history.map((h: any) => `${h.role === 'user' ? 'User' : 'Assistant'}: ${h.content}`).join('\n')}\n`
      : "";

    const prompt = `${chatHistoryContext}
Dataset Context:
File Name: ${datasetSummary.fileName}
Rows: ${datasetSummary.rowCount} | Cols: ${datasetSummary.colCount}
Columns: ${JSON.stringify(datasetSummary.columns.map((c: any) => ({ name: c.name, type: c.type, uniqueCount: c.uniqueCount, sampleValues: c.sampleValues })), null, 2)}

Sample Rows Preview:
${JSON.stringify(datasetSummary.previewRows, null, 2)}

User Question: "${question}"

Respond strictly as JSON.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            answer: { type: Type.STRING },
            sql: { type: Type.STRING, description: "Standard SQL query matching the request, or empty if not applicable" },
            suggestedChart: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                chartType: { type: Type.STRING, description: "Must be 'bar', 'line', 'scatter', 'pie', or 'area'" },
                xAxis: { type: Type.STRING, description: "EXACT column header name from the dataset" },
                yAxis: { type: Type.STRING, description: "EXACT column header name from the dataset, or 'count'" },
                description: { type: Type.STRING }
              },
              required: ["title", "chartType", "xAxis", "yAxis", "description"]
            }
          },
          required: ["answer"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("No response from Gemini");
    }

    const parsedResult = JSON.parse(resultText);
    res.json(parsedResult);
  } catch (error: any) {
    console.error("Query Error:", error);
    res.status(500).json({ error: error.message || "Failed to query dataset" });
  }
});

// Serve frontend assets
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Dynamic import of Vite for development mode
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] Running on http://0.0.0.0:${PORT} in ${process.env.NODE_ENV || "development"} mode`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
