import brinjalImg from '../assets/images/brinjal.jpg'
import cabbageImg from '../assets/images/cabbage.jpg'
import cauliflowerImg from '../assets/images/cauliflower.jpg'
import chilliImg from '../assets/images/chilli.jpg'
import cornImg from '../assets/images/corn.jpg'
import cucumberImg from '../assets/images/cucumber.jpg'
import potatoImg from '../assets/images/potato.jpg'
import riceImg from '../assets/images/rice.jpg'
import tomatoImg from '../assets/images/tomato.jpg'
import wheatImg from '../assets/images/wheat.jpg'

/**
 * Clearly marked UI preview/demo data used prior to Supabase Auth, PostgreSQL,
 * Weather API, and AI model integration in Phases 3–10.
 */

export const DEMO_USER = {
  name: 'Tanisha Samanta',
  firstName: 'Tanisha',
  initials: 'TS',
  email: 'tanisha.grower@example.com',
  role: 'Plant Enthusiast',
  location: 'Kolkata, IN (Preview)',
  memberMode: 'Preview Data (Pre-Supabase)',
}

export const DEMO_PLANTS = [
  {
    id: 'demo-plant-1',
    name: 'Roma Tomato — Plot A1',
    crop: 'Tomato',
    botanical: 'Solanum lycopersicum',
    image: tomatoImg,
    healthStatus: 'Healthy',
    riskTier: 'healthy',
    lastScanned: 'Dec 13, 2026',
    notes: 'Uniform foliage color and firm stem structure in illustrative preview log.',
  },
  {
    id: 'demo-plant-2',
    name: 'Russet Potato — Bed B2',
    crop: 'Potato',
    botanical: 'Solanum tuberosum',
    image: potatoImg,
    healthStatus: 'Moderate Risk',
    riskTier: 'moderate',
    lastScanned: 'Dec 12, 2026',
    notes: 'Lower leaves flagged for moisture monitoring in sample preview record.',
  },
  {
    id: 'demo-plant-3',
    name: 'Green Chilli — Row C1',
    crop: 'Chilli',
    botanical: 'Capsicum annuum',
    image: chilliImg,
    healthStatus: 'Healthy',
    riskTier: 'healthy',
    lastScanned: 'Dec 11, 2026',
    notes: 'Active flowering and clean upper canopy in illustrative preview log.',
  },
  {
    id: 'demo-plant-4',
    name: 'Paddy Rice — Field D4',
    crop: 'Rice',
    botanical: 'Oryza sativa',
    image: riceImg,
    healthStatus: 'High Risk',
    riskTier: 'high',
    lastScanned: 'Dec 10, 2026',
    notes: 'Sample alert entry demonstrating high-priority leaf inspection workflow.',
  },
  {
    id: 'demo-plant-5',
    name: 'Garden Cucumber — Trellis E1',
    crop: 'Cucumber',
    botanical: 'Cucumis sativus',
    image: cucumberImg,
    healthStatus: 'Healthy',
    riskTier: 'healthy',
    lastScanned: 'Dec 09, 2026',
    notes: 'Consistent vine growth and healthy leaf venation in sample preview.',
  },
  {
    id: 'demo-plant-6',
    name: 'Winter Wheat — Sector F2',
    crop: 'Wheat',
    botanical: 'Triticum aestivum',
    image: wheatImg,
    healthStatus: 'Healthy',
    riskTier: 'healthy',
    lastScanned: 'Dec 08, 2026',
    notes: 'Even grain head development recorded in illustrative preview.',
  },
]

// 7-day sample scan series totaling 24 scans (18 healthy, 6 disease-detected)
export const DEMO_WEEKLY_SCAN_ACTIVITY = [
  { day: 'Mon', scans: 2, healthy: 2, diseased: 0 },
  { day: 'Tue', scans: 3, healthy: 2, diseased: 1 },
  { day: 'Wed', scans: 2, healthy: 2, diseased: 0 },
  { day: 'Thu', scans: 5, healthy: 4, diseased: 1 },
  { day: 'Fri', scans: 3, healthy: 2, diseased: 1 },
  { day: 'Sat', scans: 6, healthy: 4, diseased: 2 },
  { day: 'Sun', scans: 3, healthy: 2, diseased: 1 },
]

