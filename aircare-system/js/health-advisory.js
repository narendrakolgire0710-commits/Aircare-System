/**
 * AirCare - Health Advisory & Clinical Risk Stratification Module
 * Formulated under CPCB Guidelines & WHO Global Air Quality Guidelines 2021
 * EVS Engineering College Project
 */

const HealthAdvisory = {
  /**
   * Returns comprehensive tailored health advisory based on AQI value & category
   * @param {number} aqi 
   * @param {string} dominantPollutant 
   * @returns {Object}
   */
  getAdvisory(aqi, dominantPollutant = 'PM2.5') {
    const cat = AQICalculator.getCpcbCategory(aqi);

    let generalAdvise = '';
    let outdoorExercise = '';
    let childrenElderly = '';
    let sensitiveGroups = '';
    let maskRecommendation = 'None needed for healthy individuals';
    let ventilationAdvice = 'Natural ventilation recommended';
    let purifierAdvice = 'Not required';

    if (aqi <= 50) {
      // Good
      generalAdvise = 'Air quality is pristine. Ideal conditions for outdoor activities, sports, and fresh air intake.';
      outdoorExercise = 'Fully safe for high-intensity cardio, running, cycling, and sports.';
      childrenElderly = 'No restrictions. Outdoor play and walks are highly encouraged.';
      sensitiveGroups = 'Zero health impacts expected. Normal outdoor routines.';
      maskRecommendation = 'No mask required.';
      ventilationAdvice = 'Keep windows open to flush indoor VOCs and maintain natural airflow.';
      purifierAdvice = 'Air purifiers not necessary.';
    } else if (aqi <= 100) {
      // Satisfactory
      generalAdvise = 'Air quality is acceptable. Minor breathing discomfort may occur in extremely sensitive individuals.';
      outdoorExercise = 'Normal outdoor exercise is safe for most healthy people.';
      childrenElderly = 'Safe for outdoor activities. Watch for mild coughing in asthmatic children.';
      sensitiveGroups = 'People with severe asthma or COPD should carry rescue inhalers.';
      maskRecommendation = 'Not needed for healthy population.';
      ventilationAdvice = 'Ventilate home during afternoon hours when dispersion is highest.';
      purifierAdvice = 'Usually unnecessary unless allergic to pollen or dust.';
    } else if (aqi <= 200) {
      // Moderate
      generalAdvise = 'Breathing discomfort to people with lung disease, asthma and heart disease upon prolonged outdoor exposure.';
      outdoorExercise = 'Reduce prolonged or heavy outdoor exertion. Prefer indoor workouts or early morning light walks.';
      childrenElderly = 'Limit prolonged outdoor play. Avoid heavy physical exertion during peak traffic hours.';
      sensitiveGroups = 'Asthma and heart patients should limit heavy exertion and keep medication accessible.';
      maskRecommendation = 'Surgical mask or light dust mask outdoors for sensitive individuals.';
      ventilationAdvice = 'Avoid ventilating during early morning and late night inversion hours.';
      purifierAdvice = 'Consider HEPA air purifier in bedrooms, especially for allergic individuals.';
    } else if (aqi <= 300) {
      // Poor
      generalAdvise = 'Breathing discomfort to most people on prolonged exposure. Significant respiratory irritation.';
      outdoorExercise = 'Avoid outdoor jogging, cycling, and strenuous exercise. Switch entirely to indoor workouts.';
      childrenElderly = 'Keep children and senior citizens indoors. Schools should suspend outdoor sports sessions.';
      sensitiveGroups = 'High risk of acute asthma attacks or COPD exacerbations. Strictly avoid outdoor exposure.';
      maskRecommendation = 'Wear a well-fitted certified N95 or FFP2 respirator outdoors. Cloth masks do not filter fine PM2.5.';
      ventilationAdvice = 'Keep windows and doors closed. Avoid vacuuming or sweeping that re-suspends dust.';
      purifierAdvice = 'Operate HEPA H13 air purifiers continuously on auto/medium mode in occupied rooms.';
    } else if (aqi <= 400) {
      // Very Poor
      generalAdvise = 'Respiratory illness on prolonged exposure. Pronounced irritation in eyes, throat, and mucous membranes.';
      outdoorExercise = 'Do not exercise outdoors under any circumstances. Minimize all non-essential outdoor travel.';
      childrenElderly = 'High risk group. Keep strictly indoors in sealed, air-filtered environments.';
      sensitiveGroups = 'Dangerous conditions. Consult pulmonologist if chest tightness or wheezing develops.';
      maskRecommendation = 'Mandatory N95 / N99 respirator with proper nose seal for any step outdoors.';
      ventilationAdvice = 'Seal window gaps. Avoid any incense sticks, candle burning, or frying indoors.';
      purifierAdvice = 'Run true HEPA air purifiers at high fan speed. Place wet mops to capture settling particles.';
    } else {
      // Severe (401-500+)
      generalAdvise = 'Emergency public health condition. Affects healthy people and seriously impacts those with existing medical conditions.';
      outdoorExercise = 'Total ban on outdoor physical activity. Even short exposure can cause acute bronchitis and inflammation.';
      childrenElderly = 'Extremely vulnerable. High risk of cardiovascular and respiratory emergencies.';
      sensitiveGroups = 'Emergency protocol. Stay in air-purified isolation rooms. Seek immediate medical attention if dyspnea occurs.';
      maskRecommendation = 'N99 or P100 respirator required for unavoidable transit. Ensure airtight seal.';
      ventilationAdvice = 'Keep all windows airtight. Use draft stoppers under doors.';
      purifierAdvice = 'Run multi-stage HEPA + Activated Carbon filters continuously at maximum capacity.';
    }

    return {
      aqi,
      category: cat.name,
      color: cat.color,
      bg: cat.bg,
      dominantPollutant,
      generalAdvise,
      outdoorExercise,
      childrenElderly,
      sensitiveGroups,
      maskRecommendation,
      ventilationAdvice,
      purifierAdvice,
      disclaimer: 'DISCLAIMER: This health advisory is compiled for educational and environmental awareness purposes in accordance with CPCB NAQI and WHO guidelines. It does not constitute medical diagnosis or replace personalized medical counsel from licensed physicians.'
    };
  }
};

window.HealthAdvisory = HealthAdvisory;
