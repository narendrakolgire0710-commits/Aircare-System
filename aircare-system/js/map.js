/**
 * AirCare - Interactive Air Pollution Map Module
 * Leaflet.js with OpenStreetMap Tiles and Dynamic AQI Overlays
 * EVS Engineering College Project
 */

const PollutionMap = {
  map: null,
  activeMarker: null,
  presetLayerGroup: null,
  customMarkersGroup: null,

  /**
   * Initialize Leaflet map
   * @param {string} containerId - DOM container ID
   * @param {number} lat - initial latitude
   * @param {number} lon - initial longitude
   * @param {number} zoom - initial zoom level
   */
  init(containerId = 'air-quality-map', lat = 20.5937, lon = 78.9629, zoom = 5) {
    const container = document.getElementById(containerId);
    if (!container) return;

    // Destroy existing instance if any
    if (this.map) {
      this.map.remove();
      this.map = null;
    }

    // Initialize Leaflet Map
    this.map = L.map(containerId, {
      center: [lat, lon],
      zoom: zoom,
      minZoom: 3,
      maxZoom: 18,
      zoomControl: true
    });

    // Add CartoDB Positron or OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a> contributors | Data: Open-Meteo',
      maxZoom: 19
    }).addTo(this.map);

    this.presetLayerGroup = L.layerGroup().addTo(this.map);
    this.customMarkersGroup = L.layerGroup().addTo(this.map);

    // Click on map to fetch AQI for any coordinate
    this.map.on('click', async (e) => {
      const { lat, lng } = e.latlng;
      window.App?.onMapLocationSelected(lat, lng);
    });

    // Populate preset markers
    this.loadPresetMarkers();
  },

  /**
   * Helper to create custom SVG/HTML marker pins with AQI values
   */
  createPinIcon(aqi, color = '#10b981', label = '') {
    return L.divIcon({
      className: 'custom-map-pin',
      html: `
        <div class="map-pin-badge" style="background-color: ${color}; box-shadow: 0 4px 12px ${color}88;">
          <span class="map-pin-val">${aqi || '--'}</span>
          <div class="map-pin-pulse" style="border-color: ${color};"></div>
        </div>
      `,
      iconSize: [44, 44],
      iconAnchor: [22, 22],
      popupAnchor: [0, -20]
    });
  },

  /**
   * Set active selected city marker
   */
  setActiveLocation(cityObj, aqData) {
    if (!this.map) return;

    const lat = cityObj.latitude;
    const lon = cityObj.longitude;
    const aqi = aqData.cpcb.aqi;
    const color = aqData.cpcb.categoryColor;

    if (this.activeMarker) {
      this.customMarkersGroup.removeLayer(this.activeMarker);
    }

    const pinIcon = this.createPinIcon(aqi, color, cityObj.name);

    this.activeMarker = L.marker([lat, lon], { icon: pinIcon }).addTo(this.customMarkersGroup);

    const popupHtml = `
      <div class="map-popup-card">
        <div class="map-popup-header" style="border-left: 4px solid ${color};">
          <h4 class="font-bold text-slate-800">${cityObj.name}</h4>
          <span class="text-xs text-slate-500">${cityObj.state ? cityObj.state + ', ' : ''}${cityObj.country}</span>
        </div>
        <div class="map-popup-body">
          <div class="flex items-center justify-between my-2">
            <div>
              <span class="text-2xl font-black" style="color: ${color};">${aqi}</span>
              <span class="text-xs font-semibold ml-1 text-slate-600">CPCB AQI</span>
            </div>
            <span class="px-2 py-0.5 rounded text-xs font-bold" style="background-color: ${color}20; color: ${color};">
              ${aqData.cpcb.category}
            </span>
          </div>
          <div class="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-2 rounded border border-slate-100 my-2">
            <div><strong>PM2.5:</strong> ${aqData.current.pm2_5 ? aqData.current.pm2_5.toFixed(1) : '--'} µg/m³</div>
            <div><strong>PM10:</strong> ${aqData.current.pm10 ? aqData.current.pm10.toFixed(1) : '--'} µg/m³</div>
            <div><strong>Dominant:</strong> ${aqData.cpcb.dominantPollutant}</div>
            <div><strong>Temp:</strong> ${aqData.weather.temperature_2m}°C</div>
          </div>
          <p class="text-xs text-slate-600 mb-2">${aqData.cpcb.healthImpact}</p>
          <div class="text-[10px] text-slate-400 border-t pt-1">
            Modeled atmospheric chemical data (Copernicus / Open-Meteo)
          </div>
        </div>
      </div>
    `;

    this.activeMarker.bindPopup(popupHtml).openPopup();
    this.map.flyTo([lat, lon], 10, { duration: 1.2 });
  },

  /**
   * Load regional sample markers to show comparative pollution landscape
   */
  async loadPresetMarkers() {
    if (!this.presetLayerGroup) return;
    this.presetLayerGroup.clearLayers();

    // Pick top key representative cities
    const samples = CONFIG.presetCities.slice(0, 8);

    for (const city of samples) {
      try {
        // Quick fetch for marker display
        const aq = await API.fetchAirQuality(city.lat, city.lon);
        const aqi = aq.cpcb.aqi;
        const color = aq.cpcb.categoryColor;

        const pin = this.createPinIcon(aqi, color, city.name);
        const marker = L.marker([city.lat, city.lon], { icon: pin }).addTo(this.presetLayerGroup);

        marker.bindPopup(`
          <div class="p-2 text-xs">
            <strong class="text-sm block text-slate-800">${city.name}</strong>
            <div class="my-1 font-semibold" style="color: ${color};">
              CPCB AQI: ${aqi} (${aq.cpcb.category})
            </div>
            <div>PM2.5: ${aq.current.pm2_5} µg/m³ | PM10: ${aq.current.pm10} µg/m³</div>
            <button onclick="window.App.selectCityByCoords(${city.lat}, ${city.lon}, '${city.name}')" 
              class="mt-2 text-xs bg-emerald-600 hover:bg-emerald-700 text-white px-2 py-1 rounded w-full">
              View Detailed Dashboard
            </button>
          </div>
        `);
      } catch (err) {
        // Continue if any city fails
      }
    }
  },

  invalidateSize() {
    if (this.map) {
      setTimeout(() => {
        this.map.invalidateSize();
      }, 300);
    }
  }
};

window.PollutionMap = PollutionMap;
