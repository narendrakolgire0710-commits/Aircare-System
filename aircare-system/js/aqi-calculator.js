/**
 * AirCare - Scientific AQI Calculator Module
 * Implements Official CPCB India National AQI (NAQI) Standard and US EPA AQI Standard
 * EVS Engineering College Project - Air Quality Modeling
 */

const AQICalculator = {
  /**
   * Calculate sub-index for a specific pollutant according to CPCB NAQI formula:
   * Ip = [ (I_Hi - I_Lo) / (B_Hi - B_Lo) ] * (Cp - B_Lo) + I_Lo
   * @param {string} pollutant - 'pm2_5', 'pm10', 'nitrogen_dioxide', 'sulphur_dioxide', 'carbon_monoxide', 'ozone'
   * @param {number} concentration - Pollutant concentration
   * @returns {number|null} Sub-index value or null if invalid
   */
  calculateCpcbSubIndex(pollutant, concentration) {
    if (concentration === null || concentration === undefined || isNaN(concentration) || concentration < 0) {
      return null;
    }

    // Convert CO from µg/m³ (Open-Meteo standard) to mg/m³ (CPCB standard) if needed
    let cp = concentration;
    if (pollutant === 'carbon_monoxide') {
      // If value is greater than 50, it is likely in µg/m³, so convert to mg/m³
      if (cp > 50) {
        cp = cp / 1000.0;
      }
    }

    const breakpoints = CONFIG.cpcbBreakpoints.pollutants[pollutant];
    if (!breakpoints) return null;

    // Find applicable breakpoint range
    for (let i = 0; i < breakpoints.length; i++) {
      const bp = breakpoints[i];
      if (cp >= bp.cLo && cp <= bp.cHi) {
        const subIndex = ((bp.iHi - bp.iLo) / (bp.cHi - bp.cLo)) * (cp - bp.cLo) + bp.iLo;
        return Math.round(subIndex);
      }
    }

    // If concentration exceeds the highest breakpoint, cap or extrapolate safely up to 500
    const lastBp = breakpoints[breakpoints.length - 1];
    if (cp > lastBp.cHi) {
      return 500;
    }

    return 0;
  },

  /**
   * Computes the complete Indian CPCB National AQI from raw current pollutant values
   * @param {Object} pollutants - Object containing pm2_5, pm10, carbon_monoxide, nitrogen_dioxide, sulphur_dioxide, ozone
   * @returns {Object} Full AQI assessment with dominant pollutant, sub-indices, category and colors
   */
  computeCpcbAqi(pollutants) {
    const subIndices = {};
    let maxSubIndex = 0;
    let dominantPollutant = null;

    const pollutantDisplayNames = {
      pm2_5: 'PM2.5',
      pm10: 'PM10',
      nitrogen_dioxide: 'NO₂',
      sulphur_dioxide: 'SO₂',
      carbon_monoxide: 'CO',
      ozone: 'O₃'
    };

    // Calculate sub-index for each available pollutant
    for (const [key, name] of Object.entries(pollutantDisplayNames)) {
      const val = pollutants[key];
      const subIdx = this.calculateCpcbSubIndex(key, val);
      subIndices[key] = {
        name,
        raw: val,
        subIndex: subIdx
      };

      if (subIdx !== null && subIdx > maxSubIndex) {
        maxSubIndex = subIdx;
        dominantPollutant = name;
      }
    }

    // CPCB Requirement: At least 3 pollutants must be monitored, of which one must be PM2.5 or PM10
    const hasParticulate = (subIndices.pm2_5 && subIndices.pm2_5.subIndex !== null) ||
                           (subIndices.pm10 && subIndices.pm10.subIndex !== null);

    const aqiValue = maxSubIndex;
    const category = this.getCpcbCategory(aqiValue);

    return {
      aqi: aqiValue,
      scale: 'CPCB National AQI (India)',
      hasValidParticulate: hasParticulate,
      dominantPollutant: dominantPollutant || 'PM2.5',
      category: category.name,
      categoryColor: category.color,
      categoryBg: category.bg,
      categoryTextColor: category.text,
      healthImpact: category.desc,
      subIndices
    };
  },

  /**
   * Get CPCB Category object by AQI value
   * @param {number} aqi 
   * @returns {Object}
   */
  getCpcbCategory(aqi) {
    const categories = CONFIG.cpcbBreakpoints.categories;
    for (const cat of categories) {
      if (aqi >= cat.min && aqi <= cat.max) {
        return cat;
      }
    }
    // Greater than 500
    return categories[categories.length - 1];
  },

  /**
   * Get US EPA Category by US AQI value
   * @param {number} usAqi 
   * @returns {Object}
   */
  getUsCategory(usAqi) {
    const categories = CONFIG.usAqiCategories;
    for (const cat of categories) {
      if (usAqi >= cat.min && usAqi <= cat.max) {
        return cat;
      }
    }
    return categories[categories.length - 1];
  },

  /**
   * Map European AQI level (1-5+) to category description
   * @param {number} eAqi 
   * @returns {Object}
   */
  getEuropeanCategory(eAqi) {
    const levels = {
      1: { name: 'Very Good', color: '#10b981' },
      2: { name: 'Good', color: '#84cc16' },
      3: { name: 'Medium', color: '#eab308' },
      4: { name: 'Poor', color: '#f97316' },
      5: { name: 'Very Poor', color: '#ef4444' },
      6: { name: 'Extremely Poor', color: '#7f1d1d' }
    };
    return levels[eAqi] || { name: 'Moderate', color: '#eab308' };
  },

  /**
   * Provide comprehensive unit and full chemical names
   */
  getPollutantMeta(key) {
    const meta = {
      pm2_5: {
        symbol: 'PM2.5',
        fullName: 'Fine Particulate Matter (≤ 2.5 µm)',
        unit: 'µg/m³',
        standardLimit: '60 µg/m³ (CPCB 24h) / 15 µg/m³ (WHO)',
        dangerSource: 'Combustion, vehicle exhaust, biomass smoke. Penetrates deep into alveoli and bloodstream.'
      },
      pm10: {
        symbol: 'PM10',
        fullName: 'Respirable Particulate Matter (≤ 10 µm)',
        unit: 'µg/m³',
        standardLimit: '100 µg/m³ (CPCB 24h) / 45 µg/m³ (WHO)',
        dangerSource: 'Road dust, construction, fly ash, windblown soil. Causes upper respiratory irritation.'
      },
      carbon_monoxide: {
        symbol: 'CO',
        fullName: 'Carbon Monoxide',
        unit: 'µg/m³',
        standardLimit: '2.0 mg/m³ (CPCB 8h) / 4.0 mg/m³ (WHO)',
        dangerSource: 'Incomplete combustion of fuels. Binds with hemoglobin (carboxyhemoglobin), reducing oxygen delivery.'
      },
      nitrogen_dioxide: {
        symbol: 'NO₂',
        fullName: 'Nitrogen Dioxide',
        unit: 'µg/m³',
        standardLimit: '80 µg/m³ (CPCB 24h) / 25 µg/m³ (WHO)',
        dangerSource: 'High temperature fuel combustion in diesel engines and thermal power plants. Aggravates asthma and creates acid rain.'
      },
      sulphur_dioxide: {
        symbol: 'SO₂',
        fullName: 'Sulphur Dioxide',
        unit: 'µg/m³',
        standardLimit: '80 µg/m³ (CPCB 24h) / 40 µg/m³ (WHO)',
        dangerSource: 'Coal burning, petroleum refineries, smelting. Causes bronchoconstriction and forms sulfuric acid aerosols.'
      },
      ozone: {
        symbol: 'O₃',
        fullName: 'Ground-Level Ozone',
        unit: 'µg/m³',
        standardLimit: '100 µg/m³ (CPCB 8h) / 100 µg/m³ (WHO)',
        dangerSource: 'Secondary pollutant formed by photochemical reaction between NOx and VOCs under solar radiation. Damages lung tissue and vegetation.'
      }
    };
    return meta[key] || { symbol: key, fullName: key, unit: 'µg/m³', standardLimit: 'N/A', dangerSource: '' };
  }
};

window.AQICalculator = AQICalculator;
