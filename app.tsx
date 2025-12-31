import { ChatInterface } from "./components/ChatInterface"

function App() {
  const enterpriseData = [
    {name: "Revenue", value: 125000},
    {name: "Profit", value: 25000},
    {name: "Users", value: 12500},
    {name: "Churn", value: 3.2},
    {name: "ARPU", value: 10.50}
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-emerald-900 overflow-hidden">
      <div className="fixed inset-0 opacity-20">
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-emerald-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
        <div className="absolute top-1/2 right-1/4 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse" style={{animationDelay: '2s'}}></div>
        <div className="absolute bottom-1/4 left-1/2 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse" style={{animationDelay: '4s'}}></div>
      </div>

      <div className="relative z-10 h-screen flex flex-col">
        <header className="px-8 pt-8 pb-4 border-b border-emerald-500/20">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-4 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl shadow-2xl">
                <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <h1 className="text-4xl md:text-5xl font-black bg-gradient-to-r from-emerald-400 via-white to-teal-400 bg-clip-text text-transparent drop-shadow-2xl">
                  InsightFlow AI
                </h1>
                <p className="text-emerald-300 font-medium text-lg">Enterprise Analytics Platform</p>
              </div>
            </div>
            <span className="px-4 py-2 bg-black/50 backdrop-blur-sm rounded-xl border border-emerald-500/30 text-sm text-emerald-300">
              Live Data
            </span>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-8">
          <div className="w-full max-w-6xl">
            <ChatInterface dataset={enterpriseData} onClose={() => {}} />
          </div>
        </main>
      </div>
    </div>
  )
}

export default App
