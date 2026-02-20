// 5-Pillar Sustainability Scoring Engine
export function calculateGreenScore(data) {
  const {
    // General
    monthlyVisits = 1000,
    
    // Frontend (Payload)
    jsSize = 0, 
    imgSize = 0,
    imgCount = 0,
    scriptsCount = 0,
    lazyLoading = false,
    codeSplitting = false,
    modernImages = false,
    treeShaking = false,
    videoAutoplay = false,
    customFontsCount = 1,
    
    // Infrastructure Array
    infrastructures = [],

    // Backend (Code Level)
    nPlusOneQueries = false,
    chattyApis = false,
    heavyCronJobs = false,
    algorithmEfficiency = 'optimized',
    
    // Network
    usesCDN = false,
    cacheStrategy = 'none', 
    
    // Device & Extraneous
    hasDarkMode = false,
    complexDom = false,
    usesAIModels = false,
    renderingComplexity = 'simple'
  } = data || {}; 
  
  // ---------------------------------------------------------
  // 1. FRONTEND PILLAR (Max 20 Points)
  // ---------------------------------------------------------
  let frontendScore = 20;
  
  const totalMB = (jsSize + imgSize) / 1024;
  if (totalMB > 3) frontendScore -= 8;
  else if (totalMB > 1.5) frontendScore -= 4;
  else if (totalMB > 0.5) frontendScore -= 2;

  if (!lazyLoading) frontendScore -= 2;
  if (!codeSplitting) frontendScore -= 2;
  if (!modernImages) frontendScore -= 2;
  if (!treeShaking) frontendScore -= 1;
  if (videoAutoplay) frontendScore -= 4; 
  if (customFontsCount > 2) frontendScore -= 2;
  if (scriptsCount > 3) frontendScore -= 2;

  frontendScore = Math.max(0, frontendScore);

  // ---------------------------------------------------------
  // 2. BACKEND & DATABASE PILLAR (Max 20 Points)
  // ---------------------------------------------------------
  let backendScore = 20;
  
  // Only penalize if issue exists
  if (nPlusOneQueries) backendScore -= 7; 
  if (chattyApis) backendScore -= 6;
  if (heavyCronJobs) backendScore -= 7; 
  if (algorithmEfficiency === 'inefficient') backendScore -= 5;
  
  // [NEW] Green Rewards for modern optimizations
  if (data.hasMemoization) backendScore = Math.min(20, backendScore + 2);
  if (data.hasDebouncing) backendScore = Math.min(20, backendScore + 2);
  
  backendScore = Math.max(0, backendScore);

  // ---------------------------------------------------------
  // 3. HOSTING & CLOUD PILLAR (Max 20 Points)
  // ---------------------------------------------------------
  let hostingScore = 20;
  let infrastructureMultiplier = 1.0;

  if (infrastructures.length > 0) {
    let totalInfrastructureScore = 0;
    let totalMultiplier = 0;

    infrastructures.forEach(infra => {
      let infraScore = 20;
      let infraMult = 1.0;

      // Region Carbon Intensity
      if (infra.region.includes('us-east-1') || infra.region.includes('ap-south-1')) {
        infraScore -= 6;
        infraMult *= 1.5;
      } else if (infra.region.includes('eu-north-1') || infra.region.includes('eu-west-1')) {
        infraMult *= 0.8;
      } else {
        infraScore -= 3;
        infraMult *= 1.2;
      }

      // Energy source override
      if (infra.energySource === 'coal') {
        infraScore -= 10;
        infraMult *= 2.5;
      } else if (infra.energySource === 'gas') {
        infraScore -= 5;
        infraMult *= 1.8;
      } else if (infra.energySource === 'renewable') {
        infraScore += 2;
        infraMult *= 0.1;
      }

      // Architecture Efficiency
      if (infra.architecture === 'vms') {
        infraScore -= 6;
        infraMult *= 1.4;
      } else if (infra.architecture === 'containers') {
        infraScore -= 3;
        infraMult *= 1.2;
      } else if (infra.architecture === 'serverless') {
        infraMult *= 0.9;
      }

      if (infra.efficiency === 'low') {
        infraScore -= 4;
        infraMult *= 1.3;
      } else if (infra.efficiency === 'high') {
        infraScore += 1;
        infraMult *= 0.8;
      }

      totalInfrastructureScore += Math.max(0, Math.min(20, infraScore));
      totalMultiplier += infraMult;
    });

    hostingScore = totalInfrastructureScore / infrastructures.length;
    infrastructureMultiplier = totalMultiplier / infrastructures.length;
  } else {
    // No cloud infrastructure - cleaner than worst cloud but worse than renewable
    hostingScore = 20;
    infrastructureMultiplier = 0.5;
  }

  hostingScore = Math.max(0, Math.min(20, hostingScore));

  // ---------------------------------------------------------
  // 4. NETWORK & TRANSFER PILLAR (Max 20 Points)
  // ---------------------------------------------------------
  let networkScore = 20;
  
  if (!usesCDN) networkScore -= 8; 
  
  if (cacheStrategy === 'none') networkScore -= 10;
  else if (cacheStrategy === 'basic') networkScore -= 4;
  else if (cacheStrategy === 'aggressive') networkScore -= 0;

  networkScore = Math.max(0, networkScore);

  // ---------------------------------------------------------
  // 5. DEVICE & USER IMPACT PILLAR (Max 20 Points)
  // ---------------------------------------------------------
  let deviceScore = 20;

  if (!hasDarkMode) deviceScore -= 5; 
  if (complexDom || renderingComplexity === 'complex') deviceScore -= 5; 
  if (usesAIModels) deviceScore -= 10; 
  
  deviceScore = Math.max(0, deviceScore);

  // ---------------------------------------------------------
  // AGGREGATE TOTAL & CARBON CALCULATION
  // ---------------------------------------------------------
  const totalScore = Math.min(100, Math.round(frontendScore + backendScore + hostingScore + networkScore + deviceScore));

  const baseCarbonPerMB = 0.2; // grams
  let multiplier = infrastructureMultiplier;

  // 1. Network Hops Factor (Based on distance from average user - assumed US for baseline)
  const primaryRegion = infrastructures.length > 0 ? infrastructures[0].region : 'local';
  if (primaryRegion.includes('ap-')) multiplier *= 2.0; // Asia to US
  else if (primaryRegion.includes('eu-')) multiplier *= 1.4; // EU to US
  else if (primaryRegion === 'local') multiplier *= 0.5; // No network overhead

  if (cacheStrategy === 'aggressive') multiplier *= 0.4;
  if (usesCDN) multiplier *= 0.8;
  if (usesAIModels) multiplier *= 3.0; 
  if (videoAutoplay) multiplier *= 1.5;
  if (algorithmEfficiency === 'inefficient') multiplier *= 1.3;
  if (renderingComplexity === 'complex') multiplier *= 1.2;

  const adjustedMB = Math.max(totalMB, 0.1); 
  const carbonPerLoad = (adjustedMB * baseCarbonPerMB * multiplier) + (scriptsCount * 0.1); // 0.1g per script for DOM parsing energy
  
  // Extra monthly factors
  const carbonMonthlyTransfer = (data.dataTransferGB || 0) * 0.5; // 0.5g per GB
  const carbonMonthlyBuild = (data.buildTimeMinutes || 0) * 10; // 10g per build-minute (server intensity)
  
  const carbonMonthly = (carbonPerLoad * monthlyVisits) + carbonMonthlyTransfer + carbonMonthlyBuild;

  let label = "Critical";
  if (totalScore >= 85) label = "Excellent";
  else if (totalScore >= 70) label = "Good";
  else if (totalScore >= 50) label = "Moderate";
  else if (totalScore >= 30) label = "Poor";

  return {
    totalScore,
    label,
    breakdown: {
      frontend: Math.round(frontendScore),
      backend: Math.round(backendScore),
      hosting: Math.round(hostingScore),
      network: Math.round(networkScore),
      device: Math.round(deviceScore)
    },
    carbon: {
      totalMB: parseFloat(adjustedMB.toFixed(2)),
      perLoadData: parseFloat(carbonPerLoad.toFixed(4)),
      monthlyData: parseFloat(carbonMonthly.toFixed(2))
    }
  };
}
