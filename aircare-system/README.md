# AirCare – Smart Air Pollution Monitoring & Environmental Awareness Platform

> **Academic Coursework:** Environmental Studies (EVS) / Course Code: `EVS-204`  
> **Institution:** MIT Academy of Engineering, Pune  
> **Degree Program:** B.Tech Computer Engineering (Software Engineering) - 2nd Year / Semester IV  
> **Faculty Advisor:** Dr. Dhananjay Mohite  
> **Academic Session:** 2026 – 2027  

---

## 1. Project Introduction

**AirCare** is an engineering environmental technology platform engineered to monitor ambient air quality, evaluate toxic atmospheric contaminants, calculate personal carbon footprints, and educate citizens on sustainable lifestyles.

Unlike static landing pages or simulated mock dashboards, **AirCare integrates real atmospheric telemetry from the Open-Meteo Air Quality API and Copernicus Atmosphere Monitoring Service (CAMS)**, evaluates the **Central Pollution Control Board (CPCB) National Air Quality Index (NAQI)** using official breakpoint algorithms, provides dynamic demographic health advisories, and stores citizen-reported pollution violations in a **Supabase PostgreSQL database**.

---

## 2. Problem Statement & Motivation

Urban air pollution is among the most severe public health crises of the 21st century. According to the World Health Organization (WHO), over **7 million premature deaths annually** are attributed to fine particulate matter ($PM_{2.5}$) and associated combustion gases.

In developing urban ecosystems, citizens face:
1. **Opaque or Scattered Telemetry:** Raw pollution data is difficult for the public to interpret without clear health context.
2. **Confusing AQI Standards:** Mixing of European EAQI, US EPA AQI, and Indian National AQI creates public confusion regarding true toxic risk.
3. **Lack of Localized Civic Reporting:** Citizens witnessing illegal garbage burning, industrial smoke venting, or construction dust have few accessible reporting channels.
4. **Disconnection Between Daily Habits & Environmental Impact:** Lack of accessible tools to quantify how daily transport and electricity choices generate emissions.

AirCare directly addresses these challenges through a unified, accessible, and mathematically grounded software platform.

---

## 3. Project Objectives

- **Live Telemetry Acquisition:** Dynamically fetch hourly concentrations for 6 primary criteria air pollutants: $PM_{2.5}$, $PM_{10}$, Carbon Monoxide ($CO$), Nitrogen Dioxide ($NO_2$), Sulphur Dioxide ($SO_2$), and Ozone ($O_3$).
- **CPCB NAQI Standardization:** Implement the official sub-index piecewise linear interpolation method approved under India's Environment (Protection) Act, 1986.
- **Geographic Information System (GIS) Mapping:** Provide Leaflet.js interactive maps with custom-colored AQI markers and click-to-query coordinate resolution.
- **Predictive & Diurnal Analytics:** Visualize 36-hour air pollution diurnal cycles and particulate variance using Chart.js.
- **Epidemiological Health Advisories:** Dynamically generate demographic risk guidance for children, the elderly, asthmatics, and the general public.
- **Empirical Carbon Footprinting:** Implement a multi-factor calculator utilizing official Central Electricity Authority (CEA) India grid emission factors ($0.71\text{ kg }CO_2/\text{kWh}$) and IPCC Tier 1 mobile factors.
- **Citizen Science & Database Persistence:** Enable citizens to submit geolocated pollution violation reports with photograph uploads, persisted via Supabase Cloud PostgreSQL with Row-Level Security (RLS).
- **Admin Demonstration Console:** Provide an audit dashboard for review, verification, status updates, and CSV audit export.

---

## 4. Key Features & Modules

| Module | Technical Implementation | Purpose |
| :--- | :--- | :--- |
| **Live AQI Dashboard** | Open-Meteo Air Quality API + CPCB Formula | Real-time monitoring of 6 key pollutants with safe limits & health status. |
| **Interactive Map** | Leaflet.js 1.9.4 + OpenStreetMap Tiles | Spatial visualization of air quality; click anywhere on Earth to inspect AQI. |
| **Analytics Suite** | Chart.js 4.4 | Diurnal 36h line trends, PM2.5/PM10 variance, pollutant sub-index doughnut, city comparison. |
| **Health Advisory** | Dynamic Rule Engine (CPCB & WHO 2021) | Actionable advice on N95 respirators, exercise safety, and HEPA filtration. |
| **Awareness Hub** | EVS Syllabus Curriculum + Interactive Quiz | Explanations of primary/secondary pollutants, causes, impacts, plus interactive Viva Quiz. |
| **Carbon Calculator** | CEA Baseline Database & IPCC Combustion Factors | Calculates daily, monthly, and annual $CO_2$ with tree offset equivalency. |
| **Citizen Reporting** | Supabase PostgreSQL + LocalStorage Fallback | Public reporting of garbage burning, construction dust, and industrial smoke. |
| **Admin Console** | Role-Based Passcode (`admin2026`) | Verification portal to inspect incident photos, update statuses, and export CSVs. |