export const DEMO_BIWEEKLY_SCAN_ACTIVITY = [
  { day: 'D1', scans: 2, healthy: 2, diseased: 0 },
  { day: 'D3', scans: 4, healthy: 3, diseased: 1 },
  { day: 'D5', scans: 3, healthy: 2, diseased: 1 },
  { day: 'D7', scans: 5, healthy: 4, diseased: 1 },
  { day: 'D9', scans: 4, healthy: 3, diseased: 1 },
  { day: 'D11', scans: 6, healthy: 5, diseased: 1 },
  { day: 'D14', scans: 5, healthy: 4, diseased: 1 },
]

export const DEMO_HEALTH_DISTRIBUTION = [
  { name: 'Healthy', value: 75, count: 18, color: '#22C55E' },
  { name: 'Moderate Risk', value: 17, count: 4, color: '#F59E0B' },
  { name: 'High Risk', value: 8, count: 2, color: '#EF4444' },
]

export const DEMO_DISEASE_ALERTS = [
  {
    id: 'alert-high-1',
    title: 'Early Blight Risk',
    plantName: 'Tomato (Solanaceae)',
    diseaseName: 'Early Blight Risk (Preview)',
    severity: 'High',
    scanDate: 'Dec 13, 2026',
    image: potatoImg,
    summary: 'Detected in Solanaceae crops (e.g., Tomato, Potato).',
    recommendation:
      'Remove spotted lower foliage, avoid overhead irrigation, and inspect adjacent Tomato and Potato stems.',
  },
  {
    id: 'alert-mod-2',
    title: 'Leaf Spot Warning',
    plantName: 'Chilli Foliage',
    diseaseName: 'Leaf Spot Warning (Preview)',
    severity: 'Moderate',
    scanDate: 'Dec 11, 2026',
    image: chilliImg,
    summary: 'Favorable weather for leaf spot development.',
    recommendation:
      'Improve canopy spacing airflow and schedule morning root watering while humidity remains elevated.',
  },
]

export const DEMO_WEATHER_PREVIEW = {
  location: 'Kolkata, IN',
  temperature: '28°C',
  condition: 'Partly Cloudy',
  humidity: '78%',
  rainfall: '4.2 mm (24h forecast)',
  rainfallProbability: '60%',
  wind: '12 km/h',
  riskLevel: 'Moderate Fungal Watch',
  diseaseRiskNote: 'Moderate disease risk due to high humidity.',
  summary:
    'Illustrative weather card. Live localized Weather API alerts will be connected in Phase 9.',
}

export const DEMO_AI_INSIGHTS = [
  {
    id: 'insight-1',
    tone: 'green',
    title: 'Monitor Leaf Health',
    description: 'Check for early signs of spots or discoloration.',
    detail:
      'Inspect lower and shaded leaves every 2–3 days in diffuse daylight and upload clear leaf images via Scan Plant.',
  },
  {
    id: 'insight-2',
    tone: 'blue',
    title: 'Adjust Irrigation',
    description: 'Reduce watering if rainfall is expected.',
    detail:
      'With 60% sample rainfall probability and 78% humidity, switch to early-morning root watering and skip evening sprays.',
  },
  {
    id: 'insight-3',
    tone: 'purple',
    title: 'Preventive Care',
    description: 'Use a recommended organic fungicide (e.g., neem-based).',
    detail:
      'Apply gentle preventive organic treatments only during cool morning or late-afternoon hours per agronomic guidance.',
  },
]

