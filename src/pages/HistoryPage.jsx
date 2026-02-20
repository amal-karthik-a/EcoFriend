import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useEco } from '../context/EcoContext';
import { db } from '../config/firebase';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { History, ArrowRight, Server, Globe } from 'lucide-react';
import { format } from 'date-fns';

export default function HistoryPage() {
  const { currentUser } = useAuth();
  const { setBuildData, setHasTested } = useEco();
  const navigate = useNavigate();
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchHistory() {
      if (!currentUser) return;
      try {
        const q = query(
          collection(db, 'analyses'), 
          where('userId', '==', currentUser.uid)
        );
        const querySnapshot = await getDocs(q);
        const results = [];
        querySnapshot.forEach((doc) => {
          results.push({ id: doc.id, ...doc.data() });
        });
        
        // Sort in-memory to avoid missing index error
        results.sort((a, b) => {
          const timeA = a.createdAt?.seconds || 0;
          const timeB = b.createdAt?.seconds || 0;
          return timeB - timeA;
        });
        
        setAnalyses(results);
      } catch (err) {
        console.error("Error fetching history:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchHistory();
  }, [currentUser]);

  const loadPastAnalysis = (data) => {
    // Restore the strict payload structure back into context
    setBuildData({
      projectName: data.projectName,
      jsSize: data.jsSize,
      imgSize: data.imgSize,
      imgCount: data.imgCount,
      scriptsCount: data.scriptsCount,
      lazyLoading: data.lazyLoading,
      codeSplitting: data.codeSplitting,
      modernImages: data.modernImages,
      treeShaking: data.treeShaking,
      cloudProvider: data.cloudProvider || 'AWS',
      cloudRegion: data.cloudRegion || 'us-east-1',
      cloudArch: data.cloudArch || 'serverless',
      hasDatabase: data.hasDatabase || false,
      serverEnergySource: data.serverEnergySource || 'mixed',
      serverEfficiency: data.serverEfficiency || 'medium',
      nPlusOneQueries: data.nPlusOneQueries || false,
      chattyApis: data.chattyApis || false,
      heavyCronJobs: data.heavyCronJobs || false,
      algorithmEfficiency: data.algorithmEfficiency || 'optimized',
      usesCDN: data.usesCDN || false,
      cacheStrategy: data.cacheStrategy || 'none',
      hasDarkMode: data.hasDarkMode || false,
      complexDom: data.complexDom || false,
      usesAIModels: data.usesAIModels || false,
      renderingComplexity: data.renderingComplexity || 'simple',
      infrastructures: data.infrastructures || [],
      capturedSnippets: data.capturedSnippets || { algorithmEfficiency: [], renderingComplexity: [], heavyCronJobs: [], chattyApis: [] },
      fileReports: data.fileReports || [],
      aiInsight: data.aiInsight || '',
      dataTransferGB: data.dataTransferGB || 50,
      buildTimeMinutes: data.buildTimeMinutes || 5
    });
    setHasTested(true);
    navigate('/results');
  };

  if (loading) {
    return <div className="text-center mt-20 text-slate-400">Loading your history...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      
      <div className="flex items-center gap-3 border-b border-white/10 pb-6">
        <div className="w-12 h-12 rounded-xl bg-teal-500/20 flex items-center justify-center">
          <History className="w-6 h-6 text-teal-400" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Analysis History</h1>
          <p className="text-slate-400 mt-1">Review your past deployments and suggestions.</p>
        </div>
      </div>

      <div className="glass-panel p-2">
        {analyses.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
             No analyses found. Run your first analysis to see it here!
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {analyses.map(item => (
              <div 
                key={item.id} 
                onClick={() => loadPastAnalysis(item)}
                className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-800/50 cursor-pointer transition-colors group first:rounded-t-xl last:rounded-b-xl"
              >
                <div className="space-y-1">
                  <h3 className="font-bold text-lg text-white group-hover:text-teal-400 transition-colors">
                    {item.projectName || 'Unnamed Project'}
                  </h3>
                  <div className="flex items-center gap-4 text-xs text-slate-400 font-medium">
                    <span className="flex items-center gap-1"><Globe className="w-3 h-3"/> {format(item.createdAt.toDate(), 'PPP')}</span>
                    <span className="flex items-center gap-1">
                      <Server className="w-3 h-3"/> 
                      {item.infrastructures?.length > 0 
                        ? `${item.infrastructures[0].provider} (${item.infrastructures[0].region}) ${item.infrastructures.length > 1 ? `+${item.infrastructures.length - 1} more` : ''}`
                        : 'No Cloud'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div className="text-center">
                    <div className="text-xs uppercase tracking-wider text-slate-500 font-bold mb-1">Score</div>
                    <div className={`text-2xl font-black ${item.finalScore >= 70 ? 'text-teal-400' : item.finalScore >= 50 ? 'text-yellow-400' : 'text-red-400'}`}>
                      {item.finalScore}
                    </div>
                  </div>
                  
                  <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity translate-x-4 group-hover:translate-x-0">
                    <ArrowRight className="w-5 h-5 text-teal-400" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
