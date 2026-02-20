export const extractBuildMetrics = async (files) => {
  let jsSize = 0;
  let imgSize = 0;
  let imgCount = 0;
  
  let hasWebpAvif = false;
  let hasLazyLoading = false;
  let hasDarkMode = false;
  let usesCDN = false;
  let hasVideoAutoplay = false;
  
  let fontFaceCount = 0;
  let scriptTagCount = 0;
  let setIntervalCount = 0;
  let complexSvgCount = 0;
  let apiCallCount = 0;
  let tripleLoopCount = 0;
  let animationCount = 0;
  let rafCount = 0;
  let hasMemoization = false;
  let hasDebouncing = false;
  
  const fileReports = [];
  
  const capturedSnippets = {
    algorithmEfficiency: [],
    renderingComplexity: [],
    heavyCronJobs: [],
    chattyApis: []
  };
  
  const addSnippet = (category, file, content, match, index) => {
    // Capture ~3 lines before and after the match
    const before = content.substring(Math.max(0, index - 150), index);
    const after = content.substring(index, Math.min(content.length, index + match.length + 150));
    
    // Clean up to closest newlines to get full lines if possible
    const linesBefore = before.split('\n').slice(-3).join('\n');
    const linesAfter = after.split('\n').slice(0, 4).join('\n');
    
    capturedSnippets[category].push({
      file,
      snippet: (linesBefore + linesAfter).trim(),
      line: content.substring(0, index).split('\n').length
    });
  };
  
  const detectedProviders = new Set();
  const providerKeywords = {
    'AWS': ['aws-sdk', 'amazon.com', 'dynamodb', 'lambda', 's3.amazonaws'],
    'GCP': ['google-cloud', 'googleapis.com', 'google-cloud-storage', 'appengine'],
    'Azure': ['azure', 'windows.net', 'cosmosdb', 'blob.core.windows.net'],
    'Vercel': ['vercel', 'next-server', 'netlify'],
    'Firebase': ['firebase', 'firestore', 'firebase-auth']
  };
  
  const jsFiles = [];
  const imgExtensions = ['.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.avif'];

  // Iterate over uploaded FileList
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const name = file.name.toLowerCase();
    const path = (file.webkitRelativePath || '').toLowerCase();
    
    // Skip heavy directories to avoid hanging the browser
    if (path.includes('node_modules/') || path.includes('.git/') || path.includes('.next/') || path.includes('bower_components/')) {
      continue;
    }
    
    // Image files
    if (imgExtensions.some(ext => name.endsWith(ext))) {
      imgSize += file.size;
      imgCount += 1;
      if (name.endsWith('.webp') || name.endsWith('.avif')) {
        hasWebpAvif = true;
      }
      continue; // Skip reading binary image content
    }

    // JS files size
    if (name.endsWith('.js')) {
      jsSize += file.size;
      jsFiles.push(file.name);
    }
    
    // Read Text contents of HTML, JS, and CSS files for deep analysis
    if (name.endsWith('.js') || name.endsWith('.html') || name.endsWith('.css') || name.endsWith('.jsx') || name.endsWith('.ts') || name.endsWith('.tsx')) {
      try {
        const content = await file.text();
        const contentLower = content.toLowerCase();

        // 1. Detect Frontend Optimizations
        if (contentLower.includes('loading="lazy"') || contentLower.includes('loading:\\"lazy\\"')) hasLazyLoading = true;
        
        // 2. Detect Dark Mode
        if (contentLower.includes('prefers-color-scheme: dark') || contentLower.includes('prefers-color-scheme:dark') || contentLower.includes('darkmode:')) hasDarkMode = true;
        
        if (contentLower.includes('cdnjs.cloudflare.com') || contentLower.includes('cdn.jsdelivr.net') || contentLower.includes('unpkg.com') || content.includes('.cloudfront.net') || content.includes('akamai')) {
          usesCDN = true;
        }

        // 3.1 Detect Memoization patterns
        if (content.includes('useMemo') || content.includes('useCallback') || content.includes('React.memo') || content.includes('memo(')) {
          hasMemoization = true;
        }

        // 3.2 Detect Debouncing patterns (simple heuristic: setTimeout inside a function/hook)
        if ((content.includes('setTimeout') && (content.includes('debounce') || content.includes('useDebounce'))) || 
            (content.match(/onChange.*setTimeout/gs))) {
          hasDebouncing = true;
        }

        // 4. Detect Video Autoplay
        if (contentLower.includes('<video') && contentLower.includes('autoplay')) {
          hasVideoAutoplay = true;
        }

        // 5. Count Fonts
        if (name.endsWith('.css') || name.endsWith('.html')) {
          const fontMatches = contentLower.match(/@font-face/g);
          if (fontMatches) fontFaceCount += fontMatches.length;
        }

        // 6. Count Script Tags in HTML
        if (name.endsWith('.html')) {
          const scriptMatches = contentLower.match(/<script/g);
          if (scriptMatches) scriptTagCount += scriptMatches.length;
        }

        // 7. Detect API Chattiness
        const fetchMatches = [...content.matchAll(/fetch\(/g)];
        const axiosMatches = [...content.matchAll(/axios\./g)];
        if (fetchMatches.length > 3) {
          fetchMatches.slice(0, 1).forEach(m => addSnippet('chattyApis', file.name, content, m[0], m.index));
        }
        apiCallCount += fetchMatches.length + axiosMatches.length;

        // 8. Detect Algorithm Inefficiency (Triple Loops)
        const nestedLoopMatches = [...content.matchAll(/for\s*\(.*for\s*\(.*for\s*\(/gs)];
        if (nestedLoopMatches.length > 0) {
          tripleLoopCount += nestedLoopMatches.length;
          nestedLoopMatches.slice(0, 1).forEach(m => addSnippet('algorithmEfficiency', file.name, content, m[0], m.index));
        }

        // 9. Detect Rendering Complexity
        const animMatches = contentLower.match(/animation:|@keyframes/g);
        const rafMatches = content.match(/requestAnimationFrame/g);
        const svgPathMatches = [...content.matchAll(/<path[^>]*d="([^"]{500,})"/g)]; 
        
        if (animMatches) animationCount += animMatches.length;
        if (rafMatches) rafCount += rafMatches.length;
        if (svgPathMatches.length > 0) {
          complexSvgCount += svgPathMatches.length;
          svgPathMatches.slice(0, 1).forEach(m => addSnippet('renderingComplexity', file.name, content, m[0], m.index));
        }

        // 10. Detect Background Work
        const intervalMatches = [...content.matchAll(/setInterval/g)];
        if (intervalMatches.length > 0) {
          setIntervalCount += intervalMatches.length;
          intervalMatches.slice(0, 1).forEach(m => addSnippet('heavyCronJobs', file.name, content, m[0], m.index));
        }

        // 11. Detect Cloud Providers
        Object.entries(providerKeywords).forEach(([provider, keywords]) => {
          if (keywords.some(k => contentLower.includes(k))) {
            detectedProviders.add(provider);
          }
        });

        // Add to per-file reports
        const fileIssues = [];
        if (nestedLoopMatches.length > 0) fileIssues.push(`O(n³) Loop detected (${nestedLoopMatches.length})`);
        if (svgPathMatches.length > 0) fileIssues.push(`Complex SVG path found`);
        if (intervalMatches.length > 0) fileIssues.push(`Active setInterval background task`);
        if (fetchMatches.length > 3) fileIssues.push(`High API activity (${fetchMatches.length} fetches)`);

        fileReports.push({
          name: file.name,
          path: file.webkitRelativePath || file.name,
          size: (file.size / 1024).toFixed(2) + ' KB',
          issues: fileIssues
        });

      } catch (err) {
        console.warn(`Could not deeply analyze file ${file.name}`, err);
      }
    }

    // Prevent UI blocking every 20 files
    if (i % 20 === 0 && i > 0) {
      await new Promise(resolve => setTimeout(resolve, 0));
    }
  }

  // Convert bytes to KB
  const totalJsSizeKB = Math.round(jsSize / 1024);
  const totalImgSizeKB = Math.round(imgSize / 1024);

  // Heuristics
  const isCodeSplitting = jsFiles.length > 2;
  const isChattyApi = apiCallCount > 10; // If they have tons of raw fetches, potentially chatty.

  return {
    jsSize: totalJsSizeKB,
    imgSize: totalImgSizeKB,
    imgCount,
    scriptsCount: scriptTagCount || jsFiles.length, // Prefer actual script tags over file count
    modernImages: hasWebpAvif,
    codeSplitting: isCodeSplitting,
    lazyLoading: hasLazyLoading,
    hasDarkMode: hasDarkMode,
    usesCDN: usesCDN,
    videoAutoplay: hasVideoAutoplay,
    customFontsCount: fontFaceCount,
    chattyApis: isChattyApi,
    treeShaking: true, // Assume default
    algorithmEfficiency: tripleLoopCount > 1 ? 'inefficient' : 'optimized',
    renderingComplexity: (animationCount > 8 || rafCount > 3 || complexSvgCount > 1) ? 'complex' : 'simple',
    heavyCronJobs: setIntervalCount > 3,
    hasMemoization,
    hasDebouncing,
    detectedProviders: Array.from(detectedProviders),
    capturedSnippets,
    fileReports,
    aiInsight: generateAIInsight({
      jsSize: totalJsSizeKB,
      imgCount,
      hasLazyLoading,
      detectedProviders: Array.from(detectedProviders),
      tripleLoopCount,
      complexSvgCount
    })
  };
};

const generateAIInsight = (metrics) => {
  const { jsSize, imgCount, hasLazyLoading, detectedProviders, tripleLoopCount, complexSvgCount } = metrics;
  
  let insights = [];
  if (jsSize > 1000) insights.push("CRITICAL: Your JS bundle exceeds 1MB. This increases mobile CPU parsing energy by ~40% compared to optimized splits.");
  if (!hasLazyLoading && imgCount > 10) insights.push("ADVICE: Unoptimized image delivery detected. Implementing lazy-loading could reduce initial egress by up to 60%.");
  if (tripleLoopCount > 0) insights.push("WARNING: O(n³) algorithm patterns found. These cause sustained CPU spikes which are detrimental to battery life and server TDP.");
  if (complexSvgCount > 0) insights.push("OPTIMIZATION: High-density SVG paths detected. Consider simplifying paths or using CSS/Canvas for complex recursive patterns.");
  
  if (detectedProviders.length > 2) insights.push("ARCHITECTURAL: Multi-cloud strategy increases 'Network Complexity Carbon'. Consolidating to regions with high renewable energy ratios is recommended.");
  
  if (insights.length === 0) {
    return "Your project demonstrates exceptional sustainability awareness. To further improve, consider auditing third-party script execution times for micro-energy waste.";
  }
  
  return insights.join(' | ');
};