export const DEMO_RECENT_SCANS = [
  {
    id: 'scan-preview-101',
    plantName: 'Tomato',
    image: tomatoImg,
    diseaseName: 'Early Blight (Sample)',
    scanDate: 'Dec 13, 2026, 04:20 PM',
    severity: 'High',
    recommendation:
      'Prune lower spotted leaves, keep foliage dry, and monitor new growth over the next 48 hours.',
  },
  {
    id: 'scan-preview-102',
    plantName: 'Potato',
    image: potatoImg,
    diseaseName: 'Healthy (Sample)',
    scanDate: 'Dec 12, 2026, 11:05 AM',
    severity: 'Low',
    recommendation:
      'No active lesions noted in preview record. Maintain balanced soil moisture.',
  },
  {
    id: 'scan-preview-103',
    plantName: 'Chilli',
    image: chilliImg,
    diseaseName: 'Leaf Spot (Sample)',
    scanDate: 'Dec 11, 2026, 03:48 PM',
    severity: 'Moderate',
    recommendation:
      'Avoid splashing soil onto lower leaves and ensure good air circulation between plants.',
  },
]

export const DEMO_PLANT_LIBRARY = [
  {
    name: 'Tomato',
    botanical: 'Solanum lycopersicum',
    category: 'Vegetable',
    image: tomatoImg,
    focus: 'Early blight, late blight, septoria leaf spot, and blossom vitality.',
  },
  {
    name: 'Potato',
    botanical: 'Solanum tuberosum',
    category: 'Vegetable',
    image: potatoImg,
    focus: 'Foliage blight screening, tuber-stage moisture balance, and leaf curl.',
  },
  {
    name: 'Chilli',
    botanical: 'Capsicum annuum',
    category: 'Vegetable',
    image: chilliImg,
    focus: 'Anthracnose, bacterial leaf spot, and curling stress indicators.',
  },
  {
    name: 'Brinjal',
    botanical: 'Solanum melongena',
    category: 'Vegetable',
    image: brinjalImg,
    focus: 'Leaf blight, bacterial wilt indicators, and fruit surface health.',
  },
  {
    name: 'Cucumber',
    botanical: 'Cucumis sativus',
    category: 'Vegetable',
    image: cucumberImg,
    focus: 'Powdery mildew, downy mildew, and mosaic leaf patterns.',
  },
  {
    name: 'Cabbage',
    botanical: 'Brassica oleracea',
    category: 'Vegetable',
    image: cabbageImg,
    focus: 'Black rot margins, leaf spot, and outer wrapper leaf inspection.',
  },
  {
    name: 'Cauliflower',
    botanical: 'Brassica oleracea var. botrytis',
    category: 'Vegetable',
    image: cauliflowerImg,
    focus: 'Alternaria leaf spot, downy mildew, and curd protection checks.',
  },
  {
    name: 'Rice',
    botanical: 'Oryza sativa',
    category: 'Cereal Crop',
    image: riceImg,
    focus: 'Rice blast lesions, brown spot, and bacterial leaf blight.',
  },
  {
    name: 'Wheat',
    botanical: 'Triticum aestivum',
    category: 'Cereal Crop',
    image: wheatImg,
    focus: 'Leaf rust, stripe rust, and powdery mildew monitoring.',
  },
  {
    name: 'Corn',
    botanical: 'Zea mays',
    category: 'Cereal Crop',
    image: cornImg,
    focus: 'Northern corn leaf blight, common rust, and gray leaf spot.',
  },
]

export const DEMO_NOTIFICATIONS = [
  {
    id: 'notif-1',
    title: 'Early Blight Risk (Preview)',
    description:
      'Sample alert: Elevated humidity (78%) increases early blight watch on Tomato and Potato crops.',
    time: 'Preview Sample',
    type: 'warning',
  },
  {
    id: 'notif-2',
    title: 'Leaf Spot Weather Advisory',
    description:
      'Illustrative notice: Warm overcast intervals favor foliar leaf spot development on Chilli plants.',
    time: 'Preview Sample',
    type: 'warning',
  },
  {
    id: 'notif-3',
    title: 'Supabase Sync Ready Architecture',
    description:
      'Real-time user notifications across Web and Flutter will activate once Phase 3 authentication and Phase 9 weather rules are connected.',
    time: 'System Info',
    type: 'info',
  },
]
