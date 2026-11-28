/**
 * AirCare - Community Pollution Reporting & Database Management
 * Supports Dual-Engine Persistence: Supabase Database + Resilient LocalStorage Fallback
 * EVS Engineering College Project
 */

const ReportsManager = {
  supabaseClient: null,
  LOCAL_STORAGE_KEY: 'AIRCARE_COMMUNITY_REPORTS',

  // Seed sample demonstration reports for college viva presentation
  sampleSeedReports: [
    {
      id: 'AC-2026-1042',
      reporterName: 'Aarav Sharma',
      category: 'garbage_burning',
      categoryName: 'Open Garbage & Biomass Burning',
      severity: 'High',
      location: 'Sector 62, Noida, Near Industrial Bypass',
      latitude: 28.6280,
      longitude: 77.3649,
      description: 'Continuous open burning of dry municipal solid waste and plastic packaging near the canal road causing dense black smoke and eye stinging.',
      photoUrl: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=600&auto=format&fit=crop&q=80',
      timestamp: '2026-11-18T10:15:00Z',
      status: 'Under Investigation',
      adminNotes: 'Notified local municipal ward sanitary inspector for spot inspection.'
    },
    {
      id: 'AC-2026-1039',
      reporterName: 'Anonymous Citizen',
      category: 'construction_dust',
      categoryName: 'Uncovered Construction & Demolition Dust',
      severity: 'Medium',
      location: 'Whitefield Main Road, Bengaluru',
      latitude: 12.9698,
      longitude: 77.7500,
      description: 'Major commercial high-rise excavation without mandatory anti-smog water sprinklers or green tarpaulin dust barriers. Heavy dust plumes.',
      photoUrl: 'https://images.unsplash.com/photo-1590247813693-5541d1c609fd?w=600&auto=format&fit=crop&q=80',
      timestamp: '2026-11-17T14:40:00Z',
      status: 'Action Taken / Resolved',
      adminNotes: 'Developer mandated to erect 6m green barricades and deploy water misting cannon.'
    },
    {
      id: 'AC-2026-1031',
      reporterName: 'Priya Iyer',
      category: 'industrial_emission',
      categoryName: 'Industrial Chimney / Toxic Smoke',
      severity: 'Critical',
      location: 'Manali Industrial Corridor, Chennai',
      latitude: 13.1667,
      longitude: 80.2667,
      description: 'Pungent sulfur-smelling yellow chemical smoke venting from chemical plant chimney during night hours.',
      photoUrl: 'https://images.unsplash.com/photo-1611273426858-450d8e3c9fce?w=600&auto=format&fit=crop&q=80',
      timestamp: '2026-11-16T22:10:00Z',
      status: 'Pending Review',
      adminNotes: 'Awaiting baseline Continuous Emission Monitoring System (CEMS) telemetry cross-verification.'
    },
    {
      id: 'AC-2026-1025',
      reporterName: 'Vikram Joshi',
      category: 'vehicular_pollution',
      categoryName: 'Heavy Vehicular / Smoke Emission',
      severity: 'Medium',
      location: 'S.V. Road, Andheri West, Mumbai',
      latitude: 19.1197,
      longitude: 72.8468,
      description: 'Fleet of overloaded diesel dumpers continuously releasing heavy unburned soot and particulate exhaust at red light junction.',
      photoUrl: '',
      timestamp: '2026-11-15T09:30:00Z',
      status: 'Pending Review',
      adminNotes: ''
    }
  ],

  /**
   * Initialize Supabase client if configured, otherwise use LocalStorage
   */
  init() {
    this.ensureLocalStore();
    this.initSupabase();
  },

  initSupabase() {
    if (CONFIG.supabase.isConfigured() && window.supabase) {
      try {
        const url = CONFIG.supabase.getUrl();
        const key = CONFIG.supabase.getKey();
        this.supabaseClient = window.supabase.createClient(url, key);
        console.log('AirCare: Connected to Supabase Cloud Database');
      } catch (e) {
        console.warn('AirCare: Supabase initialization error, falling back to local database', e);
        this.supabaseClient = null;
      }
    } else {
      this.supabaseClient = null;
    }
  },

  ensureLocalStore() {
    const existing = localStorage.getItem(this.LOCAL_STORAGE_KEY);
    if (!existing) {
      localStorage.setItem(this.LOCAL_STORAGE_KEY, JSON.stringify(this.sampleSeedReports));
    }
  },

  /**
   * Fetch all reports from Supabase (or LocalStorage fallback)
   */
  async getAllReports() {
    if (this.supabaseClient) {
      try {
        const { data, error } = await this.supabaseClient
          .from('pollution_reports')
          .select('*')
          .order('timestamp', { ascending: false });

        if (!error && data && data.length > 0) {
          return data;
        }
      } catch (err) {
        console.warn('Supabase fetch failed, using local store', err);
      }
    }

    // Fallback to local store
    this.ensureLocalStore();
    try {
      const local = JSON.parse(localStorage.getItem(this.LOCAL_STORAGE_KEY)) || [];
      return local.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    } catch (e) {
      return this.sampleSeedReports;
    }
  },

  /**
   * Submit a new pollution report
   * @param {Object} reportData 
   * @returns {Promise<Object>} Created report with unique tracking ID
   */
  async submitReport(reportData) {
    // Generate unique EVS Tracking ID
    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const trackingId = `AC-2026-${randomCode}`;

    const newReport = {
      id: trackingId,
      reporterName: reportData.reporterName?.trim() || 'Anonymous Citizen',
      category: reportData.category,
      categoryName: this.getCategoryName(reportData.category),
      severity: reportData.severity || 'Medium',
      location: reportData.location.trim(),
      latitude: reportData.latitude ? parseFloat(reportData.latitude) : null,
      longitude: reportData.longitude ? parseFloat(reportData.longitude) : null,
      description: reportData.description.trim(),
      photoUrl: reportData.photoUrl || '',
      timestamp: new Date().toISOString(),
      status: 'Pending Review',
      adminNotes: ''
    };

    // Save to LocalStorage immediately
    this.ensureLocalStore();
    const local = JSON.parse(localStorage.getItem(this.LOCAL_STORAGE_KEY)) || [];
    local.unshift(newReport);
    localStorage.setItem(this.LOCAL_STORAGE_KEY, JSON.stringify(local));

    // Also persist to Supabase if available
    if (this.supabaseClient) {
      try {
        const { data, error } = await this.supabaseClient
          .from('pollution_reports')
          .insert([newReport]);
        
        if (error) {
          console.warn('Failed to insert into Supabase, but stored locally', error);
        }
      } catch (e) {
        console.warn('Supabase request exception', e);
      }
    }

    return newReport;
  },

  /**
   * Update report status and admin review notes
   */
  async updateReportStatus(reportId, newStatus, adminNotes = '') {
    // Update local storage
    this.ensureLocalStore();
    const local = JSON.parse(localStorage.getItem(this.LOCAL_STORAGE_KEY)) || [];
    const index = local.findIndex(r => r.id === reportId);
    if (index !== -1) {
      local[index].status = newStatus;
      if (adminNotes !== undefined) {
        local[index].adminNotes = adminNotes;
      }
      localStorage.setItem(this.LOCAL_STORAGE_KEY, JSON.stringify(local));
    }

    // Update Supabase if connected
    if (this.supabaseClient) {
      try {
        await this.supabaseClient
          .from('pollution_reports')
          .update({ status: newStatus, adminNotes: adminNotes })
          .eq('id', reportId);
      } catch (e) {
        console.warn('Supabase update failed', e);
      }
    }

    return true;
  },

  getCategoryName(catId) {
    const found = CONFIG.reportCategories.find(c => c.id === catId);
    return found ? found.name : 'Environmental Hazard';
  }
};

window.ReportsManager = ReportsManager;
