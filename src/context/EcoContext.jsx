import { createContext, useContext, useState } from 'react';

const EcoContext = createContext();

export function useEco() {
  return useContext(EcoContext);
}

export function EcoProvider({ children }) {
  const [buildData, setBuildData] = useState({
    // General
    projectName: '',
    monthlyVisits: 1000,
    
    // Frontend (Payload)
    jsSize: 0, 
    imgSize: 0,
    imgCount: 0,
    scriptsCount: 0,
    lazyLoading: false,
    codeSplitting: false,
    modernImages: false,
    treeShaking: false,
    videoAutoplay: false,
    customFontsCount: 1,
    
    // Infrastructure (Array for Multi-Cloud/No-Cloud)
    infrastructures: [
      {
        id: crypto.randomUUID(),
        provider: 'AWS',   
        region: 'us-east-1', 
        architecture: 'serverless', 
        hasDatabase: false,
        energySource: 'mixed',
        efficiency: 'medium'
      }
    ],
    
    // Backend (Code Level)
    nPlusOneQueries: false,
    chattyApis: false,
    heavyCronJobs: false,
    algorithmEfficiency: 'optimized', // 'optimized', 'inefficient'
    
    // Network
    usesCDN: false,
    cacheStrategy: 'none', // 'none', 'basic', 'aggressive'
    
    // Device & Extraneous
    hasDarkMode: false,
    complexDom: false,
    usesAIModels: false,
    renderingComplexity: 'simple', // 'simple', 'complex'
    
    // Extra Sustainability Factors
    dataTransferGB: 50, // Monthly egress
    buildTimeMinutes: 5, // CI/CD build duration
    
    // Captured Snippets for Contextual Suggestions
    capturedSnippets: {
      algorithmEfficiency: [], // Array of { file, snippet, line }
      renderingComplexity: [],
      heavyCronJobs: [],
      chattyApis: []
    },
    
    // Detailed File Analysis Reports
    fileReports: [], // Array of { name, path, size, issues: [] }
    aiInsight: ''
  });

  const [hasTested, setHasTested] = useState(false);

  return (
    <EcoContext.Provider value={{ buildData, setBuildData, hasTested, setHasTested }}>
      {children}
    </EcoContext.Provider>
  );
}
