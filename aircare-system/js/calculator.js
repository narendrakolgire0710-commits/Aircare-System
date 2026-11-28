/**
 * AirCare - Carbon Footprint Calculator Module
 * Rigorous ecological carbon accounting based on CEA India Grid Factor & IPCC Tier 1 Mobile Combustion
 * EVS Engineering College Project
 */

const CarbonCalculator = {
  /**
   * Calculate emissions from user inputs
   * @param {Object} inputs 
   * @returns {Object} Complete carbon budget and recommendations
   */
  calculate(inputs) {
    const {
      commuteDistanceKm = 15,
      vehicleType = 'petrolCar',
      carpoolingPersons = 1,
      electricityKwhMonth = 150,
      lpgCylindersMonth = 1,
      flightHoursYear = 2,
      dietType = 'omnivore' // omnivore, vegetarian, vegan
    } = inputs;

    const factors = CONFIG.emissionFactors;

    // 1. Transport Emissions
    const vehicleFactor = factors.transport[vehicleType] ?? factors.transport.petrolCar;
    const effectiveTransportFactor = vehicleFactor / Math.max(1, carpoolingPersons);
    
    // Daily transport emissions in kg CO2
    const dailyTransportKg = commuteDistanceKm * effectiveTransportFactor;
    const monthlyTransportKg = dailyTransportKg * 30;
    const annualTransportKg = dailyTransportKg * 365;

    // 2. Household Electricity Emissions
    // CEA Grid Factor: 0.71 kg CO2/kWh
    const monthlyElectricityKg = electricityKwhMonth * factors.electricity;
    const annualElectricityKg = monthlyElectricityKg * 12;
    const dailyElectricityKg = annualElectricityKg / 365;

    // 3. Cooking Gas (LPG) Emissions
    // 1 standard 14.2 kg LPG cylinder = ~42.5 kg CO2
    const monthlyLpgKg = lpgCylindersMonth * factors.lpgCylinder;
    const annualLpgKg = monthlyLpgKg * 12;
    const dailyLpgKg = annualLpgKg / 365;

    // 4. Aviation / Flights Emissions
    // ~90 kg CO2 per passenger flight hour
    const annualFlightKg = flightHoursYear * factors.flightHour;
    const monthlyFlightKg = annualFlightKg / 12;
    const dailyFlightKg = annualFlightKg / 365;

    // 5. Dietary Impact Adjustment (Approximate lifecycle carbon delta)
    let annualDietKg = 1500; // baseline mixed diet
    if (dietType === 'vegetarian') annualDietKg = 1050;
    if (dietType === 'vegan') annualDietKg = 750;
    const monthlyDietKg = annualDietKg / 12;
    const dailyDietKg = annualDietKg / 365;

    // Aggregations
    const dailyTotalKg = dailyTransportKg + dailyElectricityKg + dailyLpgKg + dailyFlightKg + dailyDietKg;
    const monthlyTotalKg = monthlyTransportKg + monthlyElectricityKg + monthlyLpgKg + monthlyFlightKg + monthlyDietKg;
    const annualTotalKg = annualTransportKg + annualElectricityKg + annualLpgKg + annualFlightKg + annualDietKg;
    const annualTotalMetricTons = annualTotalKg / 1000.0;

    // Trees required to offset annual emissions (1 mature tree absorbs ~22 kg CO2/year)
    const treesNeeded = Math.ceil(annualTotalKg / factors.treeAnnualSequestration);

    // Benchmarking
    const indiaAvgTons = 1.9;
    const globalAvgTons = 4.7;
    const target2030Tons = 2.0;

    let benchmarkRating = 'Moderate';
    let benchmarkColor = '#eab308';
    if (annualTotalMetricTons <= target2030Tons) {
      benchmarkRating = 'Eco-Champion (Below Paris Climate Target)';
      benchmarkColor = '#10b981';
    } else if (annualTotalMetricTons <= indiaAvgTons * 1.5) {
      benchmarkRating = 'Moderate Footprint';
      benchmarkColor = '#eab308';
    } else {
      benchmarkRating = 'High Carbon Footprint';
      benchmarkColor = '#ef4444';
    }

    // Category percentage breakdown
    const transportPct = Math.round((annualTransportKg / annualTotalKg) * 100) || 0;
    const electricityPct = Math.round((annualElectricityKg / annualTotalKg) * 100) || 0;
    const cookingPct = Math.round((annualLpgKg / annualTotalKg) * 100) || 0;
    const flightPct = Math.round((annualFlightKg / annualTotalKg) * 100) || 0;
    const dietPct = Math.round((annualDietKg / annualTotalKg) * 100) || 0;

    // Personalized smart recommendations
    const recommendations = [];

    if (transportPct > 35) {
      recommendations.push({
        area: 'Transportation',
        icon: 'bus',
        title: 'Switch Commute to Metro or Bus 3 Days a Week',
        savings: `${Math.round(annualTransportKg * 0.45)} kg CO₂e / year`,
        action: 'Using public transit or carpooling can reduce personal commute emissions by up to 50%.'
      });
    }

    if (electricityPct > 30) {
      recommendations.push({
        area: 'Electricity & Cooling',
        icon: 'zap',
        title: 'Optimize AC Setting to 24°C & Use 5-Star Appliances',
        savings: `${Math.round(annualElectricityKg * 0.25)} kg CO₂e / year`,
        action: 'Every 1°C increase on air conditioners saves ~6% electricity. Consider rooftop solar net metering.'
      });
    }

    if (lpgCylindersMonth > 1.5) {
      recommendations.push({
        area: 'Cooking Energy',
        icon: 'flame',
        title: 'Use Pressure Cookers & Induction Cooktops',
        savings: `${Math.round(annualLpgKg * 0.2)} kg CO₂e / year`,
        action: 'Pre-soaking pulses and using induction cooktops powered by renewable electricity cuts fossil gas reliance.'
      });
    }

    recommendations.push({
      area: 'Afforestation Offset',
      icon: 'trees',
      title: `Plant ${Math.min(treesNeeded, 15)} Native Trees (Peepal / Neem)`,
      savings: `${Math.min(treesNeeded, 15) * 22} kg CO₂ / year`,
      action: 'Native Indian broadleaf trees sequester significant CO₂ and trap airborne PM2.5 particulate matter on leaf surfaces.'
    });

    return {
      dailyKg: parseFloat(dailyTotalKg.toFixed(2)),
      monthlyKg: parseFloat(monthlyTotalKg.toFixed(1)),
      annualMetricTons: parseFloat(annualTotalMetricTons.toFixed(2)),
      annualKg: Math.round(annualTotalKg),
      treesNeeded,
      benchmark: {
        rating: benchmarkRating,
        color: benchmarkColor,
        indiaAvg: indiaAvgTons,
        globalAvg: globalAvgTons,
        target2030: target2030Tons
      },
      breakdown: {
        transport: { kg: Math.round(annualTransportKg), pct: transportPct },
        electricity: { kg: Math.round(annualElectricityKg), pct: electricityPct },
        cooking: { kg: Math.round(annualLpgKg), pct: cookingPct },
        flights: { kg: Math.round(annualFlightKg), pct: flightPct },
        diet: { kg: Math.round(annualDietKg), pct: dietPct }
      },
      recommendations
    };
  }
};

window.CarbonCalculator = CarbonCalculator;
