/**
 * AirCare - Environmental Awareness, Syllabus & Eco-Tips Module
 * Aligned with AICTE / UGC Environmental Studies (EVS) Engineering Curriculum
 * EVS Engineering College Project
 */

const EducationData = {
  dailyTips: [
    {
      id: 1,
      title: 'Adopt the 24°C Standard for Air Conditioners',
      category: 'Energy Conservation',
      impact: 'Reduces electricity demand by ~18% and avoids ~1.4 kg CO₂ per night.',
      icon: 'thermometer',
      tip: 'According to the Bureau of Energy Efficiency (BEE), setting air conditioners to 24°C instead of 18°C cuts peak electricity load, reducing emissions from coal-fired thermal generation.'
    },
    {
      id: 2,
      title: 'Compost Organic Waste Instead of Burning Dry Foliage',
      category: 'Waste Management',
      impact: 'Prevents release of toxic dioxins, furans, and fine PM2.5.',
      icon: 'leaf',
      tip: 'Open burning of garden leaves generates intense smoke containing carcinogenic polycyclic aromatic hydrocarbons. Convert fallen leaves into nutrient-rich vermicompost.'
    },
    {
      id: 3,
      title: 'Keep Car Tires Inflated to Correct Pressure',
      category: 'Sustainable Transport',
      impact: 'Improves fuel mileage by 3-4% and lowers tire particulate shedding.',
      icon: 'gauge',
      tip: 'Underinflated tires increase rolling friction, burning extra fuel and producing more tailpipe CO₂ and NOx. Check cold tire pressure fortnightly.'
    },
    {
      id: 4,
      title: 'Plant High-Dust-Capture Native Trees',
      category: 'Afforestation',
      impact: 'Filters up to 20-30% of ambient coarse dust along roadways.',
      icon: 'trees',
      tip: 'Trees with broad, rough leaf surfaces like Peepal (Ficus religiosa), Neem (Azadirachta indica), and Banyan trap airborne particulates efficiently and release abundant oxygen.'
    },
    {
      id: 5,
      title: 'Switch to Public Transit or Shared Mobility for Commutes',
      category: 'Clean Commute',
      impact: 'Eliminates up to 1.8 kg CO₂ per 15 km round-trip.',
      icon: 'bus',
      tip: 'One fully boarded metro train displaces hundreds of personal petrol cars and two-wheelers, dramatically clearing congested arterial roads and cutting street-level toxic NO₂.'
    },
    {
      id: 6,
      title: 'Purify Indoor Air with Low-Light NASA Clean Air Plants',
      category: 'Indoor Air Quality',
      impact: 'Absorbs indoor benzene, formaldehyde, and xylene.',
      icon: 'sprout',
      tip: 'Snake Plants (Sansevieria) and Areca Palms convert CO₂ into oxygen during nighttime and filter off-gassing chemicals from synthetic furniture and wall paints.'
    }
  ],

  // Top Air Purifying Trees Guide
  airPurifyingTrees: [
    {
      name: 'Peepal (Ficus religiosa)',
      type: 'Native Canopy Tree',
      dustCapture: 'Very High (9.8 g/m² leaf area)',
      co2Absorption: 'High (~24 kg/year)',
      specialty: 'High ozone tolerance and releases oxygen even in evening hours due to CAM pathway.'
    },
    {
      name: 'Neem (Azadirachta indica)',
      type: 'Hardy Native Tree',
      dustCapture: 'High (8.2 g/m² leaf area)',
      co2Absorption: 'High (~22 kg/year)',
      specialty: 'Antibacterial phytoncides emission, resilient to severe drought and roadside exhaust.'
    },
    {
      name: 'Banyan (Ficus benghalensis)',
      type: 'Massive Evergreen Canopy',
      dustCapture: 'Exceptional (11.4 g/m²)',
      co2Absorption: 'Very High (~35 kg/year)',
      specialty: 'Creates expansive micro-climatic cooling and shields residential belts from industrial soot.'
    },
    {
      name: 'Arjun (Terminalia arjuna)',
      type: 'Riparian / Roadside Tree',
      dustCapture: 'High (7.5 g/m²)',
      co2Absorption: 'Medium (~18 kg/year)',
      specialty: 'Tolerates high sulfur dioxide (SO₂) concentrations and stabilizes roadside soil.'
    },
    {
      name: 'Snake Plant (Sansevieria trifasciata)',
      type: 'Indoor Air Purifier',
      dustCapture: 'Moderate (Electrostatic surface)',
      co2Absorption: 'Indoor VOC Scavenger',
      specialty: 'Proven by NASA Clean Air Study to remove indoor formaldehyde, trichloroethylene, and benzene.'
    }
  ],

  // Interactive Air Quality Quiz for Viva Showcase
  quizQuestions: [
    {
      question: 'Which particulate matter size fraction poses the greatest risk to deep lung alveoli and systemic blood circulation?',
      options: [
        'PM10 (Coarse respirable dust)',
        'PM2.5 (Fine combustion particles)',
        'Suspended Particulate Matter (SPM > 50 µm)',
        'Pollen grains'
      ],
      correct: 1,
      explanation: 'PM2.5 particles are small enough (≤ 2.5 micrometers) to bypass cilia filtration, enter deep alveoli, and directly penetrate the capillary walls into the bloodstream.'
    },
    {
      question: 'Under CPCB National AQI, what is the health categorization for an AQI range between 201 and 300?',
      options: [
        'Satisfactory',
        'Moderate',
        'Poor',
        'Severe'
      ],
      correct: 2,
      explanation: 'CPCB NAQI classifies 201-300 as "Poor", causing breathing discomfort to most people on prolonged exposure and noticeable cough in sensitive individuals.'
    },
    {
      question: 'What meteorological phenomenon during northern winter traps ground pollutants close to the earth surface?',
      options: [
        'Coriolis Acceleration',
        'Thermal Inversion',
        'Adiabatic Lapse Expansion',
        'Ozone Stratification'
      ],
      correct: 1,
      explanation: 'During thermal inversion, a warm air layer sits atop cold ground air, preventing vertical convection and trapping vehicular and biomass smoke into a toxic smog dome.'
    },
    {
      question: 'Which toxic gas binds with blood hemoglobin ~200 times more tightly than oxygen, forming carboxyhemoglobin?',
      options: [
        'Carbon Dioxide (CO₂)',
        'Nitrogen Dioxide (NO₂)',
        'Carbon Monoxide (CO)',
        'Sulphur Dioxide (SO₂)'
      ],
      correct: 2,
      explanation: 'Carbon Monoxide (CO) has an extreme chemical affinity for hemoglobin, creating carboxyhemoglobin and preventing critical oxygen delivery to vital brain and cardiac tissues.'
    },
    {
      question: 'Ground-level (tropospheric) ozone is classified as which type of air pollutant?',
      options: [
        'Primary pollutant directly emitted from chimneys',
        'Secondary pollutant formed by photochemical reaction between NOx and VOCs',
        'Naturally occurring inert noble gas',
        'Radioactive decay isotope'
      ],
      correct: 1,
      explanation: 'Tropospheric ozone is a secondary pollutant created through sunlight-driven photochemical reactions between primary Nitrogen Oxides (NOx) and Volatile Organic Compounds (VOCs).'
    }
  ],

  getTodaysTip() {
    // Pick tip based on day of month for deterministic daily change
    const day = new Date().getDate();
    const index = day % this.dailyTips.length;
    return this.dailyTips[index];
  }
};

window.EducationData = EducationData;
