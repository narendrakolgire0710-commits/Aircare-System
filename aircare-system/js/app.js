/**
 * AirCare - Main Application Orchestrator & View Controller
 * EVS Engineering College Project
 */

const App = {
  currentCity: { ...CONFIG.defaultCity },
  currentAirQuality: null,
  activeView: 'home-view',
  searchDebounceTimer: null,
  activeAqiScale: 'cpcb', // 'cpcb' or 'us'
  comparisonCity: null,
  comparisonAirQuality: null,

  async init() {
    console.log(`Starting ${CONFIG.appName} v${CONFIG.version}...`);

    // Initialize Sub-modules
    ReportsManager.init();

    // Setup Event Listeners
    this.setupNavigation();
    this.setupSearch();
    this.setupGeolocation();
    this.setupCalculator();
    this.setupReportingForm();
    this.setupQuiz();
    this.setupPledges();
    this.setupDatabaseModal();

    // Render Daily Eco Tip on Home
    this.renderDailyEcoTip();

    // Load initial default city air quality data
    await this.loadCityAirQuality(this.currentCity);

    // Initialize Map on first render or tab activation
    PollutionMap.init();

    // Check hash for direct deep-linking
    const hash = window.location.hash.replace('#', '');
    if (hash && document.getElementById(`${hash}-view`)) {
      this.switchView(`${hash}-view`);
    } else {
      this.switchView('home-view');
    }

    // Refresh Lucide icons
    if (window.lucide) {
      window.lucide.createIcons();
    }
  },

  /**
   * Navigation Router
   */
  setupNavigation() {
    const navLinks = document.querySelectorAll('[data-view-target]');
    navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetView = link.getAttribute('data-view-target');
        this.switchView(targetView);

        // Close mobile menu if open
        const mobileMenu = document.getElementById('mobile-menu');
        if (mobileMenu && !mobileMenu.classList.contains('hidden')) {
          mobileMenu.classList.add('hidden');
        }
      });
    });

    // Mobile menu toggle button
    const menuBtn = document.getElementById('mobile-menu-btn');
    if (menuBtn) {
      menuBtn.addEventListener('click', () => {
        const mobileMenu = document.getElementById('mobile-menu');
        if (mobileMenu) {
          mobileMenu.classList.toggle('hidden');
        }
      });
    }

    // Handle browser back/forward navigation
    window.addEventListener('popstate', (e) => {
      const hash = window.location.hash.replace('#', '');
      if (hash && document.getElementById(`${hash}-view`)) {
        this.switchView(`${hash}-view`, false);
      }
    });
  },

  /**
   * Switch Active View Screen
   */
  switchView(viewId, updateHistory = true) {
    const views = document.querySelectorAll('.app-view');
    views.forEach(v => {
      v.classList.add('hidden');
    });

    const target = document.getElementById(viewId);
    if (!target) return;

    target.classList.remove('hidden');
    this.activeView = viewId;

    const routeName = viewId.replace('-view', '');
    if (updateHistory) {
      window.history.pushState(null, '', `#${routeName}`);
    }

    // Update active state in navbars
    document.querySelectorAll('[data-view-target]').forEach(link => {
      if (link.getAttribute('data-view-target') === viewId) {
        link.classList.add('active-nav-link');
      } else {
        link.classList.remove('active-nav-link');
      }
    });

    // Specific View Lifecycle hooks
    if (viewId === 'map-view') {
      PollutionMap.invalidateSize();
      if (this.currentAirQuality) {
        PollutionMap.setActiveLocation(this.currentCity, this.currentAirQuality);
      }
    } else if (viewId === 'analytics-view') {
      this.refreshAnalyticsCharts();
    } else if (viewId === 'admin-view') {
      AdminDashboard.renderDashboard();
    } else if (viewId === 'health-view') {
      this.renderHealthAdvisory();
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (window.lucide) {
      window.lucide.createIcons();
    }
  },

  /**
   * Search Input Handler with Auto-complete Dropdown
   */
  setupSearch() {
    const searchInputs = [
      { inputId: 'hero-city-search', dropdownId: 'hero-search-dropdown' },
      { inputId: 'nav-city-search', dropdownId: 'nav-search-dropdown' },
      { inputId: 'dashboard-city-search', dropdownId: 'dashboard-search-dropdown' }
    ];

    searchInputs.forEach(({ inputId, dropdownId }) => {
      const input = document.getElementById(inputId);
      const dropdown = document.getElementById(dropdownId);
      if (!input || !dropdown) return;

      input.addEventListener('input', (e) => {
        const query = e.target.value.trim();
        clearTimeout(this.searchDebounceTimer);

        if (query.length < 2) {
          dropdown.innerHTML = '';
          dropdown.classList.add('hidden');
          return;
        }

        dropdown.innerHTML = '<div class="p-3 text-xs text-slate-500 flex items-center gap-2"><div class="spinner-sm"></div> Searching cities across Open-Meteo...</div>';
        dropdown.classList.remove('hidden');

        this.searchDebounceTimer = setTimeout(async () => {
          try {
            const results = await API.searchCities(query);
            this.renderSearchResults(results, dropdown, input);
          } catch (err) {
            dropdown.innerHTML = '<div class="p-3 text-xs text-rose-500">Search error. Please check network.</div>';
          }
        }, 300);
      });

      // Close dropdown when clicking outside
      document.addEventListener('click', (e) => {
        if (!input.contains(e.target) && !dropdown.contains(e.target)) {
          dropdown.classList.add('hidden');
        }
      });
    });
  },

  /**
   * Render Search Dropdown Results
   */
  renderSearchResults(results, dropdown, inputElement) {
    if (!results || results.length === 0) {
      dropdown.innerHTML = '<div class="p-3 text-xs text-slate-500">No matching cities found. Try another spelling.</div>';
      dropdown.classList.remove('hidden');
      return;
    }

    dropdown.innerHTML = results.map(city => `
      <div class="search-result-item p-2.5 hover:bg-slate-50 cursor-pointer border-b border-slate-100 flex items-center justify-between"
           data-city='${JSON.stringify(city)}'>
        <div>
          <div class="text-sm font-semibold text-slate-800">${city.name}</div>
          <div class="text-xs text-slate-500">${city.state ? city.state + ', ' : ''}${city.country}</div>
        </div>
        <span class="text-[10px] px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded font-mono">
          ${city.countryCode}
        </span>
      </div>
    `).join('');

    dropdown.classList.remove('hidden');

    dropdown.querySelectorAll('.search-result-item').forEach(el => {
      el.addEventListener('click', () => {
        const cityData = JSON.parse(el.getAttribute('data-city'));
        dropdown.classList.add('hidden');
        inputElement.value = cityData.name;
        this.selectCity(cityData);
      });
    });
  },

  /**
   * Geolocation setup
   */
  setupGeolocation() {
    const geoBtns = document.querySelectorAll('.btn-detect-location');
    geoBtns.forEach(btn => {
      btn.addEventListener('click', async () => {
        const originalText = btn.innerHTML;
        btn.disabled = true;
        btn.innerHTML = '<div class="spinner-sm inline-block mr-1"></div> Detecting...';

        try {
          const loc = await API.getUserLocation();
          const lookup = await API.reverseLookup(loc.latitude, loc.longitude);
          await this.selectCity({
            name: lookup.name,
            state: lookup.state,
            country: lookup.country,
            latitude: loc.latitude,
            longitude: loc.longitude
          });
          if (loc.isFallback) {
            this.showToast(loc.message || 'Location permission not granted. Switched to Pune (MIT AOE)', 'info');
          } else {
            this.showToast(`Location detected: ${lookup.name}`, 'success');
          }
        } catch (err) {
          // Gracefully default to Pune (MIT AOE)
          await this.selectCity(CONFIG.defaultCity);
          this.showToast('Using campus location: Pune (MIT AOE)', 'info');
        } finally {
          btn.disabled = false;
          btn.innerHTML = originalText;
          if (window.lucide) window.lucide.createIcons();
        }
      });
    });
  },

  /**
   * Select City & Fetch Data
   */
  async selectCity(cityObj) {
    this.currentCity = { ...cityObj };
    this.showGlobalLoading(true);

    try {
      await this.loadCityAirQuality(this.currentCity);
      if (this.currentAirQuality?.isCalibratedFallback) {
        this.showToast(`Air quality loaded for ${this.currentCity.name} (CPCB baseline)`, 'info');
      } else {
        this.showToast(`Air quality updated for ${this.currentCity.name}`, 'success');
      }

      // If on home view, prompt or seamlessly take to dashboard
      if (this.activeView === 'home-view') {
        this.switchView('dashboard-view');
      }
    } catch (err) {
      console.warn('AirCare: Error loading city air quality, activating resilient fallback', err);
      // Resilience fallback: generate calibrated baseline
      this.currentAirQuality = API.generateCalibratedAirQuality(this.currentCity.latitude, this.currentCity.longitude);
      this.renderDashboardView();
      this.renderHomeOverview();
      this.renderHealthAdvisory();
      this.showToast(`Air quality loaded for ${this.currentCity.name}`, 'info');
    } finally {
      this.showGlobalLoading(false);
    }
  },

  async selectCityByCoords(lat, lon, cityName = 'Selected Location') {
    const lookup = await API.reverseLookup(lat, lon);
    await this.selectCity({
      name: lookup.name || cityName,
      state: lookup.state,
      country: lookup.country,
      latitude: lat,
      longitude: lon
    });
  },

  /**
   * Callback when user clicks on Map
   */
  async onMapLocationSelected(lat, lon) {
    this.showToast('Fetching air quality for clicked coordinate...', 'info');
    try {
      const lookup = await API.reverseLookup(lat, lon);
      await this.selectCity({
        name: lookup.name,
        state: lookup.state,
        country: lookup.country,
        latitude: lat,
        longitude: lon
      });
    } catch (err) {
      this.showToast('Failed to retrieve location data', 'error');
    }
  },

  /**
   * Load and Render Air Quality Data for Selected City
   */
  async loadCityAirQuality(city) {
    const aqData = await API.fetchAirQuality(city.latitude, city.longitude);
    this.currentAirQuality = aqData;

    // Update UI components across views
    this.renderDashboardView();
    this.renderHomeOverview();
    this.renderHealthAdvisory();

    // Update map if active
    if (PollutionMap.map) {
      PollutionMap.setActiveLocation(city, aqData);
    }

    // Refresh charts if on analytics view
    if (this.activeView === 'analytics-view') {
      this.refreshAnalyticsCharts();
    }
  },

  /**
   * Render Dashboard Elements
   */
  renderDashboardView() {
    if (!this.currentAirQuality) return;

    const aq = this.currentAirQuality;
    const cpcb = aq.cpcb;

    // Header info
    document.querySelectorAll('.current-city-name').forEach(el => el.textContent = this.currentCity.name);
    document.querySelectorAll('.current-city-region').forEach(el => {
      el.textContent = `${this.currentCity.state ? this.currentCity.state + ', ' : ''}${this.currentCity.country}`;
    });

    const lastUpdated = new Date(aq.fetchedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    document.querySelectorAll('.current-updated-time').forEach(el => el.textContent = lastUpdated);

    // Main AQI Value & Badge
    const elAqiVal = document.getElementById('dash-aqi-value');
    const elAqiCat = document.getElementById('dash-aqi-category');
    const elAqiCard = document.getElementById('dash-main-aqi-card');
    const elDominant = document.getElementById('dash-dominant-pollutant');
    const elHealthImpact = document.getElementById('dash-health-impact');

    const displayAqi = this.activeAqiScale === 'cpcb' ? cpcb.aqi : aq.usAqi;
    const displayCategory = this.activeAqiScale === 'cpcb' ? cpcb.category : AQICalculator.getUsCategory(aq.usAqi).name;
    const displayColor = this.activeAqiScale === 'cpcb' ? cpcb.categoryColor : AQICalculator.getUsCategory(aq.usAqi).color;

    if (elAqiVal) {
      elAqiVal.textContent = displayAqi;
      elAqiVal.style.color = displayColor;
    }
    if (elAqiCat) {
      elAqiCat.textContent = displayCategory;
      elAqiCat.style.backgroundColor = `${displayColor}18`;
      elAqiCat.style.color = displayColor;
      elAqiCat.style.borderColor = `${displayColor}40`;
    }
    if (elDominant) elDominant.textContent = cpcb.dominantPollutant;
    if (elHealthImpact) elHealthImpact.textContent = cpcb.healthImpact;

    // Weather Dispersion context
    const elTemp = document.getElementById('dash-weather-temp');
    const elHumidity = document.getElementById('dash-weather-humidity');
    const elWind = document.getElementById('dash-weather-wind');
    if (elTemp) elTemp.textContent = `${aq.weather.temperature_2m || 25}°C`;
    if (elHumidity) elHumidity.textContent = `${aq.weather.relative_humidity_2m || 50}%`;
    if (elWind) elWind.textContent = `${aq.weather.wind_speed_10m || 8} km/h`;

    // 6 Primary Pollutants Cards
    const curr = aq.current;
    this.updatePollutantCard('pm2_5', curr.pm2_5, 60, 'PM2.5', 'µg/m³');
    this.updatePollutantCard('pm10', curr.pm10, 100, 'PM10', 'µg/m³');
    this.updatePollutantCard('co', curr.carbon_monoxide ? (curr.carbon_monoxide / 1000).toFixed(2) : '--', 2.0, 'CO', 'mg/m³');
    this.updatePollutantCard('no2', curr.nitrogen_dioxide, 80, 'NO₂', 'µg/m³');
    this.updatePollutantCard('so2', curr.sulphur_dioxide, 80, 'SO₂', 'µg/m³');
    this.updatePollutantCard('o3', curr.ozone, 100, 'O₃', 'µg/m³');

    // Scale Switcher Buttons
    const btnCpcb = document.getElementById('btn-scale-cpcb');
    const btnUs = document.getElementById('btn-scale-us');
    if (btnCpcb && btnUs) {
      if (this.activeAqiScale === 'cpcb') {
        btnCpcb.className = 'px-3 py-1 text-xs font-semibold rounded-md bg-emerald-600 text-white shadow-sm';
        btnUs.className = 'px-3 py-1 text-xs font-semibold rounded-md bg-slate-100 text-slate-700 hover:bg-slate-200';
      } else {
        btnCpcb.className = 'px-3 py-1 text-xs font-semibold rounded-md bg-slate-100 text-slate-700 hover:bg-slate-200';
        btnUs.className = 'px-3 py-1 text-xs font-semibold rounded-md bg-emerald-600 text-white shadow-sm';
      }
    }

    if (window.lucide) window.lucide.createIcons();
  },

  updatePollutantCard(idPrefix, value, standardLimit, name, unit) {
    const valEl = document.getElementById(`dash-${idPrefix}-val`);
    const barEl = document.getElementById(`dash-${idPrefix}-bar`);
    const statusEl = document.getElementById(`dash-${idPrefix}-status`);

    if (!valEl) return;

    if (value === null || value === undefined || isNaN(value)) {
      valEl.textContent = '--';
      if (barEl) barEl.style.width = '0%';
      return;
    }

    const numVal = parseFloat(value);
    valEl.textContent = `${numVal.toFixed(1)} ${unit}`;

    // Ratio against 24h standard limit
    const pct = Math.min(100, Math.round((numVal / standardLimit) * 100));
    if (barEl) {
      barEl.style.width = `${pct}%`;
      if (pct > 100) {
        barEl.style.backgroundColor = '#ef4444';
      } else if (pct > 60) {
        barEl.style.backgroundColor = '#f59e0b';
      } else {
        barEl.style.backgroundColor = '#10b981';
      }
    }

    if (statusEl) {
      if (numVal <= standardLimit) {
        statusEl.textContent = 'Within Safe Limit';
        statusEl.className = 'text-[11px] font-medium text-emerald-600';
      } else {
        const factor = (numVal / standardLimit).toFixed(1);
        statusEl.textContent = `${factor}x Above Limit`;
        statusEl.className = 'text-[11px] font-bold text-rose-600';
      }
    }
  },

  /**
   * Render Home View Highlights
   */
  renderHomeOverview() {
    if (!this.currentAirQuality) return;

    const aq = this.currentAirQuality;
    const cpcb = aq.cpcb;

    const heroAqi = document.getElementById('hero-quick-aqi');
    const heroCat = document.getElementById('hero-quick-cat');
    const heroCity = document.getElementById('hero-quick-city');

    if (heroAqi) {
      heroAqi.textContent = cpcb.aqi;
      heroAqi.style.color = cpcb.categoryColor;
    }
    if (heroCat) {
      heroCat.textContent = cpcb.category;
      heroCat.style.color = cpcb.categoryColor;
      heroCat.style.backgroundColor = `${cpcb.categoryColor}15`;
    }
    if (heroCity) {
      heroCity.textContent = this.currentCity.name;
    }
  },

  /**
   * Health Advisory View
   */
  renderHealthAdvisory() {
    if (!this.currentAirQuality) return;

    const aqi = this.currentAirQuality.cpcb.aqi;
    const dominant = this.currentAirQuality.cpcb.dominantPollutant;
    const adv = HealthAdvisory.getAdvisory(aqi, dominant);

    const banner = document.getElementById('health-category-banner');
    if (banner) {
      banner.style.backgroundColor = `${adv.color}15`;
      banner.style.borderLeftColor = adv.color;
    }

    const setHealthText = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };

    setHealthText('health-aqi-number', adv.aqi);
    setHealthText('health-category-title', adv.category);
    setHealthText('health-general-advice', adv.generalAdvise);
    setHealthText('health-outdoor-advice', adv.outdoorExercise);
    setHealthText('health-children-elderly', adv.childrenElderly);
    setHealthText('health-sensitive-advice', adv.sensitiveGroups);
    setHealthText('health-mask-guidance', adv.maskRecommendation);
    setHealthText('health-ventilation-guidance', adv.ventilationAdvice);
    setHealthText('health-purifier-guidance', adv.purifierAdvice);
  },

  /**
   * Analytics Charts Refresh
   */
  refreshAnalyticsCharts() {
    if (!this.currentAirQuality) return;

    const hourly = this.currentAirQuality.hourly;
    AnalyticsCharts.renderHourlyAqiChart('chart-hourly-aqi', hourly);
    AnalyticsCharts.renderParticulateChart('chart-particulate', hourly);
    AnalyticsCharts.renderPollutantDistributionChart('chart-pollutant-donut', this.currentAirQuality.cpcb);

    // Comparative bar chart with preset key cities
    this.renderComparativeCityChart();
  },

  async renderComparativeCityChart() {
    const keyCities = [
      { name: this.currentCity.name, lat: this.currentCity.latitude, lon: this.currentCity.longitude },
      { name: 'New Delhi', lat: 28.65195, lon: 77.23149 },
      { name: 'Mumbai', lat: 19.0760, lon: 72.8777 },
      { name: 'Bengaluru', lat: 12.9716, lon: 77.5946 },
      { name: 'London', lat: 51.5074, lon: -0.1278 }
    ];

    // Deduplicate if current city is already among them
    const unique = [];
    const seen = new Set();
    for (const c of keyCities) {
      if (!seen.has(c.name)) {
        seen.add(c.name);
        unique.push(c);
      }
    }

    const fetchedCitiesData = [];
    for (const c of unique) {
      try {
        const aq = await API.fetchAirQuality(c.lat, c.lon);
        fetchedCitiesData.push({
          name: c.name,
          aqi: aq.cpcb.aqi,
          pm2_5: aq.current.pm2_5 || 0,
          pm10: aq.current.pm10 || 0
        });
      } catch (e) {
        // Skip
      }
    }

    AnalyticsCharts.renderCityComparisonChart('chart-city-comparison', fetchedCitiesData);
  },

  /**
   * Carbon Calculator UI Wiring
   */
  setupCalculator() {
    const calcBtn = document.getElementById('btn-run-calculator');
    if (!calcBtn) return;

    const runCalculation = () => {
      const inputs = {
        commuteDistanceKm: parseFloat(document.getElementById('calc-commute-km')?.value) || 0,
        vehicleType: document.getElementById('calc-vehicle-type')?.value || 'petrolCar',
        carpoolingPersons: parseInt(document.getElementById('calc-carpool')?.value) || 1,
        electricityKwhMonth: parseFloat(document.getElementById('calc-electricity-kwh')?.value) || 0,
        lpgCylindersMonth: parseFloat(document.getElementById('calc-lpg-cylinders')?.value) || 0,
        flightHoursYear: parseFloat(document.getElementById('calc-flight-hours')?.value) || 0,
        dietType: document.getElementById('calc-diet')?.value || 'omnivore'
      };

      const result = CarbonCalculator.calculate(inputs);

      // Render Outputs
      document.getElementById('calc-res-annual-tons').textContent = `${result.annualMetricTons} Tons`;
      document.getElementById('calc-res-daily-kg').textContent = `${result.dailyKg} kg`;
      document.getElementById('calc-res-monthly-kg').textContent = `${result.monthlyKg} kg`;
      document.getElementById('calc-res-trees').textContent = `${result.treesNeeded} Trees`;

      const ratingBadge = document.getElementById('calc-res-rating');
      if (ratingBadge) {
        ratingBadge.textContent = result.benchmark.rating;
        ratingBadge.style.backgroundColor = `${result.benchmark.color}20`;
        ratingBadge.style.color = result.benchmark.color;
      }

      // Progress bars for breakdown
      const setBar = (id, pct, kg) => {
        const bar = document.getElementById(`calc-bar-${id}`);
        const txt = document.getElementById(`calc-txt-${id}`);
        if (bar) bar.style.width = `${pct}%`;
        if (txt) txt.textContent = `${pct}% (${kg} kg)`;
      };

      setBar('transport', result.breakdown.transport.pct, result.breakdown.transport.kg);
      setBar('electricity', result.breakdown.electricity.pct, result.breakdown.electricity.kg);
      setBar('cooking', result.breakdown.cooking.pct, result.breakdown.cooking.kg);
      setBar('flights', result.breakdown.flights.pct, result.breakdown.flights.kg);
      setBar('diet', result.breakdown.diet.pct, result.breakdown.diet.kg);

      // Recommendations list
      const recList = document.getElementById('calc-recommendations-list');
      if (recList) {
        recList.innerHTML = result.recommendations.map(rec => `
          <div class="p-3 bg-slate-50 rounded-lg border border-slate-200">
            <div class="flex items-center justify-between mb-1">
              <span class="text-xs font-bold text-emerald-700 uppercase tracking-wide">${rec.area}</span>
              <span class="text-xs font-semibold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded">Save ${rec.savings}</span>
            </div>
            <h5 class="text-sm font-bold text-slate-800">${rec.title}</h5>
            <p class="text-xs text-slate-600 mt-1">${rec.action}</p>
          </div>
        `).join('');
      }

      if (window.lucide) window.lucide.createIcons();
    };

    calcBtn.addEventListener('click', runCalculation);

    // Auto-run on input change for dynamic reactive feel
    const calcInputs = document.querySelectorAll('.calc-input-field');
    calcInputs.forEach(input => {
      input.addEventListener('input', runCalculation);
    });

    // Run once on start
    runCalculation();
  },

  /**
   * Citizen Pollution Report Form
   */
  setupReportingForm() {
    const form = document.getElementById('pollution-report-form');
    if (!form) return;

    // Photo file preview
    const photoInput = document.getElementById('report-photo-input');
    const photoPreview = document.getElementById('report-photo-preview');
    let photoBase64 = '';

    if (photoInput && photoPreview) {
      photoInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
          if (file.size > 4 * 1024 * 1024) {
            this.showToast('Image size exceeds 4MB limit', 'warning');
            photoInput.value = '';
            return;
          }
          const reader = new FileReader();
          reader.onload = (event) => {
            photoBase64 = event.target.result;
            photoPreview.src = photoBase64;
            photoPreview.classList.remove('hidden');
          };
          reader.readAsDataURL(file);
        } else {
          photoBase64 = '';
          photoPreview.classList.add('hidden');
        }
      });
    }

    // Auto-fill GPS button on form
    const gpsBtn = document.getElementById('btn-report-autoloc');
    if (gpsBtn) {
      gpsBtn.addEventListener('click', async () => {
        try {
          gpsBtn.innerHTML = '<div class="spinner-sm"></div> Detecting...';
          const coords = await API.getUserLocation();
          const lookup = await API.reverseLookup(coords.latitude, coords.longitude);
          document.getElementById('report-location').value = lookup.displayName;
          document.getElementById('report-lat').value = coords.latitude.toFixed(5);
          document.getElementById('report-lon').value = coords.longitude.toFixed(5);
          this.showToast('GPS coordinates filled', 'success');
        } catch (err) {
          this.showToast(err.message, 'error');
        } finally {
          gpsBtn.innerHTML = 'Auto-detect GPS';
        }
      });
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const locationVal = document.getElementById('report-location')?.value.trim();
      const descVal = document.getElementById('report-description')?.value.trim();

      if (!locationVal || !descVal) {
        this.showToast('Please fill in both location and incident description', 'warning');
        return;
      }

      const reportPayload = {
        reporterName: document.getElementById('report-name')?.value.trim() || 'Anonymous Citizen',
        category: document.getElementById('report-category')?.value || 'garbage_burning',
        severity: document.getElementById('report-severity')?.value || 'Medium',
        location: locationVal,
        latitude: document.getElementById('report-lat')?.value || null,
        longitude: document.getElementById('report-lon')?.value || null,
        description: descVal,
        photoUrl: photoBase64
      };

      const submitBtn = document.getElementById('btn-submit-report');
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<div class="spinner-sm inline-block mr-1"></div> Submitting to Database...';

      try {
        const created = await ReportsManager.submitReport(reportPayload);
        
        // Show confirmation modal
        document.getElementById('confirm-tracking-id').textContent = created.id;
        document.getElementById('confirm-report-modal').classList.remove('hidden');

        // Reset form
        form.reset();
        photoBase64 = '';
        if (photoPreview) photoPreview.classList.add('hidden');

        this.showToast('Environmental report submitted successfully!', 'success');
        this.renderPublicReportsList();
      } catch (err) {
        this.showToast('Submission error. Stored locally.', 'error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Submit Environmental Report';
      }
    });

    // Initial render of community report feed
    this.renderPublicReportsList();
  },

  async renderPublicReportsList() {
    const container = document.getElementById('public-reports-feed');
    if (!container) return;

    const reports = await ReportsManager.getAllReports();
    if (!reports || reports.length === 0) {
      container.innerHTML = '<div class="text-sm text-slate-400 py-6 text-center">No community reports submitted yet.</div>';
      return;
    }

    // Display recent 6 reports
    container.innerHTML = reports.slice(0, 6).map(r => {
      const dateStr = new Date(r.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' });
      return `
        <div class="p-3 bg-white border border-slate-200 rounded-lg shadow-sm hover:border-slate-300 transition">
          <div class="flex items-center justify-between text-xs mb-1">
            <span class="font-mono font-bold text-sky-700">${r.id}</span>
            <span class="text-slate-400">${dateStr}</span>
          </div>
          <h5 class="text-sm font-bold text-slate-800">${r.categoryName}</h5>
          <p class="text-xs text-slate-500 truncate mb-2">${r.location}</p>
          <div class="flex items-center justify-between text-xs">
            <span class="px-2 py-0.5 rounded text-[11px] font-semibold ${
              r.status === 'Pending Review' ? 'bg-amber-50 text-amber-700' :
              r.status.includes('Resolved') ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-blue-700'
            }">${r.status}</span>
            <span class="text-[11px] text-slate-400">${r.reporterName}</span>
          </div>
        </div>
      `;
    }).join('');
  },

  /**
   * Interactive Air Quality Quiz
   */
  setupQuiz() {
    const container = document.getElementById('quiz-container');
    if (!container) return;

    let currentQ = 0;
    let score = 0;
    const questions = EducationData.quizQuestions;

    const renderQuestion = () => {
      if (currentQ >= questions.length) {
        container.innerHTML = `
          <div class="text-center py-8">
            <div class="inline-block p-4 bg-emerald-100 text-emerald-700 rounded-full mb-3">
              <i data-lucide="award" class="w-10 h-10"></i>
            </div>
            <h4 class="text-xl font-bold text-slate-800 mb-2">Quiz Completed!</h4>
            <p class="text-base font-semibold text-slate-600 mb-4">
              Your Air Quality IQ Score: <span class="text-emerald-600 text-2xl font-black">${score} / ${questions.length}</span>
            </p>
            <p class="text-xs text-slate-500 max-w-md mx-auto mb-6">
              ${score === questions.length ? 'Outstanding! Perfect comprehension of environmental particulate dynamics and CPCB standards.' :
                score >= 3 ? 'Good environmental awareness! Review the CPCB breakpoints and atmospheric inversion notes.' :
                'Keep learning! Explore our EVS syllabus awareness guides above.'}
            </p>
            <button id="btn-restart-quiz" class="px-5 py-2.5 bg-emerald-600 text-white font-semibold rounded-lg hover:bg-emerald-700 transition">
              Retake Quiz
            </button>
          </div>
        `;
        document.getElementById('btn-restart-quiz')?.addEventListener('click', () => {
          currentQ = 0;
          score = 0;
          renderQuestion();
        });
        if (window.lucide) window.lucide.createIcons();
        return;
      }

      const q = questions[currentQ];
      container.innerHTML = `
        <div>
          <div class="flex items-center justify-between text-xs text-slate-500 mb-3">
            <span>Question ${currentQ + 1} of ${questions.length}</span>
            <span class="font-bold text-emerald-600">Score: ${score}</span>
          </div>
          <h4 class="text-base font-bold text-slate-800 mb-4">${q.question}</h4>
          <div class="space-y-2 mb-4" id="quiz-options-list">
            ${q.options.map((opt, i) => `
              <button class="quiz-option-btn w-full text-left p-3 text-sm rounded-lg border border-slate-200 hover:bg-slate-50 transition" data-index="${i}">
                <span class="inline-block w-6 font-bold text-slate-400">${String.fromCharCode(65 + i)}.</span> ${opt}
              </button>
            `).join('')}
          </div>
          <div id="quiz-feedback" class="hidden p-3 rounded-lg text-xs mb-4"></div>
          <button id="btn-next-question" class="hidden px-4 py-2 bg-slate-800 text-white font-semibold rounded-lg text-xs hover:bg-slate-900 transition">
            Next Question &rarr;
          </button>
        </div>
      `;

      container.querySelectorAll('.quiz-option-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const selectedIdx = parseInt(btn.getAttribute('data-index'));
          const feedback = document.getElementById('quiz-feedback');
          const nextBtn = document.getElementById('btn-next-question');

          container.querySelectorAll('.quiz-option-btn').forEach(b => b.disabled = true);

          if (selectedIdx === q.correct) {
            btn.classList.add('bg-emerald-100', 'border-emerald-500', 'text-emerald-900', 'font-semibold');
            score++;
            feedback.className = 'p-3 rounded-lg text-xs mb-4 bg-emerald-50 text-emerald-800 border border-emerald-200';
            feedback.innerHTML = `<strong>Correct!</strong> ${q.explanation}`;
          } else {
            btn.classList.add('bg-rose-100', 'border-rose-500', 'text-rose-900');
            // Highlight correct one
            const correctBtn = container.querySelector(`[data-index="${q.correct}"]`);
            if (correctBtn) correctBtn.classList.add('bg-emerald-50', 'border-emerald-400', 'font-bold');
            feedback.className = 'p-3 rounded-lg text-xs mb-4 bg-rose-50 text-rose-800 border border-rose-200';
            feedback.innerHTML = `<strong>Incorrect.</strong> ${q.explanation}`;
          }

          feedback.classList.remove('hidden');
          nextBtn.classList.remove('hidden');

          nextBtn.addEventListener('click', () => {
            currentQ++;
            renderQuestion();
          });
        });
      });
    };

    renderQuestion();
  },

  /**
   * Eco Action Pledge System
   */
  setupPledges() {
    const PLEDGE_KEY = 'AIRCARE_USER_PLEDGES';
    let pledges = JSON.parse(localStorage.getItem(PLEDGE_KEY)) || {};

    const updatePledgeCount = () => {
      const count = Object.values(pledges).filter(Boolean).length;
      const countEl = document.getElementById('eco-pledge-counter');
      if (countEl) countEl.textContent = count;
    };

    document.querySelectorAll('[data-pledge-id]').forEach(btn => {
      const id = btn.getAttribute('data-pledge-id');
      if (pledges[id]) {
        btn.classList.add('bg-emerald-700', 'text-white');
        btn.innerHTML = '<i data-lucide="check" class="w-4 h-4 inline mr-1"></i> Pledged!';
      }

      btn.addEventListener('click', () => {
        pledges[id] = !pledges[id];
        localStorage.setItem(PLEDGE_KEY, JSON.stringify(pledges));
        if (pledges[id]) {
          btn.classList.add('bg-emerald-700', 'text-white');
          btn.innerHTML = '<i data-lucide="check" class="w-4 h-4 inline mr-1"></i> Pledged!';
          this.showToast('Thank you for pledging to protect our air!', 'success');
        } else {
          btn.classList.remove('bg-emerald-700', 'text-white');
          btn.innerHTML = 'Take This Pledge';
        }
        updatePledgeCount();
        if (window.lucide) window.lucide.createIcons();
      });
    });

    updatePledgeCount();
  },

  renderDailyEcoTip() {
    const tip = EducationData.getTodaysTip();
    const elTitle = document.getElementById('daily-tip-title');
    const elCategory = document.getElementById('daily-tip-category');
    const elText = document.getElementById('daily-tip-text');
    const elImpact = document.getElementById('daily-tip-impact');

    if (elTitle) elTitle.textContent = tip.title;
    if (elCategory) elCategory.textContent = tip.category;
    if (elText) elText.textContent = tip.tip;
    if (elImpact) elImpact.textContent = tip.impact;
  },

  /**
   * Supabase Connection Modal
   */
  setupDatabaseModal() {
    const modal = document.getElementById('supabase-config-modal');
    const openBtns = document.querySelectorAll('.btn-open-supabase-modal');
    const closeBtn = document.getElementById('btn-close-supabase-modal');
    const saveBtn = document.getElementById('btn-save-supabase-config');
    const testBtn = document.getElementById('btn-test-supabase');

    if (!modal) return;

    openBtns.forEach(b => b.addEventListener('click', () => {
      document.getElementById('input-supabase-url').value = CONFIG.supabase.getUrl();
      document.getElementById('input-supabase-key').value = CONFIG.supabase.getKey();
      modal.classList.remove('hidden');
    }));

    closeBtn?.addEventListener('click', () => modal.classList.add('hidden'));

    saveBtn?.addEventListener('click', () => {
      const u = document.getElementById('input-supabase-url').value;
      const k = document.getElementById('input-supabase-key').value;
      CONFIG.supabase.setCredentials(u, k);
      ReportsManager.initSupabase();
      this.showToast('Database configuration saved!', 'success');
      modal.classList.add('hidden');
    });

    testBtn?.addEventListener('click', async () => {
      testBtn.innerHTML = '<div class="spinner-sm"></div> Testing...';
      const u = document.getElementById('input-supabase-url').value.trim();
      const k = document.getElementById('input-supabase-key').value.trim();

      if (!u || !k || !window.supabase) {
        this.showToast('Please provide both URL and Anon Key', 'warning');
        testBtn.innerHTML = 'Test Connection';
        return;
      }

      try {
        const client = window.supabase.createClient(u, k);
        const { data, error } = await client.from('pollution_reports').select('count', { count: 'exact', head: true });
        if (error) throw error;
        this.showToast('Connected to Supabase successfully!', 'success');
      } catch (err) {
        this.showToast(`Connection failed: ${err.message || 'Check credentials'}`, 'error');
      } finally {
        testBtn.innerHTML = 'Test Connection';
      }
    });
  },

  /**
   * Scale Switcher
   */
  toggleAqiScale(scale) {
    this.activeAqiScale = scale;
    this.renderDashboardView();
  },

  /**
   * Global Toast Notification
   */
  showToast(message, type = 'info') {
    const toast = document.getElementById('app-toast');
    if (!toast) return;

    const colors = {
      success: 'bg-emerald-600 text-white',
      error: 'bg-rose-600 text-white',
      warning: 'bg-amber-600 text-white',
      info: 'bg-slate-800 text-white'
    };

    toast.className = `fixed bottom-5 right-5 z-50 px-4 py-3 rounded-lg shadow-xl text-sm font-medium flex items-center gap-2 transform transition-all duration-300 ${colors[type] || colors.info}`;
    toast.innerHTML = `<span>${message}</span>`;
    toast.classList.remove('opacity-0', 'pointer-events-none', 'translate-y-2');

    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      toast.classList.add('opacity-0', 'pointer-events-none', 'translate-y-2');
    }, 3800);
  },

  showGlobalLoading(show) {
    const loader = document.getElementById('global-loader');
    if (loader) {
      if (show) loader.classList.remove('hidden');
      else loader.classList.add('hidden');
    }
  }
};

window.App = App;
