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
  name: 'Aarav Patel',
  initials: 'AP',
  email: 'aarav.grower@example.com',
  role: 'Grower (Preview)',
  location: 'Green Valley Plot, Demo Region',
  memberMode: 'Preview Workspace (Pre-Supabase)',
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
    lastScanned: 'Dec 04, 2026',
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
    lastScanned: 'Dec 03, 2026',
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
    lastScanned: 'Dec 02, 2026',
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
    lastScanned: 'Dec 01, 2026',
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
    lastScanned: 'Nov 30, 2026',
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
    lastScanned: 'Nov 28, 2026',
    notes: 'Even grain head development recorded in illustrative preview.',
  },
]

export const DEMO_RECENT_SCANS = [
  {
    id: 'scan-preview-101',
    plantName: 'Roma Tomato — Plot A1',
    diseaseName: 'No Disease Detected (Sample)',
    scanDate: 'Dec 04, 2026',
    severity: 'Healthy',
    recommendation:
      'Continue morning root-level watering and maintain airflow between lower leaves.',
  },
  {
    id: 'scan-preview-102',
    plantName: 'Russet Potato — Bed B2',
    diseaseName: 'Early Blight Watch (Sample)',
    scanDate: 'Dec 03, 2026',
    severity: 'Moderate',
    recommendation:
      'Remove spotted lower foliage and avoid overhead irrigation during evening hours.',
  },
  {
    id: 'scan-preview-103',
    plantName: 'Paddy Rice — Field D4',
    diseaseName: 'Leaf Spot Alert (Sample)',
    scanDate: 'Dec 01, 2026',
    severity: 'High',
    recommendation:
      'Inspect field drainage and consult local agronomic guidance for targeted follow-up.',
  },
  {
    id: 'scan-preview-104',
    plantName: 'Green Chilli — Row C1',
    diseaseName: 'No Disease Detected (Sample)',
    scanDate: 'Dec 02, 2026',
    severity: 'Healthy',
    recommendation: 'Canopy remains balanced; schedule routine weekly leaf checks.',
  },
]

export const DEMO_WEATHER_PREVIEW = {
  temperature: '26°C',
  humidity: '78%',
  rainfall: '4.2 mm (24h forecast)',
  rainfallProbability: '65%',
  riskLevel: 'Moderate Fungal Watch',
  diseaseRiskNote:
    'Warm humidity (78%) and 65% rainfall chance elevate fungal leaf blight risk on Tomato and Potato foliage.',
  summary:
    'Illustrative weather card. Live localized Weather API alerts will be connected in Phase 9.',
}

export const DEMO_WEEKLY_SCAN_ACTIVITY = [
  { day: 'Mon', healthy: 2, diseased: 1 },
  { day: 'Tue', healthy: 3, diseased: 0 },
  { day: 'Wed', healthy: 1, diseased: 2 },
  { day: 'Thu', healthy: 4, diseased: 1 },
  { day: 'Fri', healthy: 2, diseased: 1 },
  { day: 'Sat', healthy: 3, diseased: 1 },
  { day: 'Sun', healthy: 2, diseased: 0 },
]

export const DEMO_TOP_DISEASES = [
  { name: 'Early Blight (Sample)', count: 3, crop: 'Potato / Tomato', severity: 'Moderate' },
  { name: 'Leaf Spot (Sample)', count: 2, crop: 'Rice', severity: 'High' },
  { name: 'Powdery Mildew (Sample)', count: 1, crop: 'Cucumber', severity: 'Low' },
]

export const DEMO_DISEASE_ALERTS = [
  {
    id: 'alert-high-1',
    plantName: 'Paddy Rice — Field D4',
    diseaseName: 'Leaf Spot Alert (Sample)',
    severity: 'High',
    scanDate: 'Dec 01, 2026',
    summary: 'High-priority sample alert flagged for drainage and lesion inspection.',
    recommendation:
      'Inspect field drainage, isolate severely affected leaves, and consult local agronomic guidance.',
  },
  {
    id: 'alert-mod-2',
    plantName: 'Russet Potato — Bed B2',
    diseaseName: 'Early Blight Watch (Sample)',
    severity: 'Moderate',
    scanDate: 'Dec 03, 2026',
    summary: 'Lower canopy moisture stress detected in sample screening log.',
    recommendation:
      'Remove spotted lower foliage and shift irrigation to early morning root watering.',
  },
  {
    id: 'alert-low-3',
    plantName: 'Garden Cucumber — Trellis E1',
    diseaseName: 'Powdery Mildew Watch (Sample)',
    severity: 'Moderate',
    scanDate: 'Nov 29, 2026',
    summary: 'Preventive watch triggered by elevated evening humidity in preview.',
    recommendation:
      'Increase spacing airflow around dense trellis vines and monitor leaf undersides.',
  },
]

export const DEMO_AI_INSIGHTS = [
  {
    id: 'insight-1',
    category: 'Preventive Care',
    title: 'Prune Lower Foliage Before Morning Irrigation',
    description:
      'Trimming older leaves near damp soil reduces soil-splash spore transfer on Tomato and Potato beds.',
  },
  {
    id: 'insight-2',
    category: 'Plant Health Tip',
    title: 'Capture Uniform Daylight Leaf Photos',
    description:
      'Ensure both upper and lower leaf surfaces are photographed in diffuse daylight for consistent AI screening.',
  },
  {
    id: 'insight-3',
    category: 'Weather-Aware Advice',
    title: 'Pause Overhead Watering Ahead of Rain',
    description:
      'With 65% sample rainfall probability and 78% humidity, avoid evening foliar watering to curb fungal spread.',
  },
]

export const DEMO_ACTIVITY_TIMELINE = [
  {
    id: 'act-1',
    type: 'scan',
    title: 'Healthy Scan Logged — Roma Tomato (Plot A1)',
    detail: 'Sample result: No active blight detected.',
    timestamp: 'Dec 04, 2026 • 09:40 AM',
    badge: 'Healthy',
  },
  {
    id: 'act-2',
    type: 'alert',
    title: 'Weather Risk Watch Updated',
    detail: 'Sample humidity reached 78%; fungal watch elevated for Potato & Tomato.',
    timestamp: 'Dec 03, 2026 • 04:15 PM',
    badge: 'Weather Alert',
  },
  {
    id: 'act-3',
    type: 'detection',
    title: 'Disease Watch Flagged — Russet Potato (Bed B2)',
    detail: 'Sample detection: Early Blight Watch (Moderate severity).',
    timestamp: 'Dec 03, 2026 • 11:20 AM',
    badge: 'Moderate',
  },
  {
    id: 'act-4',
    type: 'alert',
    title: 'High-Risk Alert — Paddy Rice (Field D4)',
    detail: 'Sample detection: Leaf Spot Alert queued for grower review.',
    timestamp: 'Dec 01, 2026 • 08:50 AM',
    badge: 'High',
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
    title: 'Sample Weather Humidity Notice',
    description:
      'Illustrative alert: Elevated humidity (>75%) increases fungal leaf risk on Potato and Tomato beds.',
    time: 'Preview Sample',
    type: 'warning',
  },
  {
    id: 'notif-2',
    title: 'Supabase Sync Ready Architecture',
    description:
      'Real-time user notifications across Web and Flutter will activate once Phase 3 authentication and Phase 9 weather rules are connected.',
    time: 'System Info',
    type: 'info',
  },
]