---

## 5. Scientific Formulation: CPCB National Air Quality Index (NAQI)

Under the Indian National Air Quality Index protocol, the sub-index $I_p$ for any pollutant concentration $C_p$ is calculated via piecewise linear interpolation:

$$I_p = \left( \frac{I_{Hi} - I_{Lo}}{B_{Hi} - B_{Lo}} \right) \times (C_p - B_{Lo}) + I_{Lo}$$

Where:
- $C_p$ = Observed concentration of pollutant $p$.
- $B_{Hi}$ / $B_{Lo}$ = Breakpoint concentration upper and lower bounds enclosing $C_p$.
- $I_{Hi}$ / $I_{Lo}$ = Corresponding AQI sub-index upper and lower bounds.

The overall National AQI is determined by the **maximum operator** among sub-indices:
$$\text{AQI} = \max\left( I_{PM2.5}, I_{PM10}, I_{NO_2}, I_{SO_2}, I_{CO}, I_{O_3} \right)$$
*(Requirement: At least 3 pollutants must be monitored, of which one must be $PM_{2.5}$ or $PM_{10}$)*.

### Official CPCB Breakpoints Table:

| Category | AQI Range | PM2.5 (24h) | PM10 (24h) | NO2 (24h) | SO2 (24h) | CO (8h) | O3 (8h) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Good** | 0 – 50 | 0 – 30 | 0 – 50 | 0 – 40 | 0 – 40 | 0 – 1.0 mg/m³ | 0 – 50 |
| **Satisfactory** | 51 – 100 | 31 – 60 | 51 – 100 | 41 – 80 | 41 – 80 | 1.1 – 2.0 mg/m³ | 51 – 100 |
| **Moderate** | 101 – 200 | 61 – 90 | 101 – 250 | 81 – 180 | 81 – 380 | 2.1 – 10.0 mg/m³ | 101 – 168 |
| **Poor** | 201 – 300 | 91 – 120 | 251 – 350 | 181 – 280 | 381 – 800 | 10.1 – 17.0 mg/m³ | 169 – 208 |
| **Very Poor** | 301 – 400 | 121 – 250 | 351 – 430 | 281 – 400 | 801 – 1600 | 17.1 – 34.0 mg/m³ | 209 – 748 |
| **Severe** | 401 – 500 | 250+ | 430+ | 400+ | 1600+ | 34.0+ mg/m³ | 748+ |

---

## 6. Carbon Footprint Emission Factors

The carbon calculator uses peer-reviewed empirical constants:
1. **Grid Electricity:** $0.71\text{ kg }CO_2/\text{kWh}$ (Central Electricity Authority, Government of India, CO2 Baseline Database for the Indian Power Sector, Ver. 19).
2. **Petrol Car:** $0.170\text{ kg }CO_2/\text{km}$ (IPCC Mobile Combustion, ARAI road factor).
3. **Diesel Car:** $0.165\text{ kg }CO_2/\text{km}$.
4. **Electric Vehicle (EV):** $0.053\text{ kg }CO_2/\text{km}$ (Factoring thermal generation mix in grid charging).
5. **Two-Wheeler Motorcycle:** $0.075\text{ kg }CO_2/\text{km}$.
6. **Public City Bus:** $0.038\text{ kg }CO_2/\text{passenger-km}$.
7. **Metro Rail Transit:** $0.018\text{ kg }CO_2/\text{passenger-km}$.
8. **Domestic LPG Cylinder (14.2 kg):** $42.5\text{ kg }CO_2/\text{cylinder}$.
9. **Annual Tree Sequestration:** $22.0\text{ kg }CO_2/\text{mature tree/year}$.

---

## 7. Technologies & Dependencies

