export interface CityInfo {
  name: string;
  lat: number;
  lng: number;
}

export interface StateInfo {
  name: string;
  code: string;
  region: 'South' | 'West' | 'North' | 'East';
  landRecordLabel: string;
  officialPortalHint: string;
  portalName: string;
  portalUrl: string;
  stampDutyPct: number; // indicative average for male/general buyer
  registrationPct: number; // indicative
  cities: CityInfo[];
}

export const INDIA_STATES: StateInfo[] = [
  {
    name: 'Karnataka',
    code: 'KA',
    region: 'South',
    landRecordLabel: 'e-Khata / RTC (Pahani)',
    officialPortalHint: 'Bhoomi & Kaveri 2.0',
    portalName: 'Bhoomi Land Records (Karnataka)',
    portalUrl: 'https://landrecords.karnataka.gov.in',
    stampDutyPct: 5.6,
    registrationPct: 1.0,
    cities: [
      { name: 'Bengaluru', lat: 12.9716, lng: 77.5946 },
      { name: 'Mysuru', lat: 12.2958, lng: 76.6394 },
      { name: 'Bidar', lat: 17.9104, lng: 77.5199 },
      { name: 'Hubballi', lat: 15.3647, lng: 75.124 },
    ],
  },
  {
    name: 'Telangana',
    code: 'TS',
    region: 'South',
    landRecordLabel: 'Bhu Bharati / Pahani & EC',
    officialPortalHint: 'Bhu Bharati Telangana',
    portalName: 'Bhu Bharati (Telangana)',
    portalUrl: 'https://bhubharati.telangana.gov.in',
    stampDutyPct: 5.5,
    registrationPct: 0.5,
    cities: [
      { name: 'Hyderabad', lat: 17.385, lng: 78.4867 },
      { name: 'Warangal', lat: 17.9689, lng: 79.5941 },
      { name: 'Khammam', lat: 17.2473, lng: 80.1514 },
    ],
  },
  {
    name: 'Maharashtra',
    code: 'MH',
    region: 'West',
    landRecordLabel: '7/12 Utara / 8A / Property Card',
    officialPortalHint: 'Mahabhulekh & IGR MH',
    portalName: 'Mahabhulekh 7/12 (Maharashtra)',
    portalUrl: 'https://bhulekh.mahabhumi.gov.in',
    stampDutyPct: 6.0,
    registrationPct: 1.0,
    cities: [
      { name: 'Pune', lat: 18.5204, lng: 73.8567 },
      { name: 'Nagpur', lat: 21.1458, lng: 79.0882 },
      { name: 'Nashik', lat: 19.9975, lng: 73.7898 },
      { name: 'Thane', lat: 19.2183, lng: 72.9781 },
    ],
  },
  {
    name: 'Tamil Nadu',
    code: 'TN',
    region: 'South',
    landRecordLabel: 'Patta / Chitta / FMB',
    officialPortalHint: 'TN e-Services & TNREGINET',
    portalName: 'TN e-Services (Patta / Chitta)',
    portalUrl: 'https://eservices.tn.gov.in',
    stampDutyPct: 7.0,
    registrationPct: 4.0,
    cities: [
      { name: 'Chennai', lat: 13.0827, lng: 80.2707 },
      { name: 'Coimbatore', lat: 11.0168, lng: 76.9558 },
      { name: 'Madurai', lat: 9.9252, lng: 78.1198 },
    ],
  },
  {
    name: 'Uttar Pradesh',
    code: 'UP',
    region: 'North',
    landRecordLabel: 'Khatauni / Khasra (RoR)',
    officialPortalHint: 'UP Bhulekh & IGRSUP',
    portalName: 'UP Bhulekh (Khatauni)',
    portalUrl: 'https://upbhulekh.gov.in',
    stampDutyPct: 7.0,
    registrationPct: 1.0,
    cities: [
      { name: 'Lucknow', lat: 26.8467, lng: 80.9462 },
      { name: 'Noida', lat: 28.5355, lng: 77.391 },
      { name: 'Varanasi', lat: 25.3176, lng: 82.9739 },
    ],
  },
  {
    name: 'Gujarat',
    code: 'GJ',
    region: 'West',
    landRecordLabel: '7/12 / 8A / Index-2',
    officialPortalHint: 'AnyROR Gujarat',
    portalName: 'AnyRoR (Gujarat)',
    portalUrl: 'https://anyror.gujarat.gov.in',
    stampDutyPct: 4.9,
    registrationPct: 1.0,
    cities: [
      { name: 'Ahmedabad', lat: 23.0225, lng: 72.5714 },
      { name: 'Surat', lat: 21.1702, lng: 72.8311 },
      { name: 'Vadodara', lat: 22.3072, lng: 73.1812 },
    ],
  },
  {
    name: 'Rajasthan',
    code: 'RJ',
    region: 'North',
    landRecordLabel: 'Jamabandi / 90-A Order',
    officialPortalHint: 'Apna Khata & E-Panjiyan',
    portalName: 'Apna Khata (Rajasthan)',
    portalUrl: 'https://apnakhata.rajasthan.gov.in',
    stampDutyPct: 6.0,
    registrationPct: 1.0,
    cities: [
      { name: 'Jaipur', lat: 26.9124, lng: 75.7873 },
      { name: 'Udaipur', lat: 24.5854, lng: 73.7125 },
      { name: 'Jodhpur', lat: 26.2389, lng: 73.0243 },
    ],
  },
  {
    name: 'Haryana',
    code: 'HR',
    region: 'North',
    landRecordLabel: 'Jamabandi / Mutation (Intkal)',
    officialPortalHint: 'Jamabandi NIC Haryana',
    portalName: 'Jamabandi Haryana',
    portalUrl: 'https://jamabandi.nic.in',
    stampDutyPct: 7.0,
    registrationPct: 1.0,
    cities: [
      { name: 'Gurugram', lat: 28.4595, lng: 77.0266 },
      { name: 'Faridabad', lat: 28.4089, lng: 77.3178 },
      { name: 'Panchkula', lat: 30.6942, lng: 76.8606 },
    ],
  },
  {
    name: 'Kerala',
    code: 'KL',
    region: 'South',
    landRecordLabel: 'Thandaper / Possession Cert.',
    officialPortalHint: 'Revenue e-Services Kerala',
    portalName: 'Revenue e-Services (Kerala)',
    portalUrl: 'https://revenue.kerala.gov.in',
    stampDutyPct: 8.0,
    registrationPct: 2.0,
    cities: [
      { name: 'Kochi', lat: 9.9312, lng: 76.2673 },
      { name: 'Thiruvananthapuram', lat: 8.5241, lng: 76.9366 },
      { name: 'Kozhikode', lat: 11.2588, lng: 75.7804 },
    ],
  },
  {
    name: 'West Bengal',
    code: 'WB',
    region: 'East',
    landRecordLabel: 'Porcha / Khatian / Mutation',
    officialPortalHint: 'Banglarbhumi',
    portalName: 'Banglarbhumi (West Bengal)',
    portalUrl: 'https://banglarbhumi.gov.in',
    stampDutyPct: 6.0,
    registrationPct: 1.0,
    cities: [
      { name: 'Kolkata', lat: 22.5726, lng: 88.3639 },
      { name: 'Siliguri', lat: 26.7271, lng: 88.3953 },
      { name: 'Durgapur', lat: 23.5204, lng: 87.3119 },
    ],
  },
  {
    name: 'Madhya Pradesh',
    code: 'MP',
    region: 'North',
    landRecordLabel: 'Khasra / Khatauni / B-1',
    officialPortalHint: 'MP Bhulekh WebGIS 2.0',
    portalName: 'MP Bhulekh (WebGIS 2.0)',
    portalUrl: 'https://webgis2.mpbhulekh.gov.in',
    stampDutyPct: 7.5,
    registrationPct: 3.0,
    cities: [
      { name: 'Indore', lat: 22.7196, lng: 75.8577 },
      { name: 'Bhopal', lat: 23.2599, lng: 77.4126 },
    ],
  },
  {
    name: 'Odisha',
    code: 'OD',
    region: 'East',
    landRecordLabel: 'RoR (Patta) / Mutation',
    officialPortalHint: 'Bhulekh Odisha',
    portalName: 'Bhulekh Odisha',
    portalUrl: 'https://bhulekh.ori.nic.in',
    stampDutyPct: 5.0,
    registrationPct: 2.0,
    cities: [
      { name: 'Bhubaneswar', lat: 20.2961, lng: 85.8245 },
      { name: 'Cuttack', lat: 20.4625, lng: 85.883 },
    ],
  },
];

export const STATE_MAP: Record<string, StateInfo> = Object.fromEntries(
  INDIA_STATES.map((s) => [s.name, s]),
);

export const ALL_REGIONS = ['All India', 'South', 'West', 'North', 'East'] as const;
export type RegionFilter = (typeof ALL_REGIONS)[number];
