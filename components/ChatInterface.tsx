import React, { useState, useRef, useEffect } from "react";
import { chatWithData } from "../services";
import { X, Send, Bot } from "lucide-react";

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface ApiResult {
  response?: string;
  error?: string;
}

export const ChatInterface: React.FC<{ 
  dataset: any[]; 
  onClose: () => void 
}> = ({ dataset, onClose }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleTest = async () => {
    if (!dataset || dataset.length === 0) {
      setMessages(prev => [...prev, { 
        role: 'assistant' as const, 
        content: '⚠️ No dataset provided. Please check App.tsx sampleData prop.' 
      }]);
      return;
    }
    
    setMessages(prev => [...prev, { 
      role: 'user' as const, 
      content: `🔍 Analyzing dataset: ${JSON.stringify(dataset)}` 
    }]);

    const result: ApiResult = await chatWithData(dataset) as ApiResult;
    setMessages(prev => [...prev, { 
      role: 'assistant' as const, 
      content: result.response || result.error || 'Analysis unavailable' 
    }]);
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMsg = input;
    setInput('');
    
    if (userMsg.includes('[') && userMsg.includes('{')) {
      try {
        const userData = JSON.parse(userMsg);
        setMessages(prev => [...prev, { 
          role: 'user' as const, 
          content: `📊 UPLOADING YOUR DATA: ${JSON.stringify(userData)}` 
        }]);
        
        const result: ApiResult = await chatWithData(userData) as ApiResult;
        setMessages(prev => [...prev, { 
          role: 'assistant' as const, 
          content: result.response || result.error || 'Analysis ready' 
        }]);
        return;
      } catch {
      }
    }
    
    setMessages(prev => [...prev, { 
      role: 'user' as const, 
      content: `💬 ${userMsg}` 
    }]);

    const result: ApiResult = await chatWithData({ 
      dataset, 
      question: userMsg 
    }) as ApiResult;
    
    setMessages(prev => [...prev, { 
      role: 'assistant' as const, 
      content: result.response || result.error || 'No response from AI' 
    }]);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto bg-gradient-to-b from-gray-900 via-black to-gray-900 text-white rounded-3xl shadow-2xl max-h-[80vh] flex flex-col relative overflow-hidden">
      <div className="absolute top-6 right-6 w-4 h-4 bg-emerald-400 rounded-full animate-ping"></div>
      
      <div className="flex justify-between items-center mb-8 pb-6 border-b border-emerald-500/30 relative z-10">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl shadow-xl">
            <Bot size={28} className="text-white" />
          </div>
          <div>
            <h2 className="text-4xl font-black bg-gradient-to-r from-emerald-400 via-blue-400 to-purple-500 bg-clip-text text-transparent drop-shadow-2xl tracking-tight">
              AI Data Analyst
            </h2>
            <p className="text-emerald-400 font-medium text-sm mt-1">Enterprise Edition</p>
          </div>
        </div>
        <button 
          onClick={onClose}
          className="p-3 hover:bg-emerald-500/20 hover:scale-110 rounded-2xl transition-all duration-200 backdrop-blur-sm border border-emerald-500/30"
        >
          <X size={24} />
        </button>
      </div>

      <button 
        onClick={handleTest}
        className="mb-8 px-8 py-4 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white rounded-2xl hover:from-emerald-700 hover:to-teal-700 shadow-2xl hover:shadow-emerald-500/25 transition-all duration-300 font-semibold text-lg border border-emerald-500/30 backdrop-blur-sm"
      >
        🚀 Generate Executive Data Report
      </button>
      
      <div className="flex-1 overflow-y-auto mb-8 p-8 bg-black/30 backdrop-blur-xl border border-emerald-500/20 rounded-3xl shadow-2xl">
        {messages.length === 0 ? (
          <div className="text-center text-gray-400 py-20 flex flex-col items-center">
            <Bot size={64} className="mb-8 opacity-40 animate-pulse" />
            <p className="text-2xl font-light mb-4">Ready to analyze your business data</p>
            <p className="text-lg opacity-75 mb-8">Click Generate Executive Data Report to begin</p>
            <div className="w-24 h-24 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 rounded-2xl border border-emerald-500/30 animate-pulse"></div>
            <p className="text-sm mt-8 text-emerald-400 font-medium">
              Or paste your JSON data directly in the input field below
            </p>
          </div>
        ) : (
          messages.map((msg, i) => (
            <div 
              key={i} 
              className={`mb-8 flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-2xl p-6 rounded-3xl shadow-2xl backdrop-blur-xl border ${msg.role === 'user' 
                ? 'bg-gradient-to-r from-blue-600 via-purple-600 to-blue-700 text-white border-blue-500/50' 
                : 'bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-emerald-600/10 text-white border-emerald-500/30'
              }`}>
                <p className="text-base leading-relaxed whitespace-pre-wrap font-mono bg-gradient-to-r from-emerald-400 via-white to-teal-400 bg-clip-text text-transparent drop-shadow-lg">
                  {msg.content}
                </p>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="flex gap-4 p-6 bg-black/40 backdrop-blur-xl border-t border-emerald-500/20 rounded-3xl">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          className="flex-1 p-5 bg-black/50 border border-emerald-500/30 rounded-2xl focus:outline-none focus:ring-4 focus:ring-emerald-500/30 focus:border-emerald-500/50 text-white placeholder-gray-400 text-lg font-medium backdrop-blur-xl transition-all"
          placeholder="Paste JSON data like [{'name':'Sales','value':1000}] or ask questions..."
        />
        <button 
          onClick={handleSend}
          disabled={!input.trim()}
          className="p-5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-2xl hover:from-emerald-700 hover:to-teal-700 disabled:from-gray-600 disabled:to-gray-700 shadow-xl hover:shadow-emerald-500/50 transition-all duration-300 flex items-center group"
        >
          <Send size={24} className="group-hover:rotate-12 transition-transform" />
        </button>
      </div>
    </div>
  );
};
