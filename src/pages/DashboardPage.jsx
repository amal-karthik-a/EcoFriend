import { useState, useEffect } from 'react';
import { useEco } from '../context/EcoContext';
import { calculateGreenScore } from '../utils/calculator';
import { generateSuggestions } from '../utils/suggestions';
import { calculateCloudImpact } from '../utils/cloudCalculator';
import { Navigate, Link } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';
import { ArrowLeft, AlertTriangle, Info, CheckCircle2, Leaf, Cloud, Server, Cpu, Database, FileCode2, Activity, Zap } from 'lucide-react';

import Prism from 'prismjs';
import 'prismjs/themes/prism-twilight.css'; // dark theme for code blocks
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-jsx';
import 'prismjs/components/prism-markup';

export default function DashboardPage() {
  const { buildData, hasTested } = useEco();
  const [activeTab, setActiveTab] = useState('frontend'); // 'frontend', 'cloud', or 'reports'
  const [copiedIndex, setCopiedIndex] = useState(null);

  useEffect(() => {
    // Re-highlight code blocks when suggestions change
    Prism.highlightAll();
  }, [activeTab, buildData]);

  const handleCopy = (code, index) => {
    navigator.clipboard.writeText(code);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  if (!hasTested) {
    return <Navigate to="/" replace />;
  }

  // Calculate generic front-end score
  const scoreData = calculateGreenScore(buildData);
  const suggestions = generateSuggestions(buildData, scoreData);

  // Calculate cloud footprint
  const cloudData = calculateCloudImpact(buildData);

  // Chart Data for the 5 Pillars (20 points each)
  const chartData = [
    { name: 'Frontend', value: scoreData.breakdown.frontend, fill: '#34d399' },
    { name: 'Backend', value: scoreData.breakdown.backend, fill: '#a78bfa' },
    { name: 'Hosting', value: scoreData.breakdown.hosting, fill: '#818cf8' },
    { name: 'Network', value: scoreData.breakdown.network, fill: '#38bdf8' },
    { name: 'Device', value: scoreData.breakdown.device, fill: '#f472b6' }
  ];

  const getScoreColor = (score) => {
    if (score >= 85) return 'text-emerald-400';
    if (score >= 70) return 'text-teal-400';
    if (score >= 50) return 'text-yellow-400';
    if (score >= 30) return 'text-orange-400';
    return 'text-red-500';
  };

  const activeSuggestions = activeTab === 'frontend' 
    ? suggestions 
    : activeTab === 'cloud' 
      ? cloudData.suggestions 
      : [];

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in slide-in-from-bottom-8 duration-700">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold eco-gradient-text tracking-tight">Full-Stack Sustainability Analysis</h1>
          <p className="text-slate-400 mt-1">Project: <span className="text-white font-medium">{buildData.projectName || 'Unnamed Project'}</span></p>
        </div>
        <Link to="/" className="flex items-center justify-center gap-2 text-slate-400 hover:text-white transition-colors bg-slate-800/50 px-4 py-2 rounded-full border border-white/5 hover:border-white/20">
          <ArrowLeft className="w-4 h-4" /> Recalculate
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/10">
        <button 
          onClick={() => setActiveTab('frontend')}
          className={`px-8 py-4 font-bold text-lg flex items-center gap-2 transition-colors relative ${activeTab === 'frontend' ? 'text-teal-400' : 'text-slate-400 hover:text-white'}`}
        >
          <Leaf className="w-5 h-5" /> Frontend Payload
          {activeTab === 'frontend' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-teal-400 shadow-[0_0_10px_rgba(45,212,191,0.5)]"></span>}
        </button>
        <button 
          onClick={() => setActiveTab('cloud')}
          className={`px-8 py-4 font-bold text-lg flex items-center gap-2 transition-colors relative ${buildData.infrastructures.length === 0 ? 'hidden' : activeTab === 'cloud' ? 'text-indigo-400' : 'text-slate-400 hover:text-white'}`}
        >
          <Cloud className="w-5 h-5" /> Cloud Infrastructure
          {activeTab === 'cloud' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-indigo-400 shadow-[0_0_10px_rgba(129,140,248,0.5)]"></span>}
        </button>
        <button 
          onClick={() => setActiveTab('reports')}
          className={`px-8 py-4 font-bold text-lg flex items-center gap-2 transition-colors relative ${activeTab === 'reports' ? 'text-teal-400' : 'text-slate-400 hover:text-white'}`}
        >
          <FileCode2 className="w-5 h-5" /> File Reports
          {activeTab === 'reports' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-teal-400 shadow-[0_0_10px_rgba(45,212,191,0.5)]"></span>}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Score Card Column */}
        <div className="lg:col-span-1 space-y-8">
          
          {/* Circular Score Display */}
          <div className="glass-panel p-8 text-center relative overflow-hidden flex flex-col items-center justify-center h-[320px]">
            <div className={`absolute inset-0 bg-gradient-to-br ${activeTab === 'frontend' ? 'from-teal-500/10 to-transparent' : 'from-indigo-500/10 to-transparent'}`}></div>
            <h2 className="text-sm uppercase tracking-widest text-slate-400 mb-4 z-10">
              {activeTab === 'frontend' ? 'Frontend Green Score' : activeTab === 'cloud' ? 'Cloud Efficiency Score' : 'Overall Sustainability Score'}
            </h2>
            <div className={`text-8xl font-black tracking-tighter z-10 drop-shadow-2xl ${getScoreColor(activeTab === 'frontend' ? scoreData.totalScore : activeTab === 'cloud' ? cloudData.score : scoreData.totalScore)}`}>
              {activeTab === 'frontend' ? scoreData.totalScore : activeTab === 'cloud' ? cloudData.score : scoreData.totalScore}
            </div>
            {activeTab === 'frontend' && (
              <div className="mt-4 inline-flex items-center gap-2 bg-slate-900/50 px-4 py-1.5 rounded-full border border-white/10 z-10">
                <span className="w-2 h-2 rounded-full bg-current" style={{ color: getScoreColor(scoreData.totalScore) }}></span>
                <span className="font-semibold">{scoreData.label}</span>
              </div>
            )}
            {activeTab === 'cloud' && (
              <div className="mt-4 inline-flex items-center gap-2 bg-slate-900/50 px-4 py-1.5 rounded-full border border-white/10 z-10">
                <span className="text-xs text-slate-400">Carbon Index:</span>
                <span className="font-mono text-indigo-300 font-bold">{cloudData.rawCarbonIndex}</span>
              </div>
            )}
          </div>

          {/* Metric Summary Card */}
          {activeTab === 'frontend' ? (
            <div className="glass-panel p-6 border-emerald-500/20 bg-emerald-950/20 relative overflow-hidden">
              <Cloud className="absolute -right-4 -bottom-4 w-24 h-24 text-emerald-500/10" />
              <h3 className="text-lg font-bold flex items-center gap-2 mb-4">
                <Leaf className="w-5 h-5 text-emerald-400" /> 
                Payload Carbon Footprint
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-end border-b border-white/10 pb-2">
                  <span className="text-slate-400 text-sm">Estimated Total Payload</span>
                  <span className="font-mono text-lg">{scoreData.carbon.totalMB} MB</span>
                </div>
                <div className="flex justify-between items-end border-b border-white/10 pb-2">
                  <span className="text-slate-400 text-sm">CO₂ per Page Load</span>
                  <span className="font-mono text-lg text-emerald-400">{scoreData.carbon.perLoadData}g</span>
                </div>
                <div className="flex justify-between items-end border-b border-white/10 pb-2">
                   <div className="flex flex-col">
                      <span className="text-slate-400 text-sm italic">Monthly Egress ({buildData.dataTransferGB}GB)</span>
                      <span className="text-slate-400 text-sm italic">Build Intensity ({buildData.buildTimeMinutes}m)</span>
                   </div>
                   <div className="text-right">
                      <p className="text-xs text-slate-500">Fixed Overhead</p>
                      <p className="font-mono text-emerald-400">+{(buildData.dataTransferGB * 0.5 + buildData.buildTimeMinutes * 10).toFixed(1)}g</p>
                   </div>
                </div>
                <div className="flex justify-between items-end">
                  <span className="text-slate-400 text-sm leading-tight">Total Estimated<br/>Monthly CO₂</span>
                  <span className="font-mono text-xl text-emerald-400 font-bold">{scoreData.carbon.monthlyData.toFixed(2)}g</span>
                </div>
              </div>
            </div>
          ) : activeTab === 'cloud' ? (
             <div className="glass-panel p-6 border-indigo-500/20 bg-indigo-950/20 relative overflow-hidden">
              <Server className="absolute -right-4 -bottom-4 w-24 h-24 text-indigo-500/10" />
              <h3 className="text-lg font-bold flex items-center gap-2 mb-4">
                <Database className="w-5 h-5 text-indigo-400" /> 
                Cloud Infrastructure
              </h3>
              <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
                {buildData.infrastructures.map((infra, idx) => (
                  <div key={infra.id} className="p-4 rounded-lg bg-indigo-900/20 border border-indigo-500/10 space-y-2 last:mb-0 mb-4">
                    <div className="flex justify-between items-center border-b border-white/5 pb-2 mb-2">
                      <span className="font-bold text-indigo-300 uppercase text-xs">Provider #{idx + 1}</span>
                      <span className="bg-indigo-500/20 text-indigo-200 text-[10px] px-2 py-0.5 rounded-full font-bold">{infra.provider}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-[10px] text-indigo-200/50 uppercase">Region</p>
                        <p className="text-xs font-mono">{infra.region}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-indigo-200/50 uppercase">Arch</p>
                        <p className="text-xs capitalize">{infra.architecture}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-indigo-200/50 uppercase">Energy</p>
                        <p className="text-xs capitalize text-teal-400">{infra.energySource}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-indigo-200/50 uppercase">Efficiency</p>
                        <p className="text-xs capitalize">{infra.efficiency}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="glass-panel p-6 border-teal-500/20 bg-teal-950/10 relative overflow-hidden">
              <Leaf className="absolute -right-4 -bottom-4 w-24 h-24 text-teal-500/10" />
              <h3 className="text-lg font-bold flex items-center gap-2 mb-4 text-teal-400">
                <Info className="w-5 h-5" /> 
                Sustainability Tip
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed italic">
                "The greenest request is the one that is never made. Use aggressive caching and edge computing to minimize data travel."
              </p>
            </div>
          )}
          
          {/* AI Insights Card */}
          {buildData.aiInsight && (
            <div className="glass-panel p-6 border-purple-500/20 bg-purple-950/10 relative overflow-hidden">
              <Zap className="absolute -right-4 -bottom-4 w-24 h-24 text-purple-500/10" />
              <h3 className="text-lg font-bold flex items-center gap-2 mb-4 text-purple-300">
                <Activity className="w-5 h-5" /> 
                AI Sustainability Intelligence
              </h3>
              <div className="bg-slate-900/60 p-4 rounded-xl border border-purple-500/30">
                <p className="text-sm text-slate-200 leading-relaxed italic">
                   "{buildData.aiInsight}"
                </p>
                <div className="mt-3 flex items-center gap-2 text-[10px] text-purple-400 uppercase tracking-widest font-bold">
                   <div className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse"></div>
                   Neuronal Pattern Analysis Active
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Breakdown & Suggestions Column */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Interactive Top Panel (Chart or Diagram) */}
          <div className="glass-panel p-6 h-[320px] flex flex-col">
            <h3 className="font-bold text-lg mb-4">
              {activeTab === 'frontend' ? 'Score Breakdown (Max 100)' : 'Grid Intensity Warning'}
            </h3>
            
            {activeTab === 'frontend' ? (
              <div className="flex-grow">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={70}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} className="drop-shadow-lg outline-none" style={{ outline: 'none' }} />
                      ))}
                    </Pie>
                    <RechartsTooltip 
                      contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                      itemStyle={{ color: '#fff' }}
                    />
                    <Legend verticalAlign="bottom" height={36}/>
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : activeTab === 'cloud' ? (
              <div className="flex-grow flex items-center justify-center p-8 bg-slate-900/50 rounded-xl border border-indigo-500/20">
                <div className="text-center space-y-4">
                  <Cpu className="w-16 h-16 text-indigo-500/50 mx-auto" />
                  <p className="text-slate-300 max-w-md">
                    Cloud servers consume continuous power. Data centers in the US and Asia rely more on fossil fuels, whereas European centers (like Stockholm) run mostly on renewable hydro/wind power. Migrating workloads reduces impact by up to 80%.
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex-grow flex items-center justify-center p-8 bg-slate-900/50 rounded-xl border border-teal-500/20">
                <div className="text-center space-y-4">
                  <Activity className="w-16 h-16 text-teal-500/50 mx-auto" />
                  <p className="text-slate-300 max-w-md">
                    Individual file analysis helps identify specific code patterns that contribute to high CPU or network utilization.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="glass-panel p-6">
            {activeTab === 'reports' ? (
              <>
                <h3 className="font-bold text-lg mb-6 flex items-center gap-2">
                  Detailed File Analysis
                  <span className="bg-slate-800 text-xs px-2 py-1 rounded-full text-slate-300">{buildData.fileReports?.length || 0} Scanned</span>
                </h3>
                <div className="space-y-4 max-h-[800px] overflow-y-auto pr-2 custom-scrollbar">
                   {(!buildData.fileReports || buildData.fileReports.length === 0) ? (
                     <div className="p-12 text-center text-slate-400 border border-dashed border-slate-700 rounded-xl">
                       No detailed file reports available. This data is only generated during a folder scan.
                     </div>
                   ) : (
                     <div className="grid grid-cols-1 gap-4">
                       {buildData.fileReports.slice(0, 50).map((report, idx) => (
                         <div key={idx} className="p-4 rounded-xl border border-white/5 bg-slate-900/40 hover:bg-slate-800/40 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4">
                           <div className="flex items-center gap-4">
                              <div className={`p-3 rounded-lg ${report.issues.length > 0 ? 'bg-red-500/10 text-red-400' : 'bg-teal-500/10 text-teal-400'}`}>
                                <FileCode2 className="w-6 h-6" />
                              </div>
                              <div>
                                <h4 className="font-bold text-white mb-0.5">{report.name}</h4>
                                <p className="text-xs text-slate-500 truncate max-w-[250px]">{report.path}</p>
                              </div>
                           </div>
                           <div className="flex items-center gap-6">
                              <div className="text-right">
                                <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-1">Size</p>
                                <p className="font-mono text-sm text-teal-300">{report.size}</p>
                              </div>
                              {report.issues.length > 0 && (
                                <div className="text-right">
                                   <p className="text-[10px] text-red-400 uppercase tracking-widest mb-1">Issues</p>
                                   <div className="flex -space-x-2">
                                     {report.issues.map((issue, i) => (
                                       <span key={i} title={issue} className="w-5 h-5 rounded-full bg-red-500 border-2 border-slate-900 flex items-center justify-center text-[10px] text-white">!</span>
                                     ))}
                                   </div>
                                </div>
                              )}
                           </div>
                         </div>
                       ))}
                       {buildData.fileReports.length > 50 && (
                         <div className="p-4 text-center text-slate-500 text-xs italic">
                           Showing first 50 files. Total {buildData.fileReports.length} files scanned.
                         </div>
                       )}
                     </div>
                   )}
                </div>
              </>
            ) : (
              <>
                <h3 className="font-bold text-lg mb-6 flex items-center gap-2">
                  Actionable Suggestions
                  <span className="bg-slate-800 text-xs px-2 py-1 rounded-full text-slate-300">{activeSuggestions.length} Found</span>
                </h3>
                
                {activeSuggestions.length === 0 ? (
                  <div className="text-center py-8 text-slate-400">
                    <CheckCircle2 className={`w-12 h-12 mx-auto mb-3 opacity-50 ${activeTab === 'frontend' ? 'text-emerald-500' : 'text-indigo-500'}`} />
                    No major issues found. Great job!
                  </div>
                ) : (
                  <div className="space-y-6 max-h-[800px] overflow-y-auto pr-2 custom-scrollbar">
                    {activeSuggestions.map((sug, idx) => (
                      <div key={idx} className={`p-6 rounded-2xl border transition-all
                        ${sug.type === 'critical' ? 'bg-red-500/5 border-red-500/20' : 
                          sug.type === 'warning' ? 'bg-orange-500/5 border-orange-500/20' : 
                          sug.type === 'success' ? 'bg-emerald-500/5 border-emerald-500/20' :
                          sug.type === 'tip' ? 'bg-teal-500/5 border-teal-500/20' :
                          'bg-blue-500/5 border-blue-500/20'}`}
                      >
                        
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex items-center gap-3">
                             <div className={`p-2 rounded-lg ${
                               sug.type === 'critical' ? 'bg-red-500/20 text-red-400' : 
                               sug.type === 'tip' ? 'bg-teal-500/20 text-teal-400' :
                               'bg-indigo-500/20 text-indigo-400'
                             }`}>
                               {sug.category === 'Frontend' ? <FileCode2 className="w-5 h-5" /> : 
                                sug.category === 'Cloud' ? <Cloud className="w-5 h-5" /> : 
                                <Activity className="w-5 h-5" />}
                             </div>
                             <div>
                               <h4 className="font-bold text-white">{sug.title}</h4>
                               <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">{sug.category}</p>
                             </div>
                          </div>
                          {sug.deduction && (
                            <div className="px-3 py-1 bg-slate-800 rounded-full border border-white/5 text-[10px] font-mono text-slate-400">
                               Deduction: {sug.deduction}
                            </div>
                          )}
                        </div>

                        <p className="text-sm text-slate-300 mb-6 leading-relaxed">
                          {sug.text}
                        </p>

                        {(sug.userCode || sug.improvedCode) && (
                          <div className="space-y-4">
                            {sug.userCode && (
                              <div className="space-y-2">
                                <p className="text-[10px] uppercase text-red-400/70 font-bold ml-1">Current Code</p>
                                <div className="rounded-xl overflow-hidden border border-red-500/20 bg-[#141414]">
                                  <pre className="text-xs p-4 overflow-x-auto !m-0 !bg-transparent"><code className="language-javascript">{sug.userCode}</code></pre>
                                </div>
                              </div>
                            )}
                            {sug.improvedCode && (
                              <div className="space-y-2">
                                <p className="text-[10px] uppercase text-emerald-400/70 font-bold ml-1">Sustainable Alternative</p>
                                <div className="rounded-xl overflow-hidden border border-emerald-500/20 bg-[#141414]">
                                  <pre className="text-xs p-4 overflow-x-auto !m-0 !bg-transparent"><code className="language-javascript">{sug.improvedCode}</code></pre>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
