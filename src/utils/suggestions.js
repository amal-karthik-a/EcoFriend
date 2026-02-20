export function generateSuggestions(data, scoreData) {
  const suggestions = [];
  const { 
    // Frontend
    jsSize, imgSize, scriptsCount, lazyLoading, codeSplitting, modernImages, treeShaking, videoAutoplay, customFontsCount,
    // Infrastructure
    infrastructures = [],
    // Backend
    hasDatabase, nPlusOneQueries, chattyApis, heavyCronJobs, algorithmEfficiency,
    hasMemoization, hasDebouncing,
    // Network
    usesCDN, cacheStrategy,
    // Device
    hasDarkMode, complexDom, usesAIModels, renderingComplexity,
    // Snippets
    capturedSnippets = { algorithmEfficiency: [], renderingComplexity: [], heavyCronJobs: [], chattyApis: [] }
  } = data;

  const totalScore = scoreData.totalScore;
  const isExcellent = totalScore >= 90;

  // Helper to add suggestions or tips
  const addEntry = (config) => {
    // If score is excellent and it's an improvement suggestion, downgrade to a "Tip" or skip
    if (isExcellent && config.type !== 'success' && config.type !== 'info') {
      // Don't clutter excellent scores with "Fixes" unless they are critical
      if (config.type === 'critical') {
         suggestions.push({ ...config, type: 'tip', title: `Efficiency Tip: ${config.title}` });
      }
      return;
    }
    suggestions.push(config);
  };

  // ==========================================
  // 1. FRONTEND
  // ==========================================
  const totalMB = (jsSize + imgSize) / 1024;
  if (totalMB > 1.5) {
    addEntry({
      category: 'Frontend', type: 'warning', title: 'Bundle Size Optimization',
      text: `Your payload is ${totalMB.toFixed(2)} MB. Reducing this will lower the energy required for every page load.`,
      userCode: null,
      improvedCode: `// Use dynamic imports to split code\nconst HeavyComponent = React.lazy(() => import('./HeavyComponent'));`,
      deduction: "-4 to -8 points based on size"
    });
  }

  if (scriptsCount > 5) {
    addEntry({
      category: 'Frontend', type: 'critical', title: 'Script Consolidation',
      text: `Detected ${scriptsCount} scripts. Third-party scripts are major energy consumers.`,
      userCode: null,
      improvedCode: `<!-- Use a single bundle or partytown to offload scripts -->\n<script type="text/partytown" src="..."></script>`,
      deduction: "-2 points"
    });
  }

  // ==========================================
  // 2. BACKEND & LOGIC
  // ==========================================
  if (algorithmEfficiency === 'inefficient') {
    const snippet = capturedSnippets.algorithmEfficiency[0];
    addEntry({
      category: 'Algorithm', type: 'critical', title: 'O(n³) Loop Optimization',
      text: 'Computational complexity directly translates to CPU heat and power consumption.',
      userCode: snippet ? snippet.snippet : null,
      improvedCode: `// Use a Map for O(1) lookups instead of nested loops\nconst map = new Map(data.map(i => [i.id, i]));\nitems.forEach(item => {\n  const related = map.get(item.refId);\n});`,
      deduction: "-5 points"
    });
  }

  if (!hasMemoization && (renderingComplexity === 'complex' || totalScore < 95)) {
    addEntry({
      category: 'React', type: 'warning', title: 'Missing Memoization',
      text: 'Unnecessary re-renders consume client-side energy. memo, useMemo, and useCallback mitigate this.',
      userCode: null,
      improvedCode: `const StableComponent = React.memo(({ data }) => {\n  return <div>{data}</div>;\n});`,
      deduction: "Potential +2 Green Bonus missing"
    });
  }

  if (!hasDebouncing && (chattyApis || totalScore < 95)) {
    addEntry({
      category: 'Logic', type: 'info', title: 'Incorporate Debouncing',
      text: 'Rapid-fire events (like search inputs) should be debounced to prevent redundant API calls.',
      userCode: null,
      improvedCode: `useEffect(() => {\n  const timer = setTimeout(() => { fetchData(query) }, 500);\n  return () => clearTimeout(timer);\n}, [query]);`,
      deduction: "Potential +2 Green Bonus missing"
    });
  }

  // ==========================================
  // 3. INFRASTRUCTURE 
  // ==========================================
  infrastructures.forEach(infra => {
    if (infra.energySource === 'coal' || infra.region === 'us-east-1') {
      addEntry({
        category: 'Cloud', type: 'critical', title: 'Dirty Energy Source',
        text: `Provider in ${infra.region} uses high-CO2 energy.`,
        userCode: `Region: ${infra.region}\nEnergy: ${infra.energySource}`,
        improvedCode: `Region: eu-north-1\nEnergy: renewable`,
        deduction: "-6 to -10 points"
      });
    }
  });

  // SUCCESS STATE
  if (isExcellent && suggestions.length === 0) {
    suggestions.push({
      category: 'Success', type: 'success', title: 'Eco-Standard Achieved',
      text: 'Your code adheres to maximum efficiency patterns. No improvements required.',
      userCode: null,
      improvedCode: null,
      deduction: "0 points (Optimal)"
    });
  }

  return suggestions;
}
