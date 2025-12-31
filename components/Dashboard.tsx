import React, { useState, useEffect } from 'react';
import { Dataset, AnalysisResult, ChartConfig } from '../types';
import { analyzeDataset, generateChartConfig } from '../services/geminiService';
import { ResponsiveContainer, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, ScatterChart, Scatter } from 'recharts';

interface DashboardProps {
  dataset: Dataset;
}

const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];

export const Dashboard: React.FC<DashboardProps> = ({ dataset }) => {
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);
  
  // Chart Gen State
  const [chartQuery, setChartQuery] = useState('');
  const [chartConfig, setChartConfig] = useState<ChartConfig | null>(null);
  const [loadingChart, setLoadingChart] = useState(false);
  const [generatedChartError, setGeneratedChartError] = useState('');

  // Initial Analysis
  useEffect(() => {
    const runAnalysis = async () => {
      setLoadingAnalysis(true);
      try {
        const res = await analyzeDataset(dataset);
        setAnalysis(res);
      } catch (e) {
        console.error(e);
      } finally {
        setLoadingAnalysis(false);
      }
    };
    runAnalysis();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataset.name]); // Only re-run if dataset name changes (simpler identity check)

  const handleGenerateChart = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chartQuery.trim()) return;

    setLoadingChart(true);
    setGeneratedChartError('');
    try {
      const config = await generateChartConfig(dataset, chartQuery);
      setChartConfig(config);
    } catch (err) {
      setGeneratedChartError('Could not generate chart. Try a clearer query.');
    } finally {
      setLoadingChart(false);
    }
  };

  const renderChart = () => {
    if (!chartConfig) return null;

    // We need to clean data for numbers to ensure Recharts works
    const chartData = dataset.data.map(row => {
        const newRow: any = { ...row };
        // Ensure X axis is valid
        // Ensure Y keys are numbers
        chartConfig.dataKeys.forEach(key => {
            const val = newRow[key];
            if (typeof val === 'string') {
                newRow[key] = parseFloat(val) || 0;
            }
        });
        return newRow;
    });

    const commonProps = {
        data: chartData,
        margin: { top: 5, right: 30, left: 20, bottom: 5 }
    };

    switch(chartConfig.type) {
        case 'bar':
            return (
                <ResponsiveContainer width="100%" height={350}>
                    <BarChart {...commonProps}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                        <XAxis dataKey={chartConfig.xAxisKey} stroke="#94a3b8" />
                        <YAxis stroke="#94a3b8" />
                        <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', color: '#fff' }} />
                        <Legend />
                        {chartConfig.dataKeys.map((key, i) => (
                            <Bar key={key} dataKey={key} fill={COLORS[i % COLORS.length]} radius={[4, 4, 0, 0]} />
                        ))}
                    </BarChart>
                </ResponsiveContainer>
            );
        case 'line':
             return (
                <ResponsiveContainer width="100%" height={350}>
                    <LineChart {...commonProps}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                        <XAxis dataKey={chartConfig.xAxisKey} stroke="#94a3b8" />
                        <YAxis stroke="#94a3b8" />
                        <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', color: '#fff' }} />
                        <Legend />
                        {chartConfig.dataKeys.map((key, i) => (
                            <Line key={key} type="monotone" dataKey={key} stroke={COLORS[i % COLORS.length]} strokeWidth={2} dot={{r: 4}} />
                        ))}
                    </LineChart>
                </ResponsiveContainer>
            );
        case 'scatter':
            return (
                <ResponsiveContainer width="100%" height={350}>
                    <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                         <XAxis type="number" dataKey={chartConfig.xAxisKey} name={chartConfig.xAxisKey} stroke="#94a3b8" />
                        <YAxis type="number" dataKey={chartConfig.dataKeys[0]} name={chartConfig.dataKeys[0]} stroke="#94a3b8" />
                        <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ backgroundColor: '#1e293b', border: 'none', color: '#fff' }} />
                        <Scatter name={chartConfig.title} data={chartData} fill={COLORS[0]} />
                    </ScatterChart>
                </ResponsiveContainer>
            )
        case 'pie':
             // For pie, usually 1 data key, 1 name key
             return (
                <ResponsiveContainer width="100%" height={350}>
                    <PieChart>
                        <Pie
                            data={chartData.slice(0, 10)} // Limit pie to 10 to avoid clutter
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({name, percent}) => `${name} ${(percent * 100).toFixed(0)}%`}
                            outerRadius={120}
                            fill="#8884d8"
                            dataKey={chartConfig.dataKeys[0]}
                            nameKey={chartConfig.xAxisKey}
                        >
                            {chartData.slice(0, 10).map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', color: '#fff' }} />
                    </PieChart>
                </ResponsiveContainer>
             )
        default:
            return <div className="text-center text-slate-500 py-10">Unsupported chart type requested.</div>;
    }
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <p className="text-slate-400 text-sm">Dataset Name</p>
          <p className="text-white font-semibold truncate" title={dataset.name}>{dataset.name}</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <p className="text-slate-400 text-sm">Total Rows</p>
          <p className="text-white font-semibold text-2xl">{dataset.data.length.toLocaleString()}</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <p className="text-slate-400 text-sm">Columns</p>
          <p className="text-white font-semibold text-2xl">{dataset.columns.length}</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <p className="text-slate-400 text-sm">Analysis Status</p>
          <div className="flex items-center gap-2 mt-1">
            <span className={`w-2 h-2 rounded-full ${loadingAnalysis ? 'bg-yellow-500 animate-pulse' : 'bg-green-500'}`}></span>
            <span className="text-white text-sm">{loadingAnalysis ? 'Analyzing...' : 'Ready'}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col: Analysis Summary */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-5">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-purple-400"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
              AI Executive Summary
            </h2>
            {loadingAnalysis ? (
               <div className="space-y-3 animate-pulse">
                  <div className="h-4 bg-slate-700 rounded w-3/4"></div>
                  <div className="h-4 bg-slate-700 rounded w-full"></div>
                  <div className="h-4 bg-slate-700 rounded w-5/6"></div>
               </div>
            ) : analysis ? (
              <div className="prose prose-invert prose-sm">
                <p className="text-slate-300 leading-relaxed">{analysis.summary}</p>
                <div className="mt-4">
                  <h3 className="text-white font-semibold mb-2">Key Insights:</h3>
                  <ul className="space-y-2">
                    {analysis.insights.map((insight, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-slate-300 text-sm">
                        <span className="text-primary-500 mt-1">•</span>
                        {insight}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
                <div className="text-slate-500 italic">Waiting for analysis...</div>
            )}
          </div>

          <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-5 overflow-hidden">
             <h3 className="text-lg font-bold text-white mb-3">Column Profile</h3>
             <div className="max-h-60 overflow-y-auto pr-2 space-y-2 custom-scrollbar">
                {analysis?.columns.map(col => (
                    <div key={col.name} className="bg-slate-900 p-3 rounded-lg border border-slate-800 text-sm">
                        <div className="flex justify-between items-center mb-1">
                            <span className="font-semibold text-white">{col.name}</span>
                            <span className="text-xs bg-slate-800 px-2 py-0.5 rounded text-slate-400 uppercase">{col.type}</span>
                        </div>
                        <div className="flex justify-between text-xs text-slate-500">
                           <span>Unique: {col.uniqueValues}</span>
                           <span>Missing: {col.missingValues}</span>
                        </div>
                    </div>
                ))}
             </div>
          </div>
        </div>

        {/* Right Col: Visualization Engine */}
        <div className="lg:col-span-2 space-y-6">
            {/* Chart Generator Input */}
            <div className="bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700 rounded-xl p-6">
                <h2 className="text-xl font-bold text-white mb-2">Generative Visualization</h2>
                <p className="text-slate-400 text-sm mb-4">Describe the chart you want to see (e.g., "Show comparison of Salary vs Age using a scatter plot")</p>
                
                <form onSubmit={handleGenerateChart} className="flex gap-2">
                    <input 
                        type="text" 
                        value={chartQuery}
                        onChange={(e) => setChartQuery(e.target.value)}
                        placeholder="Ask your data for a visualization..."
                        className="flex-1 bg-slate-950 border border-slate-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:border-primary-500 transition-colors"
                    />
                    <button 
                        type="submit" 
                        disabled={loadingChart || !chartQuery}
                        className="bg-primary-600 hover:bg-primary-500 disabled:opacity-50 text-white font-semibold px-6 py-2 rounded-lg transition-colors flex items-center gap-2"
                    >
                        {loadingChart ? 'Generating...' : 'Visualize'}
                        {!loadingChart && (
                             <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                        )}
                    </button>
                </form>
            </div>

            {/* Chart Render Area */}
            {generatedChartError ? (
                 <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-center">
                    {generatedChartError}
                 </div>
            ) : chartConfig ? (
                <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 min-h-[400px]">
                    <div className="mb-4">
                        <h3 className="text-lg font-bold text-white">{chartConfig.title}</h3>
                        <p className="text-slate-400 text-sm">{chartConfig.description}</p>
                    </div>
                    {renderChart()}
                </div>
            ) : (
                <div className="bg-slate-800/30 border border-slate-800 border-dashed rounded-xl p-6 h-[400px] flex flex-col items-center justify-center text-slate-500">
                    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="mb-4 opacity-50"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
                    <p>No visualization generated yet.</p>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};
