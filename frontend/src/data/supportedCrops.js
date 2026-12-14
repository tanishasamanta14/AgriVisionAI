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
 * Static botanical species catalog for supported crops (no user/scan mock data).
 */
export const SUPPORTED_CROPS = [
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
