/**
 * AirCare - Scientific Air Quality Analytics & Charts Module
 * Powered by Chart.js 4.x
 * EVS Engineering College Project
 */

const AnalyticsCharts = {
  hourlyAqiChart: null,
  particulateChart: null,
  pollutantDistributionChart: null,
  cityComparisonChart: null,

  /**
   * Render or update the 24-48 Hour AQI Trend Line Chart
   */
  renderHourlyAqiChart(canvasId, hourlyData) {
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    if (this.hourlyAqiChart) {
      this.hourlyAqiChart.destroy();
    }

    const times = hourlyData.time || [];
    const usAqi = hourlyData.us_aqi || [];
    const pm25 = hourlyData.pm2_5 || [];
    const pm10 = hourlyData.pm10 || [];

    // Slice 36 hours for optimal clarity (past 12 hours + next 24 hours)
    const displayCount = Math.min(times.length, 36);
    const labels = [];
    const aqiValues = [];

    for (let i = 0; i < displayCount; i++) {
      const d = new Date(times[i]);
      const hourStr = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      labels.push(hourStr);
      
      // Calculate estimated Indian CPCB AQI from hourly PM2.5 / PM10
      const subPm25 = AQICalculator.calculateCpcbSubIndex('pm2_5', pm25[i] || 0) || 0;
      const subPm10 = AQICalculator.calculateCpcbSubIndex('pm10', pm10[i] || 0) || 0;
      aqiValues.push(Math.max(subPm25, subPm10));
    }

    this.hourlyAqiChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [{
          label: 'CPCB National AQI',
          data: aqiValues,
          borderColor: '#0284c7',
          backgroundColor: 'rgba(2, 132, 199, 0.12)',
          fill: true,
          tension: 0.35,
          borderWidth: 2.5,
          pointRadius: 3,
          pointHoverRadius: 6,
          pointBackgroundColor: aqiValues.map(v => AQICalculator.getCpcbCategory(v).color)
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false
        },
        plugins: {
          legend: {
            display: true,
            position: 'top',
            labels: { font: { family: 'Inter, system-ui', size: 12 } }
          },
          tooltip: {
            callbacks: {
              afterLabel: function(context) {
                const val = context.raw;
                const cat = AQICalculator.getCpcbCategory(val);
                return `Category: ${cat.name} (${cat.desc})`;
              }
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            title: { display: true, text: 'Air Quality Index (AQI)', font: { size: 11, weight: 'bold' } },
            grid: { color: 'rgba(226, 232, 240, 0.8)' }
          },
          x: {
            grid: { display: false },
            ticks: { maxTicksLimit: 12, font: { size: 10 } }
          }
        }
      }
    });
  },

  /**
   * Render PM2.5 and PM10 Particulate Matter Variation Chart
   */
  renderParticulateChart(canvasId, hourlyData) {
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    if (this.particulateChart) {
      this.particulateChart.destroy();
    }

    const times = hourlyData.time || [];
    const pm25 = hourlyData.pm2_5 || [];
    const pm10 = hourlyData.pm10 || [];
    const displayCount = Math.min(times.length, 36);

    const labels = [];
    const pm25Data = [];
    const pm10Data = [];

    for (let i = 0; i < displayCount; i++) {
      const d = new Date(times[i]);
      labels.push(d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      pm25Data.push(pm25[i] ? Number(pm25[i].toFixed(1)) : 0);
      pm10Data.push(pm10[i] ? Number(pm10[i].toFixed(1)) : 0);
    }

    this.particulateChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'PM2.5 (Fine Particles ≤2.5µm)',
            data: pm25Data,
            borderColor: '#ef4444',
            backgroundColor: 'rgba(239, 68, 68, 0.08)',
            fill: false,
            tension: 0.3,
            borderWidth: 2,
            pointRadius: 2
          },
          {
            label: 'PM10 (Respirable Particles ≤10µm)',
            data: pm10Data,
            borderColor: '#f59e0b',
            backgroundColor: 'rgba(245, 158, 11, 0.08)',
            fill: false,
            tension: 0.3,
            borderWidth: 2,
            pointRadius: 2
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { position: 'top', labels: { font: { size: 11 } } },
          tooltip: {
            callbacks: {
              label: (ctx) => `${ctx.dataset.label}: ${ctx.raw} µg/m³`
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            title: { display: true, text: 'Concentration (µg/m³)', font: { size: 11, weight: 'bold' } },
            grid: { color: 'rgba(226, 232, 240, 0.8)' }
          },
          x: {
            grid: { display: false },
            ticks: { maxTicksLimit: 12, font: { size: 10 } }
          }
        }
      }
    });
  },

  /**
   * Render Pollutant Sub-Index Breakdown Doughnut Chart
   */
  renderPollutantDistributionChart(canvasId, cpcbAssessment) {
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    if (this.pollutantDistributionChart) {
      this.pollutantDistributionChart.destroy();
    }

    const subIndices = cpcbAssessment.subIndices;
    const labels = [];
    const values = [];
    const bgColors = [
      '#ef4444', // PM2.5
      '#f59e0b', // PM10
      '#3b82f6', // NO2
      '#10b981', // SO2
      '#8b5cf6', // CO
      '#ec4899'  // O3
    ];

    for (const [key, item] of Object.entries(subIndices)) {
      labels.push(item.name);
      values.push(item.subIndex || 10);
    }

    this.pollutantDistributionChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: labels,
        datasets: [{
          data: values,
          backgroundColor: bgColors,
          borderWidth: 2,
          borderColor: '#ffffff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: {
          legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11 } } },
          tooltip: {
            callbacks: {
              label: function(context) {
                const pollutant = context.label;
                const subVal = context.raw;
                return `${pollutant} Sub-Index: ${subVal}`;
              }
            }
          }
        }
      }
    });
  },

  /**
   * Render Multi-City Comparative Bar Chart
   */
  renderCityComparisonChart(canvasId, citiesData) {
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    if (this.cityComparisonChart) {
      this.cityComparisonChart.destroy();
    }

    const labels = citiesData.map(c => c.name);
    const aqiData = citiesData.map(c => c.aqi);
    const pm25Data = citiesData.map(c => c.pm2_5);
    const pm10Data = citiesData.map(c => c.pm10);

    this.cityComparisonChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'CPCB AQI',
            data: aqiData,
            backgroundColor: aqiData.map(v => AQICalculator.getCpcbCategory(v).color),
            borderRadius: 6
          },
          {
            label: 'PM2.5 (µg/m³)',
            data: pm25Data,
            backgroundColor: '#0284c7',
            borderRadius: 6
          },
          {
            label: 'PM10 (µg/m³)',
            data: pm10Data,
            backgroundColor: '#64748b',
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top' },
          tooltip: {
            callbacks: {
              afterBody: function(tooltipItems) {
                const index = tooltipItems[0].dataIndex;
                const cat = AQICalculator.getCpcbCategory(aqiData[index]);
                return `Category: ${cat.name}`;
              }
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            title: { display: true, text: 'Index / Concentration', font: { size: 11, weight: 'bold' } },
            grid: { color: 'rgba(226, 232, 240, 0.8)' }
          },
          x: { grid: { display: false } }
        }
      }
    });
  }
};

window.AnalyticsCharts = AnalyticsCharts;
