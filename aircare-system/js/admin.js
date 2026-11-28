/**
 * AirCare - Admin Management & Audit Dashboard
 * Role-Based Access for College Demonstration & Civic Complaint Verification
 * EVS Engineering College Project
 */

const AdminDashboard = {
  isAuthenticated: false,
  adminPasscode: 'admin2026', // Standard secure demo passcode for college viva
  cachedReports: [],
  categoryChart: null,

  /**
   * Check authentication session
   */
  checkAuth() {
    return sessionStorage.getItem('AIRCARE_ADMIN_AUTH') === 'true';
  },

  /**
   * Login with passcode or Supabase Auth
   */
  login(passcode) {
    if (passcode === this.adminPasscode || passcode === 'evs2026') {
      this.isAuthenticated = true;
      sessionStorage.setItem('AIRCARE_ADMIN_AUTH', 'true');
      return { success: true };
    }
    return { success: false, message: 'Invalid admin passcode. (Hint: default viva demo passcode is admin2026)' };
  },

  logout() {
    this.isAuthenticated = false;
    sessionStorage.removeItem('AIRCARE_ADMIN_AUTH');
  },

  /**
   * Render Admin View
   */
  async renderDashboard() {
    this.isAuthenticated = this.checkAuth();
    const loginSection = document.getElementById('admin-login-view');
    const dashboardSection = document.getElementById('admin-dashboard-view');

    if (!this.isAuthenticated) {
      if (loginSection) loginSection.classList.remove('hidden');
      if (dashboardSection) dashboardSection.classList.add('hidden');
      return;
    }

    if (loginSection) loginSection.classList.add('hidden');
    if (dashboardSection) dashboardSection.classList.remove('hidden');

    await this.refreshReportsList();
  },

  async refreshReportsList() {
    this.cachedReports = await ReportsManager.getAllReports();
    this.updateStatsCards();
    this.renderCategoryChart();
    this.applyFilters();
  },

  /**
   * Update Summary Metric Cards
   */
  updateStatsCards() {
    const total = this.cachedReports.length;
    const pending = this.cachedReports.filter(r => r.status === 'Pending Review').length;
    const investigating = this.cachedReports.filter(r => r.status === 'Under Investigation').length;
    const resolved = this.cachedReports.filter(r => r.status.includes('Resolved') || r.status.includes('Action')).length;
    const critical = this.cachedReports.filter(r => r.severity === 'Critical').length;

    const elTotal = document.getElementById('admin-stat-total');
    const elPending = document.getElementById('admin-stat-pending');
    const elInvestigating = document.getElementById('admin-stat-investigating');
    const elResolved = document.getElementById('admin-stat-resolved');
    const elCritical = document.getElementById('admin-stat-critical');

    if (elTotal) elTotal.textContent = total;
    if (elPending) elPending.textContent = pending;
    if (elInvestigating) elInvestigating.textContent = investigating;
    if (elResolved) elResolved.textContent = resolved;
    if (elCritical) elCritical.textContent = critical;
  },

  /**
   * Render breakdown doughnut chart in admin pane
   */
  renderCategoryChart() {
    const ctx = document.getElementById('admin-category-chart');
    if (!ctx) return;

    if (this.categoryChart) {
      this.categoryChart.destroy();
    }

    const counts = {};
    for (const cat of CONFIG.reportCategories) {
      counts[cat.name] = 0;
    }

    for (const r of this.cachedReports) {
      const name = r.categoryName || 'Other';
      counts[name] = (counts[name] || 0) + 1;
    }

    const labels = Object.keys(counts);
    const data = Object.values(counts);

    this.categoryChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: labels,
        datasets: [{
          data: data,
          backgroundColor: ['#ef4444', '#f97316', '#eab308', '#0284c7', '#8b5cf6', '#64748b'],
          borderWidth: 2,
          borderColor: '#ffffff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '60%',
        plugins: {
          legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 10 } } }
        }
      }
    });
  },

  /**
   * Filter and render table rows
   */
  applyFilters() {
    const searchVal = (document.getElementById('admin-search-input')?.value || '').toLowerCase();
    const catVal = document.getElementById('admin-filter-category')?.value || 'all';
    const statusVal = document.getElementById('admin-filter-status')?.value || 'all';

    const filtered = this.cachedReports.filter(r => {
      const matchesSearch = !searchVal || 
        r.id.toLowerCase().includes(searchVal) || 
        r.location.toLowerCase().includes(searchVal) || 
        r.description.toLowerCase().includes(searchVal) ||
        r.reporterName.toLowerCase().includes(searchVal);

      const matchesCat = catVal === 'all' || r.category === catVal;
      const matchesStatus = statusVal === 'all' || r.status === statusVal;

      return matchesSearch && matchesCat && matchesStatus;
    });

    const tbody = document.getElementById('admin-reports-tbody');
    if (!tbody) return;

    if (filtered.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" class="text-center py-8 text-slate-400">
            No environmental reports match the selected filters.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = filtered.map(r => {
      const dateStr = new Date(r.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
      
      let statusBadgeClass = 'bg-slate-100 text-slate-700';
      if (r.status === 'Pending Review') statusBadgeClass = 'bg-amber-100 text-amber-800 border border-amber-300';
      if (r.status === 'Under Investigation') statusBadgeClass = 'bg-blue-100 text-blue-800 border border-blue-300';
      if (r.status.includes('Resolved') || r.status.includes('Action')) statusBadgeClass = 'bg-emerald-100 text-emerald-800 border border-emerald-300';
      if (r.status === 'Dismissed') statusBadgeClass = 'bg-rose-100 text-rose-800 border border-rose-300';

      let severityBadge = '<span class="px-2 py-0.5 rounded text-xs font-semibold bg-slate-100 text-slate-600">Low</span>';
      if (r.severity === 'Medium') severityBadge = '<span class="px-2 py-0.5 rounded text-xs font-semibold bg-amber-100 text-amber-700">Medium</span>';
      if (r.severity === 'High') severityBadge = '<span class="px-2 py-0.5 rounded text-xs font-semibold bg-orange-100 text-orange-700">High</span>';
      if (r.severity === 'Critical') severityBadge = '<span class="px-2 py-0.5 rounded text-xs font-semibold bg-rose-100 text-rose-800 font-bold animate-pulse">Critical</span>';

      return `
        <tr class="hover:bg-slate-50 border-b border-slate-100 transition">
          <td class="px-4 py-3 font-mono font-bold text-xs text-sky-700">${r.id}</td>
          <td class="px-4 py-3">
            <div class="font-medium text-slate-800 text-sm">${r.categoryName}</div>
            <div class="text-xs text-slate-400">${r.reporterName}</div>
          </td>
          <td class="px-4 py-3 text-xs text-slate-600 max-w-xs truncate" title="${r.location}">${r.location}</td>
          <td class="px-4 py-3 text-center">${severityBadge}</td>
          <td class="px-4 py-3 text-center">
            <span class="px-2.5 py-1 rounded-full text-xs font-medium ${statusBadgeClass}">
              ${r.status}
            </span>
          </td>
          <td class="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">${dateStr}</td>
          <td class="px-4 py-3 text-right">
            <button onclick="AdminDashboard.openInspectModal('${r.id}')" 
              class="px-2.5 py-1 bg-sky-50 text-sky-700 hover:bg-sky-100 font-semibold rounded text-xs transition border border-sky-200">
              Review
            </button>
          </td>
        </tr>
      `;
    }).join('');
  },

  /**
   * Inspect and update single report
   */
  openInspectModal(reportId) {
    const report = this.cachedReports.find(r => r.id === reportId);
    if (!report) return;

    const modal = document.getElementById('admin-inspect-modal');
    if (!modal) return;

    document.getElementById('inspect-report-id').textContent = report.id;
    document.getElementById('inspect-reporter').textContent = report.reporterName;
    document.getElementById('inspect-category').textContent = report.categoryName;
    document.getElementById('inspect-severity').textContent = report.severity;
    document.getElementById('inspect-location').textContent = report.location;
    document.getElementById('inspect-coords').textContent = report.latitude && report.longitude 
      ? `${report.latitude.toFixed(4)}, ${report.longitude.toFixed(4)}` 
      : 'Not recorded';
    document.getElementById('inspect-timestamp').textContent = new Date(report.timestamp).toLocaleString();
    document.getElementById('inspect-description').textContent = report.description;
    
    // Status select
    document.getElementById('inspect-status-select').value = report.status;
    document.getElementById('inspect-admin-notes').value = report.adminNotes || '';

    // Image preview
    const photoContainer = document.getElementById('inspect-photo-container');
    if (report.photoUrl) {
      photoContainer.innerHTML = `
        <img src="${report.photoUrl}" alt="Pollution incident evidence" 
             class="w-full h-48 object-cover rounded-lg border border-slate-200 shadow-sm" />
      `;
      photoContainer.classList.remove('hidden');
    } else {
      photoContainer.innerHTML = '';
      photoContainer.classList.add('hidden');
    }

    // Save handler button
    const saveBtn = document.getElementById('inspect-save-btn');
    saveBtn.onclick = async () => {
      const newStatus = document.getElementById('inspect-status-select').value;
      const notes = document.getElementById('inspect-admin-notes').value;
      await ReportsManager.updateReportStatus(report.id, newStatus, notes);
      window.App.showToast('Report status updated successfully', 'success');
      this.closeInspectModal();
      await this.refreshReportsList();
    };

    modal.classList.remove('hidden');
  },

  closeInspectModal() {
    const modal = document.getElementById('admin-inspect-modal');
    if (modal) modal.classList.add('hidden');
  },

  /**
   * Export reports to CSV
   */
  exportToCsv() {
    if (!this.cachedReports.length) {
      window.App.showToast('No reports to export', 'warning');
      return;
    }

    const headers = ['ID', 'Reporter', 'Category', 'Severity', 'Location', 'Latitude', 'Longitude', 'Date', 'Status', 'Notes', 'Description'];
    const rows = this.cachedReports.map(r => [
      `"${r.id}"`,
      `"${r.reporterName}"`,
      `"${r.categoryName}"`,
      `"${r.severity}"`,
      `"${(r.location || '').replace(/"/g, '""')}"`,
      r.latitude || '',
      r.longitude || '',
      `"${r.timestamp}"`,
      `"${r.status}"`,
      `"${(r.adminNotes || '').replace(/"/g, '""')}"`,
      `"${(r.description || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `aircare_reports_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.App.showToast('CSV export downloaded', 'success');
  }
};

window.AdminDashboard = AdminDashboard;
