import Papa from "papaparse";
import * as XLSX from "xlsx";
import { DatasetSummary, ColumnMetadata } from "../types";

// Helper to determine the probable data type of a column from sample values
function inferColumnType(values: any[]): 'number' | 'string' | 'boolean' | 'date' | 'unknown' {
  const nonNullValues = values.filter(v => v !== null && v !== undefined && v !== "");
  if (nonNullValues.length === 0) return 'unknown';

  let numberCount = 0;
  let booleanCount = 0;
  let dateCount = 0;
  let stringCount = 0;

  for (const val of nonNullValues) {
    const strVal = String(val).trim();
    
    // Check Boolean
    if (strVal.toLowerCase() === "true" || strVal.toLowerCase() === "false" || val === true || val === false) {
      booleanCount++;
      continue;
    }

    // Check Number (ignoring commas/currency symbols if they exist)
    const sanitizedNum = strVal.replace(/[$,]/g, "");
    if (sanitizedNum !== "" && !isNaN(Number(sanitizedNum))) {
      numberCount++;
      continue;
    }

    // Check Date
    const parsedDate = Date.parse(strVal);
    // Simple regex to catch clear date patterns so we don't accidentally parse simple numbers as timestamp dates
    const dateRegex = /^\d{2,4}[-/.]\d{1,2}[-/.]\d{1,4}/;
    const isoDateRegex = /^\d{4}-\d{2}-\d{2}/;
    if (!isNaN(parsedDate) && (dateRegex.test(strVal) || isoDateRegex.test(strVal) || strVal.includes("/") || strVal.includes("-"))) {
      dateCount++;
      continue;
    }

    stringCount++;
  }

  const total = nonNullValues.length;
  if (numberCount / total > 0.6) return 'number';
  if (booleanCount / total > 0.6) return 'boolean';
  if (dateCount / total > 0.6) return 'date';
  
  return 'string';
}

// Parse a CSV file
export function parseCSV(file: File): Promise<DatasetSummary> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const rows = results.data as Record<string, any>[];
          if (rows.length === 0) {
            return reject(new Error("The CSV file appears to be empty."));
          }
          
          const summary = compileDatasetSummary(file.name, file.size, rows);
          resolve(summary);
        } catch (err) {
          reject(err);
        }
      },
      error: (err) => {
        reject(new Error("Failed to parse CSV file: " + err.message));
      }
    });
  });
}

// Parse an Excel file
export function parseExcel(file: File): Promise<DatasetSummary> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        if (!data) return reject(new Error("Could not read Excel file data."));
        
        const workbook = XLSX.read(data, { type: "binary" });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        // Convert worksheet to JSON rows
        const rows = XLSX.utils.sheet_to_json(worksheet, { defval: "" }) as Record<string, any>[];
        if (rows.length === 0) {
          return reject(new Error("The Excel worksheet appears to be empty."));
        }
        
        const summary = compileDatasetSummary(file.name, file.size, rows);
        resolve(summary);
      } catch (err: any) {
        reject(new Error("Failed to parse Excel file: " + err.message));
      }
    };
    reader.onerror = () => reject(new Error("File reading error."));
    reader.readAsBinaryString(file);
  });
}

// Common compile logic to compute rows, cols, duplicates, columns details
function compileDatasetSummary(fileName: string, fileSize: number, rows: Record<string, any>[]): DatasetSummary {
  const rowCount = rows.length;
  
  // Find all headers (keys from all rows to handle varying columns, usually the same)
  const allKeys = new Set<string>();
  rows.forEach(row => {
    Object.keys(row).forEach(k => {
      if (k.trim() !== "") {
        allKeys.add(k);
      }
    });
  });
  
  const headers = Array.from(allKeys);
  const colCount = headers.length;

  // Track duplicate rows
  const seenRows = new Set<string>();
  let duplicateCount = 0;
  
  rows.forEach(row => {
    // stringify values in some consistent way to spot duplicates
    const stringified = JSON.stringify(headers.map(h => row[h]));
    if (seenRows.has(stringified)) {
      duplicateCount++;
    } else {
      seenRows.add(stringified);
    }
  });

  // Calculate ColumnMetadata
  let missingTotalCount = 0;
  const columns: ColumnMetadata[] = headers.map(header => {
    const colValues = rows.map(r => r[header]);
    
    // Count missing
    const missingCount = colValues.filter(v => v === null || v === undefined || String(v).trim() === "").length;
    missingTotalCount += missingCount;

    // Unique values
    const uniqueValues = Array.from(new Set(colValues.filter(v => v !== null && v !== undefined && String(v).trim() !== "")));
    const uniqueCount = uniqueValues.length;

    // Infer type
    const type = inferColumnType(colValues);

    // Get sample values (first 5 unique values for context)
    const sampleValues = uniqueValues.slice(0, 5);

    return {
      name: header,
      type,
      missingCount,
      uniqueCount,
      sampleValues
    };
  });

  // Preview first 100 rows max
  const previewRows = rows.slice(0, 100);

  return {
    fileName,
    fileSize,
    rowCount,
    colCount,
    headers,
    columns,
    duplicateCount,
    missingTotalCount,
    previewRows
  };
}
