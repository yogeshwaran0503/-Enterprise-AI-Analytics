export interface DataRow {
  [key: string]: string | number | null;
}

export interface Dataset {
  name: string;
  data: DataRow[];
  columns: string[];
}

export interface ColumnAnalysis {
  name: string;
  type: 'numeric' | 'categorical' | 'text' | 'date';
  missingValues: number;
  uniqueValues: number;
  sample: (string | number)[];
}

export interface AnalysisResult {
  summary: string;
  columns: ColumnAnalysis[];
  insights: string[];
}

export interface ChartConfig {
  type: 'bar' | 'line' | 'pie' | 'scatter' | 'area';
  xAxisKey: string;
  dataKeys: string[];
  title: string;
  description: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
  timestamp: number;
}
