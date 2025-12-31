import React, { useRef, useState } from 'react';
import { Dataset, DataRow } from '../types';

interface FileUploadProps {
  onDataLoaded: (dataset: Dataset) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onDataLoaded }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);

  const processFile = async (file: File) => {
    setLoading(true);
    const text = await file.text();
    
    // Simple CSV Parser
    const lines = text.split('\n').filter(line => line.trim() !== '');
    if (lines.length < 2) {
      alert("Invalid CSV format");
      setLoading(false);
      return;
    }

    const columns = lines[0].split(',').map(c => c.trim().replace(/^"|"$/g, ''));
    const data: DataRow[] = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/); // Regex to handle commas inside quotes
      const row: DataRow = {};
      let hasData = false;
      
      columns.forEach((col, index) => {
        let val = values[index]?.trim().replace(/^"|"$/g, '');
        if (val) {
           // Try parsing number
           const num = parseFloat(val);
           row[col] = !isNaN(num) ? num : val;
           hasData = true;
        } else {
           row[col] = null;
        }
      });

      if (hasData) data.push(row);
    }

    onDataLoaded({
      name: file.name,
      columns,
      data
    });
    setLoading(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-[80vh] w-full max-w-3xl mx-auto p-4">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-violet-400 mb-4">
          DataVision AI
        </h1>
        <p className="text-slate-400 text-lg">
          Upload your dataset (CSV) to unlock AI-powered insights, automated visualizations, and predictive analytics.
        </p>
      </div>

      <div 
        className={`w-full h-64 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center transition-all duration-300 cursor-pointer
          ${isDragging 
            ? 'border-primary-500 bg-primary-500/10 scale-[1.02]' 
            : 'border-slate-700 hover:border-slate-500 bg-slate-800/50'
          }`}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept=".csv"
          onChange={(e) => e.target.files?.[0] && processFile(e.target.files[0])}
        />
        
        {loading ? (
          <div className="flex flex-col items-center animate-pulse">
            <svg className="w-10 h-10 text-primary-500 mb-2 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span className="text-slate-300 font-medium">Processing Data...</span>
          </div>
        ) : (
          <>
            <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-4 text-primary-500">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="17 8 12 3 7 8"></polyline>
                <line x1="12" y1="3" x2="12" y2="15"></line>
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Drop your CSV file here</h3>
            <p className="text-slate-400">or click to browse</p>
          </>
        )}
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6 w-full text-center">
        <div className="p-4 bg-slate-900/50 rounded-xl border border-slate-800">
          <div className="text-primary-500 font-bold text-xl mb-2">01</div>
          <div className="text-slate-300">Instant EDA</div>
        </div>
        <div className="p-4 bg-slate-900/50 rounded-xl border border-slate-800">
          <div className="text-purple-500 font-bold text-xl mb-2">02</div>
          <div className="text-slate-300">Smart Charts</div>
        </div>
        <div className="p-4 bg-slate-900/50 rounded-xl border border-slate-800">
          <div className="text-emerald-500 font-bold text-xl mb-2">03</div>
          <div className="text-slate-300">AI Chat</div>
        </div>
      </div>
    </div>
  );
};