- **Frontend Core:** HTML5, CSS3, JavaScript (ES6+ modular standard).
- **Styling:** Tailwind CSS (via CDN) + custom aesthetic responsive theme (`css/styles.css`).
- **Icons:** Lucide Icons (`lucide@latest`).
- **Mapping:** Leaflet.js 1.9.4 + OpenStreetMap raster tile providers.
- **Data Charts:** Chart.js 4.4.1.
- **Cloud Database:** Supabase JS Client (`@supabase/supabase-js@2`) with PostgreSQL backend.
- **APIs:**
  - Open-Meteo Air Quality API: `https://air-quality-api.open-meteo.com/v1/air-quality`
  - Open-Meteo Geocoding API: `https://geocoding-api.open-meteo.com/v1/search`
  - Open-Meteo Weather API: `https://api.open-meteo.com/v1/forecast`
  - W3C Geolocation API (`navigator.geolocation`).

---

## 8. Installation & How to Run

Because AirCare is built using standards-compliant vanilla web technologies, it requires **zero external node build tools** and can be run instantly with any lightweight HTTP server.

### Option A: Using Built-in Python Server (Recommended)
1. Open PowerShell or Terminal in the project root:
   ```powershell
   cd C:\Users\Admin\.gemini\antigravity\scratch\aircare-system
   ```
2. Start the local server:
   ```powershell
   python server.py
   ```
3. Open your browser and navigate to:
   ```
   http://localhost:8000
   ```

### Option B: Direct Python One-Liner
```powershell
python -m http.server 8000
```

---

## 9. Database Setup (Supabase)

AirCare is equipped with a **Dual-Engine Persistence Layer**:
- **Out-of-the-Box Local Storage:** Pre-seeded with realistic demonstration pollution reports, enabling immediate college viva demonstrations without needing internet database signups.
- **Supabase Cloud Integration:** Connect your live PostgreSQL database with one click:
  1. Create a free project at [supabase.com](https://supabase.com).
  2. In the Supabase SQL Editor, run the script provided in `supabase-schema.sql`.
  3. In the AirCare web interface, click the **"Database"** pill button in the top navigation bar.
  4. Paste your **Supabase Project URL** and **Public Anon Key**.
  5. Click **"Test Connection"** and **"Save Configuration"**.

---

## 10. Admin Demonstration Credentials

For examiners, faculty members, and project evaluators:
- **Admin Portal Passcode:** `admin2026` (or `evs2026`)
- **Capabilities:**
  - Inspect citizen-submitted pollution reports with photographs and GPS coordinates.
  - Transition statuses (`Pending Review` $\rightarrow$ `Under Investigation` $\rightarrow$ `Action Taken / Resolved` $\rightarrow$ `Dismissed`).
  - Enter official investigation audit remarks.
  - Filter reports by category and severity.
  - Export audit logs to `.csv` format.

---

## 11. Viva Questions & Model Answers

### Q1: Why is PM2.5 considered significantly more hazardous than PM10?
> **Answer:** PM10 (coarse dust, $\le 10\ \mu\text{m}$) is largely trapped by nasal mucous membranes and upper bronchial cilia. In contrast, fine PM2.5 ($\le 2.5\ \mu\text{m}$) is small enough to bypass respiratory filtration mechanisms, penetrate deep into alveolar sacs, cross the alveolar-capillary membrane directly into blood circulation, and trigger systemic arterial inflammation, myocardial infarction, and pulmonary fibrosis.

### Q2: What is the significance of the dominant pollutant in CPCB AQI calculation?
> **Answer:** CPCB calculates individual sub-indices for all monitored pollutants ($PM_{2.5}, PM_{10}, NO_2, SO_2, CO, O_3$). The overall AQI takes the value of the maximum sub-index, and the pollutant responsible for this maximum is designated the **dominant pollutant**. This ensures public advisories prioritize the specific contaminant causing the most acute health risk on that day.

### Q3: Why does winter smog occur severely in northern Indian river basins (Indo-Gangetic Plain)?
> **Answer:** During winter, **thermal inversion** occurs: a layer of warm air traps cooler ground-level air beneath it, suppressing vertical atmospheric convection. Combined with low wind velocities, high relative humidity, post-monsoon biomass burning, vehicular emissions, and topographic trapping by the Himalayas, pollutants cannot disperse and form dense particulate smog.

---

## 12. Project Team & Acknowledgments

- **Pranav Shirude** (PRN: `202501100064`) – Team Lead, System Architecture & Telemetry Integration.
- **Narendra Kolgire** (PRN: `202501100045`) – CPCB Mathematical Modeling & GIS Leaflet Mapping.
- **Sumit Chame** (PRN: `202501100042`) – Clinical Health Advisory Engine & Time-Series Analytics.
- **Rahul Veer** (PRN: `202501100049`) – Carbon Footprint Calculator & Supabase Database Connectivity.

*Department of Computer Engineering (Software Engineering), MIT Academy of Engineering, Pune (Academic Session 2026-2027).*
