// Cloud Grid Carbon Intensity (grams CO2 per kWh estimate)
const gridCarbonIntensity = {
  'us-east-1': 380, // Heavy fossil fuels
  'us-west-1': 220, // Better renewables
  'eu-west-1': 45,  // Ireland (Wind)
  'eu-north-1': 10, // Sweden (Hydro/Nuclear - very clean)
  'ap-south-1': 700 // India (Heavy coal)
};

// Architecture multiplier constants
const architectureMultipliers = {
  'serverless': 0.8,    // Best: Scales to zero
  'containers': 1.0,    // Baseline
  'vms': 1.5            // Worst: Always on idle waste
};

export const calculateCloudImpact = (data) => {
  const { infrastructures = [] } = data;
  
  if (infrastructures.length === 0) {
    return {
      score: 100,
      rawCarbonIndex: 0,
      suggestions: [{
        category: 'Hosting',
        type: 'success',
        text: 'Your project does not depend on cloud infrastructure, minimizing hosting-related carbon emissions.'
      }]
    };
  }

  let totalIndex = 0;
  const allSuggestions = [];

  infrastructures.forEach(infra => {
    const { region, architecture, hasDatabase, provider } = infra;
    const baseGridIntensity = gridCarbonIntensity[region] || 300;
    const archMultiplier = architectureMultipliers[architecture] || 1.0;
    const dbMultiplier = hasDatabase ? 1.4 : 1.0;

    const rawCarbonIndex = baseGridIntensity * archMultiplier * dbMultiplier;
    totalIndex += rawCarbonIndex;

    // Suggestions per provider
    if (baseGridIntensity > 200) {
      allSuggestions.push({
        category: `Hosting (${provider})`,
        type: 'critical',
        text: `The ${provider} region (${region}) relies heavily on fossil fuels. Consider migrating to greener regions like 'eu-north-1'.`
      });
    }

    if (architecture === 'vms') {
      allSuggestions.push({
        category: `Architecture (${provider})`,
        type: 'warning',
        text: `VMs on ${provider} causes idle energy waste. Consider containers or Serverless.`
      });
    }
  });

  const avgIndex = totalIndex / infrastructures.length;
  
  let score = 0;
  if (avgIndex <= 50) score = 100;
  else if (avgIndex <= 150) score = 85;
  else if (avgIndex <= 400) score = 65;
  else if (avgIndex <= 700) score = 40;
  else score = 20;

  if (score >= 85 && allSuggestions.length === 0) {
    allSuggestions.push({
      category: 'Success',
      type: 'success',
      text: 'Your cloud architecture is highly efficient across all providers. Excellent work!'
    });
  }

  return {
    score,
    rawCarbonIndex: Math.round(avgIndex),
    suggestions: allSuggestions
  };
};
