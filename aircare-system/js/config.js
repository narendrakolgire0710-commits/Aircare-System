/**
 * AirCare - Smart Air Pollution Monitoring & Environmental Awareness Platform
 * Configuration, Breakpoints & Scientific Emission Factors
 * EVS Engineering College Project
 */

const CONFIG = {
  appName: 'AirCare',
  tagline: 'Smart Air Pollution Monitoring & Environmental Awareness Platform',
  version: '2.4.0',
  academicInfo: {
    course: 'Environmental Studies (EVS)',
    courseCode: 'EVS-204',
    semester: 'B.Tech 2nd Year (Semester IV)',
    department: 'Department of Computer Engineering (Software Engineering)',
    college: 'MIT Academy of Engineering, Pune',
    academicYear: '2026-2027',
    facultyAdvisor: 'Dr. Dhananjay Mohite',
    teamMembers: [
      { name: 'Pranav Shirude', prn: '202501100064', role: 'Team Lead' },
      { name: 'Narendra Kolgire', prn: '202501100045', role: 'Member' },
      { name: 'Sumit Chame', prn: '202501100042', role: 'Member' },
      { name: 'Rahul Veer', prn: '202501100049', role: 'Member' }
    ]
  },

  // Default City on startup - MIT Academy of Engineering, Pune
  defaultCity: {
    name: 'Pune',
    country: 'India',
    state: 'Maharashtra (MIT AOE)',
    latitude: 18.5204,
    longitude: 73.8567
  },

  // Preset quick-access cities for easy demonstration
  presetCities: [
    { name: 'Pune', state: 'Maharashtra (MIT AOE)', country: 'India', lat: 18.5204, lon: 73.8567 },
    { name: 'Alandi (Pune)', state: 'Maharashtra', country: 'India', lat: 18.6757, lon: 73.8986 },
    { name: 'New Delhi', state: 'Delhi', country: 'India', lat: 28.65195, lon: 77.23149 },
    { name: 'Mumbai', state: 'Maharashtra', country: 'India', lat: 19.0760, lon: 72.8777 },
    { name: 'Bengaluru', state: 'Karnataka', country: 'India', lat: 12.9716, lon: 77.5946 },
    { name: 'Kolkata', state: 'West Bengal', country: 'India', lat: 22.5726, lon: 88.3639 },
    { name: 'Chennai', state: 'Tamil Nadu', country: 'India', lat: 13.0827, lon: 80.2707 },
    { name: 'Hyderabad', state: 'Telangana', country: 'India', lat: 17.3850, lon: 78.4867 },
    { name: 'Ahmedabad', state: 'Gujarat', country: 'India', lat: 23.0225, lon: 72.5714 },
    { name: 'London', state: 'England', country: 'United Kingdom', lat: 51.5074, lon: -0.1278 }
  ],

  // Central Pollution Control Board (CPCB) India National Air Quality Index (NAQI) Breakpoints
  // Standardized under Environment (Protection) Act, 1986
  cpcbBreakpoints: {
    // Categories and corresponding colors
    categories: [
      { name: 'Good', min: 0, max: 50, color: '#10b981', bg: '#ecfdf5', text: '#065f46', desc: 'Minimal impact on health' },
      { name: 'Satisfactory', min: 51, max: 100, color: '#84cc16', bg: '#f7fee7', text: '#365314', desc: 'Minor breathing discomfort to sensitive people' },
      { name: 'Moderate', min: 101, max: 200, color: '#eab308', bg: '#fefce8', text: '#713f12', desc: 'Breathing discomfort to people with lungs, asthma and heart diseases' },
      { name: 'Poor', min: 201, max: 300, color: '#f97316', bg: '#fff7ed', text: '#7c2d12', desc: 'Breathing discomfort to most people on prolonged exposure' },
      { name: 'Very Poor', min: 301, max: 400, color: '#ef4444', bg: '#fef2f2', text: '#7f1d1d', desc: 'Respiratory illness on prolonged exposure' },
      { name: 'Severe', min: 401, max: 500, color: '#7f1d1d', bg: '#450a0a', text: '#fee2e2', desc: 'Affects healthy people and seriously impacts those with existing diseases' }
    ],
    // Pollutant Breakpoints: [B_Lo, B_Hi, I_Lo, I_Hi]
    pollutants: {
      pm2_5: [
        { cLo: 0, cHi: 30, iLo: 0, iHi: 50 },
        { cLo: 31, cHi: 60, iLo: 51, iHi: 100 },
        { cLo: 61, cHi: 90, iLo: 101, iHi: 200 },
        { cLo: 91, cHi: 120, iLo: 201, iHi: 300 },
        { cLo: 121, cHi: 250, iLo: 301, iHi: 400 },
        { cLo: 251, cHi: 500, iLo: 401, iHi: 500 }
      ],
      pm10: [
        { cLo: 0, cHi: 50, iLo: 0, iHi: 50 },
        { cLo: 51, cHi: 100, iLo: 51, iHi: 100 },
        { cLo: 101, cHi: 250, iLo: 101, iHi: 200 },
        { cLo: 251, cHi: 350, iLo: 201, iHi: 300 },
        { cLo: 351, cHi: 430, iLo: 301, iHi: 400 },
        { cLo: 431, cHi: 600, iLo: 401, iHi: 500 }
      ],
      nitrogen_dioxide: [
        { cLo: 0, cHi: 40, iLo: 0, iHi: 50 },
        { cLo: 41, cHi: 80, iLo: 51, iHi: 100 },
        { cLo: 81, cHi: 180, iLo: 101, iHi: 200 },
        { cLo: 181, cHi: 280, iLo: 201, iHi: 300 },
        { cLo: 281, cHi: 400, iLo: 301, iHi: 400 },
        { cLo: 401, cHi: 600, iLo: 401, iHi: 500 }
      ],
      sulphur_dioxide: [
        { cLo: 0, cHi: 40, iLo: 0, iHi: 50 },
        { cLo: 41, cHi: 80, iLo: 51, iHi: 100 },
        { cLo: 81, cHi: 380, iLo: 101, iHi: 200 },
        { cLo: 381, cHi: 800, iLo: 201, iHi: 300 },
        { cLo: 801, cHi: 1600, iLo: 301, iHi: 400 },
        { cLo: 1601, cHi: 2000, iLo: 401, iHi: 500 }
      ],
      carbon_monoxide: [
        // CO is measured in mg/m3 in CPCB standard (1 mg/m3 = 1000 µg/m3)
        { cLo: 0, cHi: 1.0, iLo: 0, iHi: 50 },
        { cLo: 1.1, cHi: 2.0, iLo: 51, iHi: 100 },
        { cLo: 2.1, cHi: 10.0, iLo: 101, iHi: 200 },
        { cLo: 10.1, cHi: 17.0, iLo: 201, iHi: 300 },
        { cLo: 17.1, cHi: 34.0, iLo: 301, iHi: 400 },
        { cLo: 34.1, cHi: 50.0, iLo: 401, iHi: 500 }
      ],
      ozone: [
        { cLo: 0, cHi: 50, iLo: 0, iHi: 50 },
        { cLo: 51, cHi: 100, iLo: 51, iHi: 100 },
        { cLo: 101, cHi: 168, iLo: 101, iHi: 200 },
        { cLo: 169, cHi: 208, iLo: 201, iHi: 300 },
        { cLo: 209, cHi: 748, iLo: 301, iHi: 400 },
        { cLo: 749, cHi: 1000, iLo: 401, iHi: 500 }
      ]
    }
  },

  // US EPA AQI Categories for comparative view
  usAqiCategories: [
    { name: 'Good', min: 0, max: 50, color: '#10b981', desc: 'Air quality is satisfactory, little or no risk' },
    { name: 'Moderate', min: 51, max: 100, color: '#eab308', desc: 'Acceptable; moderate health concern for sensitive individuals' },
    { name: 'Unhealthy for Sensitive Groups', min: 101, max: 150, color: '#f97316', desc: 'Members of sensitive groups may experience health effects' },
    { name: 'Unhealthy', min: 151, max: 200, color: '#ef4444', desc: 'Everyone may begin to experience health effects' },
    { name: 'Very Unhealthy', min: 201, max: 300, color: '#8b5cf6', desc: 'Health alert: increased likelihood of serious effects' },
    { name: 'Hazardous', min: 301, max: 500, color: '#7f1d1d', desc: 'Emergency conditions: everyone is more likely to be affected' }
  ],

  // Emission Factors for Carbon Footprint Calculator
  // Sources: Central Electricity Authority (CEA) of India, IPCC Mobile Combustion Guidelines, ARAI
  emissionFactors: {
    transport: {
      petrolCar: 0.170,      // kg CO2 per km
      dieselCar: 0.165,      // kg CO2 per km
      evCar: 0.053,          // kg CO2 per km (factoring average grid intensity)
      motorcycle: 0.075,     // kg CO2 per km
      cngAuto: 0.065,        // kg CO2 per km
      bus: 0.038,            // kg CO2 per passenger-km
      metroTrain: 0.018,     // kg CO2 per passenger-km
      bicycleWalk: 0.000     // Zero emission
    },
    electricity: 0.71,       // kg CO2 per kWh (India Grid Weighted Average Factor - CEA 2024-2025)
    lpgCylinder: 42.5,       // kg CO2 per 14.2 kg domestic LPG cylinder
    flightHour: 90.0,        // kg CO2 per domestic flight hour per passenger
    wasteKg: 0.58,           // kg CO2e per kg unsegregated landfill waste
    treeAnnualSequestration: 22.0 // kg CO2 absorbed by one mature tree annually
  },

  // Pollution Categories for citizen reports
  reportCategories: [
    { id: 'garbage_burning', name: 'Open Garbage & Biomass Burning', icon: 'flame', severityDefault: 'High' },
    { id: 'vehicular_pollution', name: 'Heavy Vehicular / Smoke Emission', icon: 'truck', severityDefault: 'Medium' },
    { id: 'industrial_emission', name: 'Industrial Chimney / Toxic Smoke', icon: 'factory', severityDefault: 'Critical' },
    { id: 'construction_dust', name: 'Uncovered Construction & Demolition Dust', icon: 'hammer', severityDefault: 'Medium' },
    { id: 'crop_residue', name: 'Stubble / Agricultural Residue Burning', icon: 'wheat', severityDefault: 'High' },
    { id: 'other', name: 'Other Environmental Hazard', icon: 'alert-triangle', severityDefault: 'Low' }
  ],

  // Supabase Configuration Management
  supabase: {
    // Users can customize this via Admin or Settings Modal; defaults stored in localStorage
    getUrl: () => localStorage.getItem('AIRCARE_SUPABASE_URL') || '',
    getKey: () => localStorage.getItem('AIRCARE_SUPABASE_ANON_KEY') || '',
    setCredentials: (url, key) => {
      localStorage.setItem('AIRCARE_SUPABASE_URL', url.trim());
      localStorage.setItem('AIRCARE_SUPABASE_ANON_KEY', key.trim());
    },
    isConfigured: () => {
      const u = localStorage.getItem('AIRCARE_SUPABASE_URL');
      const k = localStorage.getItem('AIRCARE_SUPABASE_ANON_KEY');
      return !!(u && k && u.startsWith('https://') && k.length > 20);
    }
  }
};

window.CONFIG = CONFIG;
