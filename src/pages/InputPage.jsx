import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEco } from '../context/EcoContext';
import { useAuth } from '../context/AuthContext';
import { extractBuildMetrics } from '../utils/fileAnalyzer';
import { calculateGreenScore } from '../utils/calculator';
import { db } from '../config/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { Calculator, FileCode2, Image as ImageIcon, Zap, Settings, Globe, UploadCloud, Server, Database, Network, Smartphone, Activity, Leaf, Plus, Trash2 } from 'lucide-react';

export default function InputPage() {
  const { buildData, setBuildData, setHasTested } = useEco();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [activeTab, setActiveTab] = useState('auto'); // 'auto' or 'manual'
  const [isSaving, setIsSaving] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setBuildData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : type === 'number' ? Number(value) : value
    }));
  };

  const handleInfrastructureChange = (id, field, value) => {
    setBuildData(prev => ({
      ...prev,
      infrastructures: prev.infrastructures.map(infra => 
        infra.id === id ? { ...infra, [field]: value } : infra
      )
    }));
  };

  const addInfrastructure = () => {
    setBuildData(prev => ({
      ...prev,
      infrastructures: [
        ...prev.infrastructures,
        {
          id: crypto.randomUUID(),
          provider: 'AWS',
          region: 'us-east-1',
          architecture: 'serverless',
          hasDatabase: false,
          energySource: 'mixed',
          efficiency: 'medium'
        }
      ]
    }));
  };

  const removeInfrastructure = (id) => {
    setBuildData(prev => ({
      ...prev,
      infrastructures: prev.infrastructures.filter(infra => infra.id !== id)
    }));
  };

  const handleFolderUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    // Extract project name from the first file's relative path (e.g., "my-project/dist/index.html")
    const firstPath = files[0].webkitRelativePath || files[0].name;
    const extractedProjectName = firstPath.split('/')[0] || 'My Project';

    setIsAnalyzing(true);
    try {
      const metrics = await extractBuildMetrics(files);
      
      // Map detected providers to infrastructure objects
      const discoveredInfrastructures = metrics.detectedProviders.map(provider => ({
        id: crypto.randomUUID(),
        provider: provider,
        region: 'us-east-1',
        architecture: 'serverless',
        hasDatabase: false,
        energySource: 'mixed',
        efficiency: 'medium'
      }));

      setBuildData(prev => ({
        ...prev,
        projectName: extractedProjectName,
        jsSize: metrics.jsSize,
        imgSize: metrics.imgSize,
        imgCount: metrics.imgCount,
        scriptsCount: metrics.scriptsCount,
        modernImages: metrics.modernImages,
        codeSplitting: metrics.codeSplitting,
        lazyLoading: metrics.lazyLoading,
        hasDarkMode: metrics.hasDarkMode,
        usesCDN: metrics.usesCDN,
        videoAutoplay: metrics.videoAutoplay,
        customFontsCount: metrics.customFontsCount,
        chattyApis: metrics.chattyApis,
        algorithmEfficiency: metrics.algorithmEfficiency,
        renderingComplexity: metrics.renderingComplexity,
        heavyCronJobs: metrics.heavyCronJobs,
        infrastructures: discoveredInfrastructures.length > 0 ? discoveredInfrastructures : prev.infrastructures,
        fileReports: metrics.fileReports,
        aiInsight: metrics.aiInsight
      }));
      setActiveTab('manual');
    } catch (err) {
      console.error("Failed to parse folder", err);
      alert("Failed to analyze directory. Make sure it's a valid build folder.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const calculateScore = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setHasTested(true);

    try {
      // If user is logged in, silently save their analysis to Firestore
      if (currentUser) {
        // We only generate the core score just for saving the summary number to DB
        const scoreData = calculateGreenScore(buildData);
        
        await addDoc(collection(db, 'analyses'), {
          userId: currentUser.uid,
          projectName: buildData.projectName || 'Unnamed Project',
          finalScore: scoreData.totalScore,
          
          // Frontend
          jsSize: buildData.jsSize,
          imgSize: buildData.imgSize,
          imgCount: buildData.imgCount,
          scriptsCount: buildData.scriptsCount,
          lazyLoading: buildData.lazyLoading,
          codeSplitting: buildData.codeSplitting,
          modernImages: buildData.modernImages,
          treeShaking: buildData.treeShaking,
          videoAutoplay: buildData.videoAutoplay,
          customFontsCount: buildData.customFontsCount,
          
          // Backend
          nPlusOneQueries: buildData.nPlusOneQueries,
          chattyApis: buildData.chattyApis,
          heavyCronJobs: buildData.heavyCronJobs,
          algorithmEfficiency: buildData.algorithmEfficiency,
          
          // Network
          usesCDN: buildData.usesCDN,
          cacheStrategy: buildData.cacheStrategy,
          
          // Device
          hasDarkMode: buildData.hasDarkMode,
          complexDom: buildData.complexDom,
          usesAIModels: buildData.usesAIModels,
          renderingComplexity: buildData.renderingComplexity,
          
          // Infrastructure
          infrastructures: buildData.infrastructures,
          
          // Debug/Snippets/AI
          capturedSnippets: buildData.capturedSnippets,
          fileReports: buildData.fileReports,
          aiInsight: buildData.aiInsight,
          
          // Extra factors
          dataTransferGB: buildData.dataTransferGB,
          buildTimeMinutes: buildData.buildTimeMinutes,
          
          createdAt: serverTimestamp()
        });
      }
    } catch (err) {
      console.error("Failed to save history: ", err);
    } finally {
      setIsSaving(false);
      navigate('/results');
    }
  };

  if (isAnalyzing) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-500">
        <div className="relative w-32 h-32 mb-8">
          <div className="absolute inset-0 border-4 border-slate-800 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-teal-500 rounded-full border-t-transparent animate-spin"></div>
          <Leaf className="absolute inset-0 m-auto w-10 h-10 text-teal-400 animate-pulse" />
        </div>
        <h2 className="text-3xl font-bold eco-gradient-text tracking-tight animate-pulse">Deep Scanning Build Files...</h2>
        <p className="text-slate-400 mt-4 max-w-md text-center">
          Searching for frontend payloads, network API calls, unoptimized images, and dark mode triggers.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full px-4 xl:px-8 mx-auto space-y-8 animate-in fade-in zoom-in duration-500">
      <div className="text-center space-y-4">
        <h1 className="text-5xl font-extrabold tracking-tight eco-gradient-text">Analyze Your Build</h1>
        <p className="text-lg text-[var(--color-eco-muted)] max-w-2xl mx-auto">
          Upload your `dist` folder to automatically calculate your environmental footprint, or enter the data manually. Include cloud configuration for a full-stack sustainability rating.
        </p>
      </div>

      <div className="flex justify-center mb-8">
        <div className="bg-slate-900 p-1 flex rounded-xl border border-white/10">
          <button 
            type="button"
            onClick={() => setActiveTab('auto')}
            className={`px-6 py-2 rounded-lg text-sm font-semibold transition-colors ${activeTab === 'auto' ? 'bg-teal-500/20 text-teal-300' : 'text-slate-400 hover:text-white'}`}
          >
            Auto Scan Folder
          </button>
          <button 
            type="button"
            onClick={() => setActiveTab('manual')}
            className={`px-6 py-2 rounded-lg text-sm font-semibold transition-colors ${activeTab === 'manual' ? 'bg-teal-500/20 text-teal-300' : 'text-slate-400 hover:text-white'}`}
          >
            Manual Entry
          </button>
        </div>
      </div>

      {activeTab === 'auto' && (
        <div className="glass-panel max-w-4xl mx-auto p-12 text-center border-dashed border-2 hover:border-teal-500/50 transition-colors cursor-pointer group" onClick={() => fileInputRef.current?.click()}>
          <UploadCloud className="w-16 h-16 text-slate-600 group-hover:text-teal-400 mx-auto mb-4 transition-colors" />
          <h3 className="text-2xl font-bold mb-2">Upload Build Directory</h3>
          <p className="text-slate-400 mb-6">Select your Vite `dist`, React `build`, or Next.js `out` folder.</p>
          <input 
            type="file" 
            webkitdirectory="true" 
            directory="true"
            multiple 
            ref={fileInputRef}
            onChange={handleFolderUpload}
            className="hidden" 
          />
          <button className="bg-teal-500 hover:bg-teal-400 text-slate-900 font-bold py-3 px-8 rounded-full transition-colors">
            Select Folder
          </button>
          <p className="text-xs text-slate-500 mt-4 flex items-center justify-center gap-1">
            <Settings className="w-3 h-3" /> Processed locally in your browser. No files are uploaded to our servers.
          </p>
        </div>
      )}

      {activeTab === 'manual' && (
        <form onSubmit={calculateScore} className="glass-panel p-8 md:p-12 space-y-10">
          
          {/* Project Details */}
          <section className="space-y-6">
            <div className="flex items-center gap-3 border-b border-white/10 pb-4">
              <Globe className="w-6 h-6 text-teal-400" />
              <h2 className="text-2xl font-bold">Project Details</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium mb-2 text-slate-300">Project Name</label>
                <input 
                  type="text" 
                  name="projectName" 
                  value={buildData.projectName} 
                  onChange={handleInputChange}
                  placeholder="e.g. My Awesome Web App"
                  required
                  className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[var(--color-eco-neon)] transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2 text-slate-300">Estimated Monthly Visits</label>
                <input 
                  type="number" 
                  name="monthlyVisits" 
                  value={buildData.monthlyVisits} 
                  onChange={handleInputChange}
                  min="1"
                  required
                  className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[var(--color-eco-neon)] transition-all font-mono"
                />
              </div>
            </div>
          </section>

          {/* Cloud Infrastructure */}
          <section className="space-y-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <Server className="w-6 h-6 text-indigo-400" />
                <h2 className="text-2xl font-bold">Cloud & Infrastructure</h2>
              </div>
              <button 
                type="button"
                onClick={addInfrastructure}
                className="flex items-center gap-2 bg-indigo-500/20 hover:bg-indigo-500/40 text-indigo-300 px-4 py-2 rounded-lg text-sm font-bold transition-all"
              >
                <Plus className="w-4 h-4" /> Add Provider
              </button>
            </div>

            {buildData.infrastructures.length === 0 ? (
              <div className="p-8 text-center border border-dashed border-slate-700 rounded-xl text-slate-500">
                No cloud infrastructure added. If the project runs on-premise or local hardware, you can leave this empty.
              </div>
            ) : (
              <div className="space-y-6">
                {buildData.infrastructures.map((infra, index) => (
                  <div key={infra.id} className="relative p-6 rounded-xl border border-slate-700 bg-slate-900/40 space-y-6 animate-in slide-in-from-right-2 duration-300">
                    <div className="absolute -top-3 left-4 px-3 py-1 bg-slate-800 border border-slate-700 rounded-full text-xs font-bold text-indigo-300 uppercase tracking-widest">
                      Provider #{index + 1}
                    </div>
                    <button 
                      type="button"
                      onClick={() => removeInfrastructure(infra.id)}
                      className="absolute top-4 right-4 text-slate-500 hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pt-2">
                      <div>
                        <label className="block text-sm font-medium mb-2 text-slate-300">Provider</label>
                        <select 
                          value={infra.provider} 
                          onChange={(e) => handleInfrastructureChange(infra.id, 'provider', e.target.value)}
                          className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-mono"
                        >
                          <option value="AWS">AWS</option>
                          <option value="GCP">Google Cloud</option>
                          <option value="Azure">Azure</option>
                          <option value="Vercel">Vercel / Netlify</option>
                          <option value="Firebase">Firebase</option>
                          <option value="DigitalOcean">DigitalOcean</option>
                          <option value="On-Premise">On-Premise / Local</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2 text-slate-300">Region</label>
                        <select 
                          value={infra.region} 
                          onChange={(e) => handleInfrastructureChange(infra.id, 'region', e.target.value)}
                          className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-mono"
                        >
                          <option value="us-east-1">US East (N. Virginia) [Fossil]</option>
                          <option value="us-west-1">US West (California)</option>
                          <option value="eu-west-1">EU (Ireland) [Wind]</option>
                          <option value="eu-north-1">EU (Stockholm) [Hydro]</option>
                          <option value="ap-south-1">AP (Mumbai) [Coal]</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2 text-slate-300">Architecture</label>
                        <select 
                          value={infra.architecture} 
                          onChange={(e) => handleInfrastructureChange(infra.id, 'architecture', e.target.value)}
                          className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-mono"
                        >
                          <option value="serverless">Serverless (Lambda/Edge)</option>
                          <option value="containers">Containers (ECS/K8s)</option>
                          <option value="vms">Virtual Machines (EC2/Droplets)</option>
                        </select>
                      </div>
                      <div className="flex flex-col justify-end pb-1">
                        <label className="flex items-center gap-2 cursor-pointer p-3 border border-slate-700 rounded-lg bg-slate-900/50 hover:bg-slate-800 transition-colors">
                          <input 
                            type="checkbox" 
                            checked={infra.hasDatabase} 
                            onChange={(e) => handleInfrastructureChange(infra.id, 'hasDatabase', e.target.checked)}
                            className="w-5 h-5 rounded text-indigo-500 focus:ring-indigo-500 bg-slate-800 border-slate-600" 
                          />
                          <span className="text-sm font-medium text-slate-300">Requires Database</span>
                        </label>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium mb-2 text-slate-300">Energy Source</label>
                        <select 
                          value={infra.energySource} 
                          onChange={(e) => handleInfrastructureChange(infra.id, 'energySource', e.target.value)}
                          className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-mono"
                        >
                          <option value="coal">Coal (High CO2)</option>
                          <option value="gas">Natural Gas (Medium CO2)</option>
                          <option value="mixed">Mixed Grid</option>
                          <option value="renewable">100% Renewable (Green)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2 text-slate-300">Hardware Efficiency</label>
                        <select 
                          value={infra.efficiency} 
                          onChange={(e) => handleInfrastructureChange(infra.id, 'efficiency', e.target.value)}
                          className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-mono"
                        >
                          <option value="low">Legacy / Over-provisioned (Low)</option>
                          <option value="medium">Optimized Standard (Medium)</option>
                          <option value="high">Modern Energy-Efficient (High)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Advanced Architecture Accordion */}
          <details className="group border border-slate-700/50 rounded-xl overflow-hidden bg-slate-900/20">
            <summary className="p-6 cursor-pointer font-bold text-xl flex items-center justify-between hover:bg-slate-800/40 transition-colors list-none">
              <div className="flex items-center gap-3">
                <Settings className="w-6 h-6 text-indigo-400" />
                Advanced Architecture Settings
              </div>
              <span className="text-sm font-normal text-slate-400 uppercase tracking-widest group-open:hidden">Expand</span>
              <span className="text-sm font-normal text-slate-400 uppercase tracking-widest hidden group-open:block">Collapse</span>
            </summary>
            
            <div className="p-6 md:p-10 space-y-10 border-t border-white/10 relative">
              {/* Backend & Server */}
              <section className="space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-white/10 pb-4">
                  <div className="flex items-center gap-3">
                    <Database className="w-6 h-6 text-purple-400" />
                    <h2 className="text-2xl font-bold">Backend & Database</h2>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { id: 'nPlusOneQueries', label: 'Eager Loads Relationships (Prevents N+1)' },
                    { id: 'chattyApis', label: 'Batch/GraphQL APIs (Reduces chattiness)' },
                    { id: 'heavyCronJobs', label: 'Background loops / Polling (No idle sleep)' },
                  ].map(practice => (
                    <label key={practice.id} className="flex items-center gap-4 p-4 rounded-xl border border-slate-700 bg-slate-900/30 cursor-pointer hover:bg-slate-800/50 transition-colors">
                      <input
                        type="checkbox"
                        name={practice.id}
                        checked={buildData[practice.id]}
                        onChange={handleInputChange}
                        className="w-5 h-5 rounded-md text-purple-500 focus:ring-purple-500 focus:ring-offset-slate-900 bg-slate-800 border-slate-600"
                      />
                      <span className="text-sm font-medium text-slate-300">{practice.label}</span>
                    </label>
                  ))}
                </div>
                <div className="mt-4">
                  <label className="block text-sm font-medium mb-2 text-slate-300">Algorithm Efficiency</label>
                  <select name="algorithmEfficiency" value={buildData.algorithmEfficiency} onChange={handleInputChange} className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all font-mono">
                    <option value="optimized">Highly Optimized (Low CPU)</option>
                    <option value="inefficient">Heavy Nesting / Inefficient (High CPU)</option>
                  </select>
                </div>
              </section>

              {/* Network & Content Delivery */}
              <section className="space-y-6">
                <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                  <Network className="w-6 h-6 text-sky-400" />
                  <h2 className="text-2xl font-bold">Network & Caching</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2 text-slate-300">Caching Strategy</label>
                    <select name="cacheStrategy" value={buildData.cacheStrategy} onChange={handleInputChange} className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all font-mono">
                      <option value="none">No Caching (Every request hits origin)</option>
                      <option value="basic">Basic (Short TTL, Browser Caching)</option>
                      <option value="aggressive">Aggressive (Redis, Long TTL, Immutable)</option>
                    </select>
                  </div>
                  <div className="flex flex-col justify-end pb-3 text-left">
                     <label className="flex items-center gap-2 cursor-pointer p-4 border border-slate-700 rounded-lg bg-slate-900/50 hover:bg-slate-800 transition-colors">
                      <input type="checkbox" name="usesCDN" checked={buildData.usesCDN} onChange={handleInputChange} className="w-5 h-5 rounded text-sky-500 focus:ring-sky-500 bg-slate-800 border-slate-600" />
                      <span className="text-sm font-medium text-slate-300">Uses Global Edge CDN (e.g. Cloudflare)</span>
                    </label>
                  </div>
                </div>
              </section>

              {/* Monthly Energy Overhead */}
              <section className="space-y-6">
                <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                  <Activity className="w-6 h-6 text-orange-400" />
                  <h2 className="text-2xl font-bold">Monthly Energy Overhead</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2 text-slate-300">Est. Data Transfer (GB / month)</label>
                    <input 
                      type="number" 
                      name="dataTransferGB" 
                      min="0"
                      value={buildData.dataTransferGB} 
                      onChange={handleInputChange}
                      className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all font-mono"
                    />
                    <p className="text-[10px] text-slate-500 mt-2 italic">Estimates carbon from internet-wide network routing.</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2 text-slate-300">Total Build Duration (Minutes / month)</label>
                    <input 
                      type="number" 
                      name="buildTimeMinutes" 
                      min="0"
                      value={buildData.buildTimeMinutes} 
                      onChange={handleInputChange}
                      className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all font-mono"
                    />
                    <p className="text-[10px] text-slate-500 mt-2 italic">Carbon spikes during CI/CD server build & test loops.</p>
                  </div>
                </div>
              </section>

              {/* Assets & Dependencies */}
              <section className="space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-white/10 pb-4">
                  <div className="flex items-center gap-3">
                    <FileCode2 className="w-6 h-6 text-teal-400" />
                    <h2 className="text-2xl font-bold">Build Assets</h2>
                  </div>
                  <span className="text-xs text-slate-400 mt-2 md:mt-0 italic bg-slate-800/40 px-3 py-1 rounded-full border border-slate-700/50">Ensure Auto-Parsed metrics look correct</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2 text-slate-300">Total JS Bundle Size (KB)</label>
                    <input 
                      type="number" 
                      name="jsSize" 
                      min="0"
                      value={buildData.jsSize} 
                      onChange={handleInputChange}
                      required
                      className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[var(--color-eco-neon)] transition-all font-mono font-bold text-teal-300"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2 text-slate-300">Third-Party Scripts Count</label>
                    <input 
                      type="number" 
                      name="scriptsCount" 
                      min="0"
                      value={buildData.scriptsCount} 
                      onChange={handleInputChange}
                      required
                      className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[var(--color-eco-neon)] transition-all font-mono font-bold text-teal-300"
                    />
                  </div>
                </div>
              </section>

              {/* Media */}
              <section className="space-y-6">
                <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                  <ImageIcon className="w-6 h-6 text-teal-400" />
                  <h2 className="text-2xl font-bold">Media</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2 text-slate-300">Total Image Size (KB)</label>
                    <input 
                      type="number" 
                      name="imgSize" 
                      min="0"
                      value={buildData.imgSize} 
                      onChange={handleInputChange}
                      required
                      className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[var(--color-eco-neon)] transition-all font-mono font-bold text-teal-300"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2 text-slate-300">Total Number of Images</label>
                    <input 
                      type="number" 
                      name="imgCount" 
                      min="0"
                      value={buildData.imgCount} 
                      onChange={handleInputChange}
                      required
                      className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[var(--color-eco-neon)] transition-all font-mono font-bold text-teal-300"
                    />
                  </div>
                </div>
              </section>

              {/* Optimizations */}
              <section className="space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-white/10 pb-4">
                  <div className="flex items-center gap-3">
                    <Zap className="w-6 h-6 text-teal-400" />
                    <h2 className="text-2xl font-bold">Frontend Optimization Practices</h2>
                  </div>
                  <span className="text-xs text-slate-400 mt-2 md:mt-0 italic bg-slate-800/40 px-3 py-1 rounded-full border border-slate-700/50">Cannot be fully auto-parsed</span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-medium mb-2 text-slate-300">Number of Custom Web Fonts</label>
                    <input 
                      type="number" 
                      name="customFontsCount" 
                      min="0"
                      value={buildData.customFontsCount} 
                      onChange={handleInputChange}
                      required
                      className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all font-mono"
                    />
                  </div>
                  <div className="flex flex-col justify-end pb-3 text-left">
                     <label className="flex items-center gap-2 cursor-pointer p-4 border border-slate-700 rounded-lg bg-slate-900/50 hover:bg-slate-800 transition-colors">
                      <input type="checkbox" name="videoAutoplay" checked={buildData.videoAutoplay} onChange={handleInputChange} className="w-5 h-5 rounded text-teal-500 focus:ring-teal-500 bg-slate-800 border-slate-600" />
                      <span className="text-sm font-medium text-slate-300">Autoplay Video Backgrounds / Ads</span>
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { id: 'lazyLoading', label: 'Lazy Loading Enabled' },
                    { id: 'codeSplitting', label: 'Code Splitting Enabled' },
                    { id: 'modernImages', label: 'Modern Image Formats (WebP, AVIF)' },
                    { id: 'treeShaking', label: 'Tree Shaking Enabled' },
                  ].map(practice => (
                    <label key={practice.id} className="flex items-center gap-4 p-4 rounded-xl border border-slate-700 bg-slate-900/30 cursor-pointer hover:bg-slate-800/50 transition-colors">
                      <input
                        type="checkbox"
                        name={practice.id}
                        checked={buildData[practice.id]}
                        onChange={handleInputChange}
                        className="w-5 h-5 rounded-md text-[var(--color-eco-neon)] focus:ring-[var(--color-eco-neon)] focus:ring-offset-slate-900 bg-slate-800 border-slate-600"
                      />
                      <span className="text-sm font-medium text-slate-300">{practice.label}</span>
                    </label>
                  ))}
                </div>
              </section>

              {/* User Device & Extraneous Impact */}
              <section className="space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-white/10 pb-4">
                  <div className="flex items-center gap-3">
                    <Smartphone className="w-6 h-6 text-pink-400" />
                    <h2 className="text-2xl font-bold">Device & Extraneous Impact</h2>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { id: 'hasDarkMode', label: 'Dark Mode Support (Saves OLED Battery)' },
                    { id: 'complexDom', label: 'Complex DOM / Heavy Animations (High CPU)' },
                    { id: 'usesAIModels', label: 'Uses On-Device or Cloud AI inference (High compute)' },
                  ].map(practice => (
                    <label key={practice.id} className="flex items-center gap-4 p-4 rounded-xl border border-slate-700 bg-slate-900/30 cursor-pointer hover:bg-slate-800/50 transition-colors">
                      <input
                        type="checkbox"
                        name={practice.id}
                        checked={buildData[practice.id]}
                        onChange={handleInputChange}
                        className="w-5 h-5 rounded-md text-pink-500 focus:ring-pink-500 focus:ring-offset-slate-900 bg-slate-800 border-slate-600"
                      />
                      <span className="text-sm font-medium text-slate-300">{practice.label}</span>
                    </label>
                  ))}
                </div>

                <div className="mt-4">
                  <label className="block text-sm font-medium mb-2 text-slate-300">Rendering Complexity</label>
                  <select name="renderingComplexity" value={buildData.renderingComplexity} onChange={handleInputChange} className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-pink-500 transition-all font-mono">
                    <option value="simple">Clean / Static UI (Simple)</option>
                    <option value="complex">Heavy Animations / SVG Paths (Complex)</option>
                  </select>
                </div>
              </section>
            </div>
          </details>

          <div className="pt-6">
            <button 
              type="submit"
              disabled={isSaving}
              className={`w-full relative group overflow-hidden rounded-xl p-[2px] transition-all ${isSaving ? 'opacity-70 grayscale' : ''}`}
            >
              <span className="absolute inset-0 bg-gradient-to-r from-teal-500 via-indigo-500 to-teal-500 rounded-xl opacity-70 group-hover:opacity-100 transition-opacity blur-sm"></span>
              <div className="relative px-8 py-4 bg-slate-900 rounded-[10px] flex justify-center items-center gap-3 group-hover:bg-slate-800/50 transition-colors">
                <Calculator className="w-5 h-5 text-[var(--color-eco-neon)]" />
                <span className="text-lg font-bold text-white tracking-wide">
                  {isSaving ? 'Saving Analysis...' : 'Generate Full-Stack Green Score'}
                </span>
              </div>
            </button>
          </div>

        </form>
      )}
    </div>
  );
}
