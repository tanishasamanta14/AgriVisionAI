/**
 * Full English, Hindi, and Bengali content dictionary for the public Landing Page
 * sections and Login/Sign-Up authentication screen.
 */
export const LANDING_COPY = {
  en: {
    nav: {
      home: 'Home',
      features: 'Features',
      howItWorks: 'How It Works',
      supportedPlants: 'Supported Plants',
      about: 'About',
      login: 'Login',
      getStarted: 'Get Started',
      goToDashboard: 'Go to Dashboard',
    },
    hero: {
      badge: 'Works in English • हिन्दी • বাংলা',
      titleStart: 'Take a Photo.',
      titleAccent: 'Heal Your Crop.',
      subtitle:
        'Point your camera at any plant leaf to detect diseases in seconds and get simple, step-by-step care advice in your own language.',
      ctaScanLoggedIn: 'Scan a Crop Now',
      ctaScanLoggedOut: 'Scan a Crop Free',
      ctaDashboard: 'Open Dashboard',
      ctaDemo: 'Try Live Demo',
      trust1: 'Free Weather Alerts',
      trust2: 'Works on Any Phone',
      trust3: 'Speaks Your Language',
      weatherChip: '26°C • Low Fungal Risk',
      pause: 'Pause',
      play: 'Play',
      previewTitle: '96% Healthy — No Spray Needed',
      previewSub: 'Tomato foliage • Keep normal morning watering',
      safe: 'Safe',
    },
    stats: {
      scopeBadge: 'Platform Scope',
      cards: [
        {
          label: 'Supported Plant Categories',
          value: '10 Crop Profiles',
          detail: 'Vegetables and staple cereal crops modeled for field and garden scans',
        },
        {
          label: 'AI Detection Capabilities',
          value: 'Gemini Vision AI',
          detail: 'Instant leaf disease recognition with severity scoring and plain-language summaries',
        },
        {
          label: 'Plant Health Monitoring',
          value: 'Continuous Tracking',
          detail: 'Time-series scan logs to observe recovery and early symptom trends',
        },
        {
          label: 'Smart Recommendations',
          value: 'Actionable Care',
          detail: 'Severity-aware treatment guidance combined with local weather context',
        },
      ],
    },
    features: {
      badge: 'Built for Every Farmer',
      title: 'Everything Your Farm Needs in One Place',
      subtitle:
        'Clear colors, real photos, and simple guidance — designed so anyone can use it easily.',
      card1Title: 'Instant Leaf Doctor',
      card1Sub: 'Traffic-light severity colors you recognize instantly',
      card1Body:
        'Upload or capture a leaf photo to detect blights, spots, and mildew in seconds with plain-language descriptions and numbered remedies.',
      healthy: 'Healthy',
      safe: 'Safe',
      moderate: 'Moderate',
      watch: 'Watch',
      urgent: 'Urgent',
      actNow: 'Act Now',
      card2Title: 'Live Farm Weather & Spray Advice',
      card2Sub: 'Know before rain or humidity spreads leaf fungus',
      card2Body:
        'Automatic GPS or village weather tracking calculates daily fungal pressure, safe spray wind windows, and 24-hour rainfall outlooks.',
      liveMeter: 'Live Fungal Meter',
      meterSample: '26.4°C • 78% Humidity',
      moderateRisk: 'Moderate Risk',
      card3Title: 'AI Crop Doctor in Your Language',
      card3Sub: 'English • हिन्दी • বাংলা with 1-tap question buttons',
      card3Body:
        'Ask about organic neem sprays, blight cures, or watering schedules — Gemini reads your farm plots and weather to answer in your chosen language.',
      card4Title: 'My Farm Plots & Detailed PDF Reports',
      card4Sub: '1-tap care logs + shareable diagnosis PDFs',
      card4Body:
        'Organize plots with 1-tap Watered/Sprayed logging, export brief farm history logs, or download detailed individual PDF treatment reports for any crop scan.',
      pdfLabel: 'Detailed Plant Health PDF',
      pdfTag: 'State + Cure Steps',
    },
    howItWorks: {
      badge: 'Simple 3-Step Guide',
      title: 'How AgriVision AI Works',
      subtitle:
        'No complicated setup or farming jargon — just snap, scan, and follow clear steps.',
      stepPrefix: 'Step',
      steps: [
        {
          step: '1',
          title: 'Take Leaf Photo',
          description:
            'Snap a clear daylight photo of one leaf using your phone camera or upload from your gallery.',
          tag: 'Takes 5 seconds',
        },
        {
          step: '2',
          title: 'AI Checks Health',
          description:
            'Gemini Vision scans spots, blight, and mildew immediately and scores health with simple colors.',
          tag: 'Instant AI Scan',
        },
        {
          step: '3',
          title: 'Get Easy Cure Steps',
          description:
            'See simple organic spray, pruning, and watering steps — in English, हिन्दी, or বাংলা.',
          tag: 'Downloadable PDF',
        },
      ],
    },
    plants: {
      badge: 'Crop Coverage',
      title: 'Supported Plants & Crops',
      subtitle:
        'Dedicated disease recognition and agronomic care profiles for key vegetables and staple grain crops.',
      all: 'All (10)',
      vegetables: 'Vegetables',
      cereals: 'Cereal Crops',
      catVegetable: 'Vegetable',
      catCereal: 'Cereal Crop',
    },
    whyChoose: {
      badge: 'Why Choose AgriVision AI',
      title: 'Practical Crop Intelligence Built for Real Growers',
      subtitle:
        'Every part of AgriVision AI is structured to turn leaf observations into timely, dependable care decisions—whether you manage a backyard vegetable bed or multi-acre harvests.',
      pillars: [
        {
          title: 'AI-Powered Analysis',
          description:
            'Designed around modern computer vision models to inspect leaf symptoms consistently without manual guesswork.',
        },
        {
          title: 'Easy-to-Understand Recommendations',
          description:
            'Translates complex pathology findings into plain-language preventive and corrective field steps.',
        },
        {
          title: 'Plant Health History',
          description:
            'Tracks past scans and severity notes over time with printable brief tables and detailed PDF reports.',
        },
        {
          title: 'Early Risk Awareness',
          description:
            'Pairs plant health observations with weather signals so growers can act before disease conditions peak.',
        },
      ],
    },
    cta: {
      badge: 'Free for Farmers • Instant AI Diagnosis',
      title: 'Ready to Protect Your Harvest?',
      subtitle:
        'Start scanning leaves, tracking crop plots, and getting weather-smart disease advice in English, हिन्दी, or বাংলা.',
      btnLoggedIn: 'Open My Farm Dashboard',
      btnSignUp: 'Create Free Farm Account',
      btnDemo: 'Open Demo Account',
    },
    faq: {
      badge: 'FAQ',
      title: 'Frequently Asked Questions',
      subtitle: 'Answers to common questions about AgriVision AI’s capabilities and crop coverage.',
      items: [
        {
          question: 'How does plant disease detection work?',
          answer:
            'You upload or capture a clear photograph of a plant leaf. AgriVision AI analyzes the crop species, detects visible disease symptoms, estimates severity, and pairs those findings with simple, step-by-step care recommendations.',
        },
        {
          question: 'Which vegetables and crops are supported?',
          answer:
            'Our core coverage includes Tomato, Potato, Chilli, Brinjal (Eggplant), Cucumber, Cabbage, and Cauliflower, alongside staple cereal crops including Rice, Wheat, and Corn.',
        },
        {
          question: 'Does AgriVision AI work in Hindi and Bengali?',
          answer:
            'Yes! You can switch between English, हिन्दी, and বাংলা on the landing page, login screen, or Profile & Settings. Menus, weather risk alerts, AI Crop Doctor replies, scan reports, and printable PDFs all adapt to your chosen language.',
        },
        {
          question: 'Can I monitor multiple plants?',
          answer:
            'Yes. You can organize scan history across multiple crop plots, log daily watering or organic sprays in one tap, and download detailed PDF reports anytime.',
        },
        {
          question: 'Is the platform free?',
          answer:
            'Core plant identification, weather fungal alerts, and disease screening features are free for farmers and growers — and you can explore right away with the 1-click Demo Account.',
        },
      ],
    },
    footer: {
      tagline:
        'AI-powered plant health monitoring, disease detection, and actionable crop care recommendations for modern agriculture.',
      about: 'About',
      features: 'Features',
      contact: 'Contact',
      privacy: 'Privacy Policy',
      terms: 'Terms & Conditions',
      rights: 'All rights reserved.',
      apiChecking: 'API Status: Checking...',
      apiConnected: 'API Status: Connected',
      apiOffline: 'API Status: Offline',
    },
    login: {
      heroTitle: 'Smart Plant Health Made Simple for Every Farmer.',
      heroSub:
        'Instant leaf disease scanning, daily rain & fungal risk warnings, and step-by-step care plans in your language.',
      feat1Title: 'Snap Any Leaf for Instant Check',
      feat1Sub: 'Clear health colors & printable PDF cure guides',
      feat2Title: 'Daily Rain & Fungal Warnings',
      feat2Sub: 'Know the safest time to water and spray crops',
      feat3Title: 'Crop Advice in English, हिन्दी & বাংলা',
      feat3Sub: 'Switch anytime on Landing, Login, or Profile & Settings',
      bottomPill: '10+ Crops Supported • Free Weather Risk',
      backHome: 'Back to Home',
      tabSignIn: 'Sign In',
      tabCreate: 'Create Account',
      recoveryBadge: 'Password Recovery',
      backSignIn: 'Back to Sign In',
      headingForgot: 'Reset Your Password',
      headingSignUp: 'Create Farm Account',
      headingSignIn: 'Welcome Back, Farmer!',
      subForgot: 'Enter your email and we will send a secure password recovery link.',
      subSignUp: 'Save your crops, scan history, and personalized AI care plans.',
      subSignIn: 'Sign in to view your farm plots, leaf scans, and weather alerts.',
      fullNameLabel: 'Full Name',
      emailLabel: 'Email Address',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Enter your password',
      forgotPassword: 'Forgot password?',
      pleaseWait: 'Please wait...',
      sendReset: 'Send Reset Link',
      createFree: 'Create Free Account',
      signInBtn: 'Sign In to My Farm',
      orTry: 'Or Try Instantly',
      exploreTitle: 'Want to explore first?',
      exploreSub: 'Try sample farm plots, leaf scans, and AI doctor — no signup needed.',
      autoFillDemo: 'Auto-Fill Demo Account',
      footerPrivacy: 'AgriVision AI — Your farm data stays private & secure',
    },
  },

  hi: {
    nav: {
      home: 'होम',
      features: 'विशेषताएँ',
      howItWorks: 'कैसे काम करता है',
      supportedPlants: 'समर्थित फसलें',
      about: 'परिचय',
      login: 'लॉगिन',
      getStarted: 'शुरू करें',
      goToDashboard: 'डैशबोर्ड खोलें',
    },
    hero: {
      badge: 'English • हिन्दी • বাংলা में उपलब्ध',
      titleStart: 'पत्ती की फोटो लें।',
      titleAccent: 'फसल को स्वस्थ बनाएँ।',
      subtitle:
        'किसी भी पौधे की पत्ती पर कैमरा लगाएँ — सेकंडों में रोग की पहचान करें और अपनी भाषा में आसान देखभाल सलाह पाएँ।',
      ctaScanLoggedIn: 'अभी फसल स्कैन करें',
      ctaScanLoggedOut: 'मुफ़्त फसल स्कैन करें',
      ctaDashboard: 'डैशबोर्ड खोलें',
      ctaDemo: 'लाइव डेमो देखें',
      trust1: 'मुफ़्त मौसम अलर्ट',
      trust2: 'हर फोन पर चलता है',
      trust3: 'आपकी अपनी भाषा में',
      weatherChip: '26°C • कम फंगल जोखिम',
      pause: 'रोकें',
      play: 'चलाएँ',
      previewTitle: '96% स्वस्थ — छिड़काव की ज़रूरत नहीं',
      previewSub: 'टमाटर की पत्तियाँ • सुबह सामान्य सिंचाई जारी रखें',
      safe: 'सुरक्षित',
    },
    stats: {
      scopeBadge: 'प्लेटफ़ॉर्म क्षमता',
      cards: [
        {
          label: 'समर्थित फसल श्रेणियाँ',
          value: '10 प्रमुख फसलें',
          detail: 'खेत और बाग़ की प्रमुख सब्ज़ियों व अनाज फसलों के लिए तैयार',
        },
        {
          label: 'AI रोग जांच क्षमता',
          value: 'जेमिनी विज़न AI',
          detail: 'तुरंत पत्ती रोग पहचान, गंभीरता स्तर और सरल भाषा में सारांश',
        },
        {
          label: 'फसल स्वास्थ्य निगरानी',
          value: 'निरंतर ट्रैकिंग',
          detail: 'समय के साथ सुधार और शुरुआती लक्षण देखने के लिए स्कैन रिकॉर्ड',
        },
        {
          label: 'स्मार्ट देखभाल सलाह',
          value: 'आसान उपाय',
          detail: 'स्थानीय मौसम के साथ गंभीरता-आधारित जैविक व सुरक्षित उपचार',
        },
      ],
    },
    features: {
      badge: 'हर किसान के लिए बनाया गया',
      title: 'आपके खेत की हर ज़रूरत एक ही जगह',
      subtitle:
        'साफ रंग, असली तस्वीरें और सरल सलाह — ताकि हर किसान बिना परेशानी के उपयोग कर सके।',
      card1Title: 'तुरंत पत्ती डॉक्टर',
      card1Sub: 'हरे-पीले-लाल रंग से तुरंत स्वास्थ्य समझें',
      card1Body:
        'पत्ती की फोटो अपलोड या कैप्चर करें और सेकंडों में झुलसा, धब्बा व फफूंद की पहचान कर आसान उपचार पाएँ।',
      healthy: 'स्वस्थ',
      safe: 'सुरक्षित',
      moderate: 'मध्यम',
      watch: 'ध्यान दें',
      urgent: 'तुरंत ध्यान',
      actNow: 'अभी करें',
      card2Title: 'लाइव खेत मौसम और छिड़काव सलाह',
      card2Sub: 'बारिश या नमी से रोग फैलने से पहले जानें',
      card2Body:
        'स्वचालित GPS या गाँव/शहर के मौसम से दैनिक फंगल जोखिम, सुरक्षित हवा और 24 घंटे का पूर्वानुमान देखें।',
      liveMeter: 'लाइव फंगल मीटर',
      meterSample: '26.4°C • 78% नमी',
      moderateRisk: 'मध्यम जोखिम',
      card3Title: 'आपकी भाषा में AI फसल डॉक्टर',
      card3Sub: 'English • हिन्दी • বাংলা में 1-टैप सवाल बटन',
      card3Body:
        'जैविक नीम स्प्रे, झुलसा इलाज या सिंचाई के बारे में पूछें — जेमिनी आपके खेत और मौसम के अनुसार आपकी भाषा में जवाब देता है।',
      card4Title: 'मेरे खेत प्लॉट और विस्तृत PDF रिपोर्ट',
      card4Sub: '1-टैप देखभाल लॉग + साझा करने योग्य PDF',
      card4Body:
        '1-टैप में पानी/छिड़काव दर्ज करें, संक्षिप्त इतिहास तालिका प्रिंट करें या किसी भी स्कैन की विस्तृत PDF रिपोर्ट डाउनलोड करें।',
      pdfLabel: 'विस्तृत फसल स्वास्थ्य PDF',
      pdfTag: 'स्थिति + उपचार कदम',
    },
    howItWorks: {
      badge: 'आसान 3-चरणीय गाइड',
      title: 'AgriVision AI कैसे काम करता है',
      subtitle: 'कोई कठिन सेटअप नहीं — बस फोटो खींचें, स्कैन करें और आसान उपाय अपनाएँ।',
      stepPrefix: 'चरण',
      steps: [
        {
          step: '1',
          title: 'पत्ती की फोटो लें',
          description:
            'फोन के कैमरे से अच्छी रोशनी में एक पत्ती की साफ फोटो लें या गैलरी से चुनें।',
          tag: 'बस 5 सेकंड',
        },
        {
          step: '2',
          title: 'AI स्वास्थ्य जाँचेगा',
          description:
            'जेमिनी विज़न तुरंत दाग, झुलसा और फफूंद की जांच कर सरल रंगों में परिणाम दिखाता है।',
          tag: 'तुरंत AI स्कैन',
        },
        {
          step: '3',
          title: 'आसान इलाज के कदम पाएँ',
          description:
            'English, हिन्दी या বাংলা में जैविक स्प्रे, छँटाई और सिंचाई के आसान चरण देखें।',
          tag: 'PDF डाउनलोड',
        },
      ],
    },
    plants: {
      badge: 'फसल कवरेज',
      title: 'समर्थित पौधे और फसलें',
      subtitle: 'प्रमुख सब्ज़ियों और अनाज फसलों के लिए समर्पित रोग पहचान और देखभाल प्रोफ़ाइल।',
      all: 'सभी (10)',
      vegetables: 'सब्ज़ियाँ',
      cereals: 'अनाज फसलें',
      catVegetable: 'सब्ज़ी',
      catCereal: 'अनाज फसल',
    },
    whyChoose: {
      badge: 'AgriVision AI क्यों चुनें',
      title: 'असली किसानों के लिए व्यावहारिक फसल मार्गदर्शन',
      subtitle:
        'AgriVision AI का हर हिस्सा पत्ती के लक्षणों को समय पर और भरोसेमंद देखभाल निर्णयों में बदलने के लिए बनाया गया है।',
      pillars: [
        {
          title: 'AI-आधारित विश्लेषण',
          description:
            'बिना अंदाज़े के पत्ती के लक्षणों की सटीक जांच के लिए आधुनिक कंप्यूटर विज़न मॉडल।',
        },
        {
          title: 'आसानी से समझ आने वाली सलाह',
          description:
            'जटिल रोग जानकारी को सरल भाषा में रोकथाम और उपचार के कदमों में बदलता है।',
        },
        {
          title: 'फसल स्वास्थ्य इतिहास',
          description:
            'पुराने स्कैन, संक्षिप्त लॉगबुक तालिका और विस्तृत PDF रिपोर्ट को सुरक्षित रखता है।',
        },
        {
          title: 'समय से पहले जोखिम चेतावनी',
          description:
            'मौसम संकेतों को फसल स्वास्थ्य के साथ जोड़ता है ताकि रोग बढ़ने से पहले बचाव हो सके।',
        },
      ],
    },
    cta: {
      badge: 'किसानों के लिए मुफ़्त • तुरंत AI जांच',
      title: 'अपनी फसल सुरक्षित करने के लिए तैयार हैं?',
      subtitle:
        'पत्ती स्कैन करना, प्लॉट ट्रैक करना और English, हिन्दी या বাংলা में मौसम-आधारित सलाह पाना शुरू करें।',
      btnLoggedIn: 'मेरा खेत डैशबोर्ड खोलें',
      btnSignUp: 'मुफ़्त किसान खाता बनाएँ',
      btnDemo: 'डेमो खाता खोलें',
    },
    faq: {
      badge: 'सामान्य प्रश्न',
      title: 'अक्सर पूछे जाने वाले प्रश्न',
      subtitle: 'AgriVision AI की सुविधाओं और समर्थित फसलों से जुड़े प्रमुख उत्तर।',
      items: [
        {
          question: 'पौधों के रोग की पहचान कैसे काम करती है?',
          answer:
            'आप पौधे की पत्ती की एक साफ फोटो अपलोड या कैप्चर करते हैं। AgriVision AI फसल पहचानता है, रोग के लक्षण व गंभीरता जाँचता है और सरल भाषा में उपचार के चरण बताता है।',
        },
        {
          question: 'कौन-कौन सी सब्ज़ियाँ और फसलें समर्थित हैं?',
          answer:
            'हमारी मुख्य सूची में टमाटर, आलू, मिर्च, बैंगन, खीरा, पत्ता गोभी और फूल गोभी के साथ धान, गेहूँ और मक्का शामिल हैं।',
        },
        {
          question: 'क्या AgriVision AI हिन्दी और बांग्ला में काम करता है?',
          answer:
            'हाँ! आप होम पेज, लॉगिन पेज या प्रोफ़ाइल और सेटिंग्स से कभी भी English, हिन्दी और বাংলা चुन सकते हैं। सभी मेनू, मौसम अलर्ट, AI डॉक्टर के जवाब और PDF रिपोर्ट आपकी भाषा में दिखते हैं।',
        },
        {
          question: 'क्या मैं एक से अधिक पौधों की निगरानी कर सकता हूँ?',
          answer:
            'हाँ। आप कई प्लॉट और फसलों का इतिहास सहेज सकते हैं, 1-टैप में पानी/छिड़काव दर्ज कर सकते हैं और कभी भी PDF रिपोर्ट डाउनलोड कर सकते हैं।',
        },
        {
          question: 'क्या यह प्लेटफ़ॉर्म मुफ़्त है?',
          answer:
            'हाँ, मुख्य फसल जांच, मौसम जोखिम अलर्ट और डेमो खाता किसानों के उपयोग के लिए मुफ़्त उपलब्ध हैं।',
        },
      ],
    },
    footer: {
      tagline:
        'आधुनिक खेती के लिए AI-आधारित फसल स्वास्थ्य निगरानी, रोग पहचान और व्यावहारिक देखभाल सलाह।',
      about: 'परिचय',
      features: 'विशेषताएँ',
      contact: 'संपर्क',
      privacy: 'गोपनीयता नीति',
      terms: 'नियम एवं शर्तें',
      rights: 'सर्वाधिकार सुरक्षित।',
      apiChecking: 'API स्थिति: जांच हो रही है...',
      apiConnected: 'API स्थिति: जुड़ा हुआ',
      apiOffline: 'API स्थिति: ऑफ़लाइन',
    },
    login: {
      heroTitle: 'हर किसान के लिए स्मार्ट फसल देखभाल अब बेहद आसान।',
      heroSub:
        'तुरंत पत्ती रोग जांच, दैनिक बारिश व फंगल जोखिम अलर्ट और आपकी भाषा में सरल देखभाल योजना।',
      feat1Title: 'किसी भी पत्ती की तुरंत जांच करें',
      feat1Sub: 'स्पष्ट स्वास्थ्य रंग और प्रिंट करने योग्य PDF गाइड',
      feat2Title: 'दैनिक बारिश और फंगल चेतावनी',
      feat2Sub: 'सिंचाई और छिड़काव का सबसे सुरक्षित समय जानें',
      feat3Title: 'English, हिन्दी और বাংলা में सलाह',
      feat3Sub: 'होम, लॉगिन या प्रोफ़ाइल से कभी भी भाषा बदलें',
      bottomPill: '10+ फसलें समर्थित • मुफ़्त मौसम जोखिम',
      backHome: 'होम पर वापस जाएँ',
      tabSignIn: 'साइन इन',
      tabCreate: 'नया खाता बनाएँ',
      recoveryBadge: 'पासवर्ड रिकवरी',
      backSignIn: 'साइन इन पर लौटें',
      headingForgot: 'अपना पासवर्ड रीसेट करें',
      headingSignUp: 'किसान खाता बनाएँ',
      headingSignIn: 'स्वागत है, किसान भाई!',
      subForgot: 'अपना ईमेल दर्ज करें और हम सुरक्षित पासवर्ड रीसेट लिंक भेजेंगे।',
      subSignUp: 'अपनी फसलें, स्कैन इतिहास और व्यक्तिगत AI देखभाल योजना सहेजें।',
      subSignIn: 'अपने खेत प्लॉट, पत्ती स्कैन और मौसम अलर्ट देखने के लिए साइन इन करें।',
      fullNameLabel: 'पूरा नाम',
      emailLabel: 'ईमेल पता',
      passwordLabel: 'पासवर्ड',
      passwordPlaceholder: 'अपना पासवर्ड दर्ज करें',
      forgotPassword: 'पासवर्ड भूल गए?',
      pleaseWait: 'कृपया प्रतीक्षा करें...',
      sendReset: 'रीसेट लिंक भेजें',
      createFree: 'मुफ़्त खाता बनाएँ',
      signInBtn: 'मेरे खेत में साइन इन करें',
      orTry: 'या तुरंत आज़माएँ',
      exploreTitle: 'पहले बिना खाते के देखना चाहते हैं?',
      exploreSub: 'नमूना प्लॉट, पत्ती स्कैन और AI डॉक्टर आज़माएँ — साइनअप ज़रूरी नहीं।',
      autoFillDemo: 'डेमो खाता ऑटो-फ़िल करें',
      footerPrivacy: 'AgriVision AI — आपके खेत का डेटा निजी और सुरक्षित रहता है',
    },
  },

  bn: {
    nav: {
      home: 'হোম',
      features: 'বৈশিষ্ট্যসমূহ',
      howItWorks: 'কীভাবে কাজ করে',
      supportedPlants: 'সমর্থিত ফসল',
      about: 'আমাদের সম্পর্কে',
      login: 'লগইন',
      getStarted: 'শুরু করুন',
      goToDashboard: 'ড্যাশবোর্ডে যান',
    },
    hero: {
      badge: 'English • हिन्दी • বাংলা ভাষায় উপলব্ধ',
      titleStart: 'পাতার ছবি তুলুন।',
      titleAccent: 'ফসল সুস্থ রাখুন।',
      subtitle:
        'যেকোনো গাছের পাতায় ক্যামেরা ধরুন — কয়েক সেকেন্ডে রোগ শনাক্ত করুন এবং নিজের ভাষায় সহজ ধাপে ধাপে যত্নের পরামর্শ পান।',
      ctaScanLoggedIn: 'এখনই ফসল স্ক্যান করুন',
      ctaScanLoggedOut: 'বিনামূল্যে ফসল স্ক্যান করুন',
      ctaDashboard: 'ড্যাশবোর্ড খুলুন',
      ctaDemo: 'লাইভ ডেমো দেখুন',
      trust1: 'বিনামূল্যে আবহাওয়া সতর্কতা',
      trust2: 'যেকোনো ফোনে চলে',
      trust3: 'আপনার নিজের ভাষায়',
      weatherChip: '26°C • কম ছত্রাক ঝুঁকি',
      pause: 'বিরতি',
      play: 'চালু',
      previewTitle: '96% সুস্থ — স্প্রে করার প্রয়োজন নেই',
      previewSub: 'টমেটো পাতা • সকালে স্বাভাবিক জল দেওয়া চালিয়ে যান',
      safe: 'নিরাপদ',
    },
    stats: {
      scopeBadge: 'প্ল্যাটফর্ম সক্ষমতা',
      cards: [
        {
          label: 'সমর্থিত ফসলের ধরন',
          value: '১০টি ফসল প্রোফাইল',
          detail: 'খামার ও বাগানের প্রধান সবজি এবং শস্য ফসলের জন্য তৈরি',
        },
        {
          label: 'AI রোগ শনাক্তকরণ',
          value: 'জেমিনি ভিশন AI',
          detail: 'তাৎক্ষণিক পাতার রোগ শনাক্তকরণ, তীব্রতা ও সহজ বাংলায় সারসংক্ষেপ',
        },
        {
          label: 'গাছের স্বাস্থ্য পর্যবেক্ষণ',
          value: 'নিয়মিত ট্র্যাকিং',
          detail: 'সময়ের সাথে সুস্থতা ও প্রাথমিক লক্ষণ বোঝার জন্য স্ক্যান লগ',
        },
        {
          label: 'স্মার্ট যত্নের পরামর্শ',
          value: 'কার্যকরী পদক্ষেপ',
          detail: 'স্থানীয় আবহাওয়ার সাথে সামঞ্জস্যপূর্ণ জৈব ও নিরাপদ চিকিৎসা',
        },
      ],
    },
    features: {
      badge: 'প্রতিটি কৃষকের জন্য তৈরি',
      title: 'আপনার খামারের সব প্রয়োজন এক জায়গায়',
      subtitle:
        'সহজ রঙ, বাস্তব ছবি এবং সরল পরামর্শ — যাতে যে কেউ অনায়াসে ব্যবহার করতে পারেন।',
      card1Title: 'তাৎক্ষণিক পাতার ডাক্তার',
      card1Sub: 'সবুজ-হলুদ-লাল রঙে এক নজরে গাছের অবস্থা বুঝুন',
      card1Body:
        'পাতার ছবি তুলুন বা আপলোড করুন এবং সেকেন্ডের মধ্যে ব্লাইট, দাগ ও ছত্রাক শনাক্ত করে সহজ প্রতিকার পান।',
      healthy: 'সুস্থ',
      safe: 'নিরাপদ',
      moderate: 'মাঝারি',
      watch: 'নজর রাখুন',
      urgent: 'জরুরি',
      actNow: 'এখনই ব্যবস্থা নিন',
      card2Title: 'লাইভ খামারের আবহাওয়া ও স্প্রে পরামর্শ',
      card2Sub: 'বৃষ্টি বা আর্দ্রতায় ছত্রাক ছড়ানোর আগেই জানুন',
      card2Body:
        'স্বয়ংক্রিয় GPS বা গ্রাম/শহরের আবহাওয়া থেকে দৈনিক ছত্রাক ঝুঁকি, নিরাপদ বাতাস ও ২৪ ঘণ্টার পূর্বাভাস দেখুন।',
      liveMeter: 'লাইভ ছত্রাক মিটার',
      meterSample: '26.4°C • 78% আর্দ্রতা',
      moderateRisk: 'মাঝারি ঝুঁকি',
      card3Title: 'আপনার ভাষায় AI ফসল ডাক্তার',
      card3Sub: 'English • हिन्दी • বাংলায় ১-ট্যাপ প্রশ্ন বাটন',
      card3Body:
        'জৈব নিম তেল স্প্রে, ব্লাইট প্রতিকার বা সেচ নিয়ে প্রশ্ন করুন — জেমিনি আপনার ফসল ও আবহাওয়া দেখে আপনার ভাষায় উত্তর দেয়।',
      card4Title: 'আমার খামারের প্লট ও বিস্তারিত PDF রিপোর্ট',
      card4Sub: '১-ট্যাপ যত্নের লগ + শেয়ারযোগ্য PDF রিপোর্ট',
      card4Body:
        'এক ট্যাপে জল/স্প্রে নথিভুক্ত করুন, সংক্ষিপ্ত লগবুক প্রিন্ট করুন অথবা যেকোনো স্ক্যানের বিস্তারিত PDF ডাউনলোড করুন।',
      pdfLabel: 'বিস্তারিত গাছের স্বাস্থ্য PDF',
      pdfTag: 'অবস্থা + প্রতিকার ধাপ',
    },
    howItWorks: {
      badge: 'সহজ ৩-ধাপের গাইড',
      title: 'AgriVision AI কীভাবে কাজ করে',
      subtitle: 'কোনো জটিল সেটআপ নেই — শুধু ছবি তুলুন, স্ক্যান করুন এবং সহজ ধাপ অনুসরণ করুন।',
      stepPrefix: 'ধাপ',
      steps: [
        {
          step: '1',
          title: 'পাতার ছবি তুলুন',
          description:
            'দিনের আলোয় ফোনের ক্যামেরা দিয়ে একটি পাতার পরিষ্কার ছবি তুলুন বা গ্যালারি থেকে বেছে নিন।',
          tag: 'মাত্র ৫ সেকেন্ড',
        },
        {
          step: '2',
          title: 'AI স্বাস্থ্য পরীক্ষা করে',
          description:
            'জেমিনি ভিশন তাৎক্ষণিকভাবে দাগ, ধসা ও ছত্রাক পরীক্ষা করে সহজ রঙে ফলাফল দেখায়।',
          tag: 'তাৎক্ষণিক AI স্ক্যান',
        },
        {
          step: '3',
          title: 'সহজ প্রতিকার ধাপ পান',
          description:
            'English, हिन्दी বা বাংলায় সহজ জৈব স্প্রে, ছাঁটাই ও জল দেওয়ার নিয়ম দেখুন।',
          tag: 'PDF ডাউনলোডযোগ্য',
        },
      ],
    },
    plants: {
      badge: 'ফসল কভারেজ',
      title: 'সমর্থিত গাছপালা ও ফসল',
      subtitle: 'প্রধান সবজি ও শস্য ফসলের জন্য বিশেষ রোগ শনাক্তকরণ এবং যত্নের প্রোফাইল।',
      all: 'সব (১০)',
      vegetables: 'সবজি',
      cereals: 'শস্য ফসল',
      catVegetable: 'সবজি',
      catCereal: 'শস্য ফসল',
    },
    whyChoose: {
      badge: 'কেন AgriVision AI বেছে নেবেন',
      title: 'বাস্তব কৃষকদের জন্য কার্যকরী ফসল বুদ্ধিমত্তা',
      subtitle:
        'AgriVision AI-এর প্রতিটি অংশ পাতার লক্ষণকে সময়মতো ও নির্ভরযোগ্য যত্নের সিদ্ধান্তে পরিণত করার জন্য তৈরি।',
      pillars: [
        {
          title: 'AI-চালিত বিশ্লেষণ',
          description:
            'অনুমান ছাড়াই পাতার রোগের লক্ষণ সঠিকভাবে পরীক্ষা করতে আধুনিক কম্পিউটার ভিশন মডেল।',
        },
        {
          title: 'সহজে বোঝার মতো পরামর্শ',
          description:
            'জটিল রোগের তথ্যকে সহজ ভাষায় প্রতিরোধমূলক ও সংশোধনমূলক ধাপে রূপান্তর করে।',
        },
        {
          title: 'গাছের স্বাস্থ্য ইতিহাস',
          description:
            'আগের স্ক্যান, প্রিন্টযোগ্য সংক্ষিপ্ত তালিকা এবং বিস্তারিত PDF রিপোর্ট সুরক্ষিত রাখে।',
        },
        {
          title: 'আগাম ঝুঁকি সচেতনতা',
          description:
            'রোগ বাড়ার আগেই ব্যবস্থা নেওয়ার জন্য গাছের স্বাস্থ্যের সাথে আবহাওয়ার সংকেত যুক্ত করে।',
        },
      ],
    },
    cta: {
      badge: 'কৃষকদের জন্য বিনামূল্যে • তাৎক্ষণিক AI রোগ নির্ণয়',
      title: 'আপনার ফসল সুরক্ষিত করতে প্রস্তুত?',
      subtitle:
        'পাতা স্ক্যান করা, প্লট ট্র্যাক করা এবং English, हिन्दी বা বাংলায় আবহাওয়া-ভিত্তিক পরামর্শ নেওয়া শুরু করুন।',
      btnLoggedIn: 'আমার খামারের ড্যাশবোর্ড খুলুন',
      btnSignUp: 'বিনামূল্যে খামার অ্যাকাউন্ট তৈরি করুন',
      btnDemo: 'ডেমো অ্যাকাউন্ট খুলুন',
    },
    faq: {
      badge: 'সাধারণ প্রশ্নোত্তর',
      title: 'প্রায়শই জিজ্ঞাসিত প্রশ্ন',
      subtitle: 'AgriVision AI-এর সুবিধা ও সমর্থিত ফসল সম্পর্কে সাধারণ প্রশ্নের উত্তর।',
      items: [
        {
          question: 'গাছের রোগ শনাক্তকরণ কীভাবে কাজ করে?',
          answer:
            'আপনি গাছের পাতার একটি পরিষ্কার ছবি তুলুন বা আপলোড করুন। AgriVision AI ফসল চিনে নেয়, রোগের লক্ষণ ও তীব্রতা নির্ণয় করে এবং সহজ ধাপে ধাপে যত্নের পরামর্শ দেয়।',
        },
        {
          question: 'কোন কোন সবজি ও ফসল সমর্থিত?',
          answer:
            'আমাদের তালিকায় টমেটো, আলু, কাঁচালঙ্কা, বেগুন, শসা, বাঁধাকপি এবং ফুলকপির পাশাপাশি ধান, গম ও ভুট্টা রয়েছে।',
        },
        {
          question: 'AgriVision AI কি বাংলা ও হিন্দিতে কাজ করে?',
          answer:
            'হ্যাঁ! আপনি হোম পেজ, লগইন পেজ অথবা প্রোফাইল ও সেটিংস থেকে যেকোনো সময় English, हिन्दी ও বাংলা বেছে নিতে পারেন। মেনু, আবহাওয়া সতর্কতা, AI ডাক্তারের উত্তর এবং PDF রিপোর্ট সব আপনার ভাষায় দেখাবে।',
        },
        {
          question: 'আমি কি একাধিক গাছ বা প্লট পর্যবেক্ষণ করতে পারি?',
          answer:
            'হ্যাঁ। আপনি একাধিক ফসল ও প্লটের স্ক্যান ইতিহাস সংরক্ষণ করতে, ১-ট্যাপে জল/স্প্রে নথিভুক্ত করতে এবং যেকোনো সময় PDF রিপোর্ট ডাউনলোড করতে পারেন।',
        },
        {
          question: 'এই প্ল্যাটফর্মটি কি বিনামূল্যে ব্যবহার করা যায়?',
          answer:
            'হ্যাঁ, মূল পাতা পরীক্ষা, আবহাওয়া ছত্রাক সতর্কতা এবং ডেমো অ্যাকাউন্ট কৃষকদের জন্য বিনামূল্যে ব্যবহারযোগ্য।',
        },
      ],
    },
    footer: {
      tagline:
        'আধুনিক কৃষির জন্য AI-চালিত গাছের স্বাস্থ্য পর্যবেক্ষণ, রোগ শনাক্তকরণ এবং কার্যকরী যত্নের পরামর্শ।',
      about: 'আমাদের সম্পর্কে',
      features: 'বৈশিষ্ট্যসমূহ',
      contact: 'যোগাযোগ',
      privacy: 'গোপনীয়তা নীতি',
      terms: 'শর্তাবলী',
      rights: 'সর্বস্বত্ব সংরক্ষিত।',
      apiChecking: 'API স্ট্যাটাস: যাচাই হচ্ছে...',
      apiConnected: 'API স্ট্যাটাস: সংযুক্ত',
      apiOffline: 'API স্ট্যাটাস: অফলাইন',
    },
    login: {
      heroTitle: 'প্রতিটি কৃষকের জন্য স্মার্ট গাছের যত্ন এখন আরও সহজ।',
      heroSub:
        'তাৎক্ষণিক পাতার রোগ পরীক্ষা, দৈনিক বৃষ্টি ও ছত্রাক সতর্কতা এবং আপনার ভাষায় ধাপে ধাপে যত্নের পরিকল্পনা।',
      feat1Title: 'যেকোনো পাতার তাৎক্ষণিক পরীক্ষা',
      feat1Sub: 'স্পষ্ট স্বাস্থ্য রঙ ও প্রিন্টযোগ্য PDF গাইড',
      feat2Title: 'দৈনিক বৃষ্টি ও ছত্রাক সতর্কতা',
      feat2Sub: 'জল দেওয়া ও স্প্রে করার সবচেয়ে নিরাপদ সময় জানুন',
      feat3Title: 'English, हिन्दी ও বাংলায় পরামর্শ',
      feat3Sub: 'হোম, লগইন বা প্রোফাইল থেকে যেকোনো সময় ভাষা বদলান',
      bottomPill: '১০+ ফসল সমর্থিত • বিনামূল্যে আবহাওয়া ঝুঁকি',
      backHome: 'হোমে ফিরে যান',
      tabSignIn: 'সাইন ইন',
      tabCreate: 'অ্যাকাউন্ট তৈরি করুন',
      recoveryBadge: 'পাসওয়ার্ড রিকভারি',
      backSignIn: 'সাইন ইন-এ ফিরে যান',
      headingForgot: 'পাসওয়ার্ড রিসেট করুন',
      headingSignUp: 'খামার অ্যাকাউন্ট তৈরি করুন',
      headingSignIn: 'স্বাগতম, কৃষক বন্ধু!',
      subForgot: 'আপনার ইমেইল লিখুন, আমরা নিরাপদ পাসওয়ার্ড রিসেট লিংক পাঠাব।',
      subSignUp: 'আপনার ফসল, স্ক্যান ইতিহাস এবং ব্যক্তিগত AI যত্নের পরিকল্পনা সংরক্ষণ করুন।',
      subSignIn: 'আপনার ফসলের প্লট, পাতা পরীক্ষা ও আবহাওয়া সতর্কতা দেখতে সাইন ইন করুন।',
      fullNameLabel: 'পূর্ণ নাম',
      emailLabel: 'ইমেইল ঠিকানা',
      passwordLabel: 'পাসওয়ার্ড',
      passwordPlaceholder: 'আপনার পাসওয়ার্ড লিখুন',
      forgotPassword: 'পাসওয়ার্ড ভুলে গেছেন?',
      pleaseWait: 'অনুগ্রহ করে অপেক্ষা করুন...',
      sendReset: 'রিসেট লিংক পাঠান',
      createFree: 'বিনামূল্যে অ্যাকাউন্ট তৈরি করুন',
      signInBtn: 'আমার খামারে সাইন ইন করুন',
      orTry: 'অথবা এখনই দেখুন',
      exploreTitle: 'আগে ঘুরে দেখতে চান?',
      exploreSub: 'নমুনা প্লট, পাতা পরীক্ষা এবং AI ডাক্তার দেখুন — সাইনআপ ছাড়াই।',
      autoFillDemo: 'ডেমো অ্যাকাউন্ট অটো-ফিল করুন',
      footerPrivacy: 'AgriVision AI — আপনার খামারের তথ্য ব্যক্তিগত ও সুরক্ষিত থাকে',
    },
  },
}

export function getLandingCopy(language = 'en') {
  return LANDING_COPY[language] || LANDING_COPY.en
}
