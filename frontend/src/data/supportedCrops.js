import brinjalImg from '../assets/images/brinjal.webp'
import cabbageImg from '../assets/images/cabbage.webp'
import cauliflowerImg from '../assets/images/cauliflower.webp'
import chilliImg from '../assets/images/chilli.webp'
import cornImg from '../assets/images/corn.webp'
import cucumberImg from '../assets/images/cucumber.webp'
import potatoImg from '../assets/images/potato.webp'
import riceImg from '../assets/images/rice.webp'
import tomatoImg from '../assets/images/tomato.webp'
import wheatImg from '../assets/images/wheat.webp'

/**
 * Static botanical species catalog for supported crops (no user/scan mock data).
 */
export const SUPPORTED_CROPS = [
  {
    name: 'Tomato',
    name_hi: 'टमाटर',
    name_bn: 'টমেটো',
    botanical: 'Solanum lycopersicum',
    category: 'Vegetable',
    image: tomatoImg,
    focus: 'Early blight, late blight, septoria leaf spot, and blossom vitality.',
    focus_hi: 'अर्ली ब्लाइट, लेट ब्लाइट, सेप्टोरिया पत्ती धब्बा और फूलों का स्वास्थ्य।',
    focus_bn: 'আর্লি ব্লাইট, লেট ব্লাইট, সেপ্টোরিয়া পাতার দাগ এবং ফুলের সতেজতা।',
  },
  {
    name: 'Potato',
    name_hi: 'आलू',
    name_bn: 'আলু',
    botanical: 'Solanum tuberosum',
    category: 'Vegetable',
    image: potatoImg,
    focus: 'Foliage blight screening, tuber-stage moisture balance, and leaf curl.',
    focus_hi: 'पत्ती झुलसा जांच, कंद अवस्था में नमी संतुलन और पत्ती मुड़ना।',
    focus_bn: 'পাতার ধসা পরীক্ষা, আলু গজানোর আর্দ্রতা ভারসাম্য এবং পাতা কুঁকড়ানো।',
  },
  {
    name: 'Chilli',
    name_hi: 'मिर्च',
    name_bn: 'কাঁচালঙ্কা',
    botanical: 'Capsicum annuum',
    category: 'Vegetable',
    image: chilliImg,
    focus: 'Anthracnose, bacterial leaf spot, and curling stress indicators.',
    focus_hi: 'एन्थ्रेक्नोज़, जीवाणु पत्ती धब्बा और पत्ती मुड़ने के लक्षण।',
    focus_bn: 'অ্যানথ্রাকনোজ, ব্যাকটেরিয়াল পাতার দাগ এবং পাতা কুঁকড়ানো লক্ষণ।',
  },
  {
    name: 'Brinjal',
    name_hi: 'बैंगन',
    name_bn: 'বেগুন',
    botanical: 'Solanum melongena',
    category: 'Vegetable',
    image: brinjalImg,
    focus: 'Leaf blight, bacterial wilt indicators, and fruit surface health.',
    focus_hi: 'पत्ती झुलसा, बैक्टीरियल विल्ट और फल की सतह का स्वास्थ्य।',
    focus_bn: 'পাতার ধসা, ব্যাকটেরিয়াল উইল্ট এবং ফলের ত্বকের স্বাস্থ্য।',
  },
  {
    name: 'Cucumber',
    name_hi: 'खीरा',
    name_bn: 'শসা',
    botanical: 'Cucumis sativus',
    category: 'Vegetable',
    image: cucumberImg,
    focus: 'Powdery mildew, downy mildew, and mosaic leaf patterns.',
    focus_hi: 'पाउडरी मिल्ड्यू, डाउनी मिल्ड्यू और मोज़ेक पत्ती लक्षण।',
    focus_bn: 'পাউডারি মিলডিউ, ডাউনি মিলডিউ এবং মোজাইক পাতার দাগ।',
  },
  {
    name: 'Cabbage',
    name_hi: 'पत्ता गोभी',
    name_bn: 'বাঁধাকপি',
    botanical: 'Brassica oleracea',
    category: 'Vegetable',
    image: cabbageImg,
    focus: 'Black rot margins, leaf spot, and outer wrapper leaf inspection.',
    focus_hi: 'ब्लैक रॉट किनारे, पत्ती धब्बा और बाहरी पत्तों की जांच।',
    focus_bn: 'ব্ল্যাক রট কিনারা, পাতার দাগ এবং বাইরের পাতার পরীক্ষা।',
  },
  {
    name: 'Cauliflower',
    name_hi: 'फूल गोभी',
    name_bn: 'ফুলকপি',
    botanical: 'Brassica oleracea var. botrytis',
    category: 'Vegetable',
    image: cauliflowerImg,
    focus: 'Alternaria leaf spot, downy mildew, and curd protection checks.',
    focus_hi: 'ऑल्टरनेरिया पत्ती धब्बा, डाउनी मिल्ड्यू और फूल की सुरक्षा जांच।',
    focus_bn: 'অল্টারনেরিয়া পাতার দাগ, ডাউনি মিলডিউ এবং ফুলের সুরক্ষা পরীক্ষা।',
  },
  {
    name: 'Rice',
    name_hi: 'धान',
    name_bn: 'ধান',
    botanical: 'Oryza sativa',
    category: 'Cereal Crop',
    image: riceImg,
    focus: 'Rice blast lesions, brown spot, and bacterial leaf blight.',
    focus_hi: 'धान का झोंका रोग (ब्लास्ट), भूरा धब्बा और जीवाणु पत्ती झुलसा।',
    focus_bn: 'ধানের ব্লাস্ট দাগ, বাদামি দাগ এবং ব্যাকটেরিয়াল পাতার ধসা।',
  },
  {
    name: 'Wheat',
    name_hi: 'गेहूँ',
    name_bn: 'গম',
    botanical: 'Triticum aestivum',
    category: 'Cereal Crop',
    image: wheatImg,
    focus: 'Leaf rust, stripe rust, and powdery mildew monitoring.',
    focus_hi: 'पत्ती का रतुआ, पीला रतुआ और पाउडरी मिल्ड्यू निगरानी।',
    focus_bn: 'পাতার মরিচা রোগ, ডোরা মরিচা এবং পাউডারি মিলডিউ পর্যবেক্ষণ।',
  },
  {
    name: 'Corn',
    name_hi: 'मक्का',
    name_bn: 'ভুট্টা',
    botanical: 'Zea mays',
    category: 'Cereal Crop',
    image: cornImg,
    focus: 'Northern corn leaf blight, common rust, and gray leaf spot.',
    focus_hi: 'मक्का पत्ती झुलसा, सामान्य रतुआ और ग्रे लीफ स्पॉट।',
    focus_bn: 'ভুট্টার পাতার ধসা, সাধারণ মরিচা এবং ধূসর পাতার দাগ।',
  },
]
