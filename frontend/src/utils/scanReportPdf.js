import { localizeDomainText, TRANSLATIONS } from '../i18n/translations'

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/**
 * Extract clean farmer-readable state description and grower notes from a scan record.
 */
export function resolveScanNarrative(scan, language = 'en') {
  const rawNotes = String(scan?.notes || '').trim()
  let growerNote = ''
  let aiSummary = String(scan?.summary || '').trim()

  if (rawNotes.includes('AI Summary:')) {
    const [before, after] = rawNotes.split('AI Summary:')
    growerNote = before.trim()
    if (!aiSummary) aiSummary = after.trim()
  } else if (!aiSummary && rawNotes) {
    aiSummary = rawNotes
  } else if (rawNotes && rawNotes !== aiSummary) {
    growerNote = rawNotes
  }

  const primaryDisease = scan?.diseases?.[0]
  const crop = scan?.crop_identified || scan?.plant_name || 'Plant'
  const severity = scan?.overall_severity || scan?.severity || 'pending'

  if (!aiSummary) {
    if (primaryDisease) {
      const localizedDisease = localizeDomainText(primaryDisease.disease_name, language)
      if (language === 'hi') {
        aiSummary = `${crop} की पत्तियों पर ${localizedDisease} के लक्षण देखे गए हैं। समय पर देखभाल और सही छिड़काव से इसे अन्य पत्तियों तक फैलने से रोका जा सकता है।`
      } else if (language === 'bn') {
        aiSummary = `${crop} গাছের পাতায় ${localizedDisease}-এর লক্ষণ শনাক্ত হয়েছে। সময়মতো যত্ন ও সঠিক স্প্রে করলে এটি সুস্থ পাতায় ছড়ানো রোধ করা যাবে।`
      } else {
        aiSummary = `Signs of ${primaryDisease.disease_name} were detected on ${crop} foliage (${severity} severity). Prompt care helps stop spread to healthy upper leaves.`
      }
    } else if (scan?.is_healthy) {
      if (language === 'hi') {
        aiSummary = `${crop} की पत्तियां स्वस्थ और हरी दिखाई दे रही हैं। किसी गंभीर फंगल रोग या कीट क्षति के लक्षण नहीं मिले हैं।`
      } else if (language === 'bn') {
        aiSummary = `${crop} গাছের পাতা সুস্থ ও সতেজ দেখাচ্ছে। কোনো গুরুতর ছত্রাক বা পোকামাকড়ের আক্রমণের লক্ষণ পাওয়া যায়নি।`
      } else {
        aiSummary = `${crop} foliage looks healthy and vigorous with no visible blight, fungal spots, or severe pest damage.`
      }
    } else {
      if (language === 'hi') {
        aiSummary = 'इस स्कैन का विस्तृत AI विश्लेषण अभी उपलब्ध नहीं है। बेहतर सलाह के लिए पत्ती की नई साफ फोटो स्कैन करें।'
      } else if (language === 'bn') {
        aiSummary = 'এই স্ক্যানের বিস্তারিত AI বিশ্লেষণ এখনো পাওয়া যায়নি। স্পষ্ট পরামর্শের জন্য পাতার নতুন পরিষ্কার ছবি স্ক্যান করুন।'
      } else {
        aiSummary = 'Detailed AI diagnosis summary is pending. Capture a clear daylight leaf photo to run a fresh Gemini Vision analysis.'
      }
    }
  }

  return {
    aiSummary: localizeDomainText(aiSummary, language),
    growerNote: localizeDomainText(growerNote, language),
  }
}

/**
 * Resolve actionable care steps for a scan record (using real persisted recommendations
 * first, and providing safe language-aware next steps when an older record has none).
 */
export function resolveScanActions(scan, language = 'en') {
  if (Array.isArray(scan?.recommendations) && scan.recommendations.length > 0) {
    return scan.recommendations.map((rec) => ({
      ...rec,
      title: localizeDomainText(rec.title, language),
      description: localizeDomainText(rec.description, language),
    }))
  }

  const isHealthy = scan?.is_healthy === true || scan?.overall_severity === 'healthy'
  if (isHealthy) {
    if (language === 'hi') {
      return [
        {
          id: 'fallback-h1',
          category: 'irrigation',
          title: 'सुबह जड़ों में नियमित पानी दें',
          description: 'सुबह के समय मिट्टी के पास पानी दें ताकि रात होने से पहले पत्तियां सूखी रहें।',
        },
        {
          id: 'fallback-h2',
          category: 'monitoring',
          title: '7 दिन बाद फिर से जांच करें',
          description: 'रोग के शुरुआती लक्षण पकड़ने के लिए सप्ताह में एक बार निचली पत्तियों का AI स्कैन करें।',
        },
      ]
    }
    if (language === 'bn') {
      return [
        {
          id: 'fallback-h1',
          category: 'irrigation',
          title: 'সকালে গাছের গোড়ায় জল দিন',
          description: 'সকালে মাটির কাছাকাছি জল দিন যাতে রাতের আগে পাতা শুকনো থাকে।',
        },
        {
          id: 'fallback-h2',
          category: 'monitoring',
          title: '৭ দিন পর আবার পরীক্ষা করুন',
          description: 'রোগের প্রাথমিক লক্ষণ ধরতে সপ্তাহে একবার নিচের পাতার AI স্ক্যান করুন।',
        },
      ]
    }
    return [
      {
        id: 'fallback-h1',
        category: 'irrigation',
        title: 'Keep Morning Root Watering',
        description: 'Water gently at the soil base before 9 AM so leaves dry completely before nightfall.',
      },
      {
        id: 'fallback-h2',
        category: 'monitoring',
        title: 'Re-Scan Leaves in 7 Days',
        description: 'Run a quick weekly leaf check on lower branches to catch any early fungal spots.',
      },
    ]
  }

  if (language === 'hi') {
    return [
      {
        id: 'fallback-d1',
        category: 'treatment',
        title: 'संक्रमित निचली पत्तियां हटाएं',
        description: 'दाग वाली पत्तियों को सावधानी से काटें और खेत से दूर नष्ट करें।',
      },
      {
        id: 'fallback-d2',
        category: 'preventive_care',
        title: 'जैविक नीम या सुरक्षित फफूंदनाशी छिड़कें',
        description: 'सुबह या शाम शांत हवा में 5 मि.ली. नीम का तेल प्रति लीटर पानी में मिलाकर छिड़काव करें।',
      },
      {
        id: 'fallback-d3',
        category: 'irrigation',
        title: 'पत्तियों पर ऊपर से पानी न डालें',
        description: 'केवल जड़ों के पास सुबह पानी दें ताकि नमी से रोग न बढ़े।',
      },
    ]
  }
  if (language === 'bn') {
    return [
      {
        id: 'fallback-d1',
        category: 'treatment',
        title: 'আক্রান্ত নিচের পাতা ছাঁটাই করুন',
        description: 'দাগযুক্ত নিচের পাতা সাবধানে কেটে জমি থেকে দূরে সরিয়ে ফেলুন।',
      },
      {
        id: 'fallback-d2',
        category: 'preventive_care',
        title: 'জৈব নিম তেল বা নিরাপদ ছত্রাকনাশক স্প্রে করুন',
        description: 'শান্ত বাতাসে প্রতি লিটার জলে ৫ মি.লি. নিম তেল মিশিয়ে সকাল বা বিকেলে স্প্রে করুন।',
      },
      {
        id: 'fallback-d3',
        category: 'irrigation',
        title: 'পাতার ওপর জল দেবেন না',
        description: 'শুধুমাত্র সকালে গাছের গোড়ায় জল দিন যাতে আর্দ্রতায় রোগ না ছড়ায়।',
      },
    ]
  }
  return [
    {
      id: 'fallback-d1',
      category: 'treatment',
      title: 'Prune Heavily Spotted Lower Leaves',
      description: 'Remove affected lower foliage carefully and dispose of it away from healthy beds.',
    },
    {
      id: 'fallback-d2',
      category: 'preventive_care',
      title: 'Apply Organic Neem or Targeted Fungicide',
      description: 'Mix 5 ml neem oil per liter of water and spray calmly in early morning or before sunset.',
    },
    {
      id: 'fallback-d3',
      category: 'irrigation',
      title: 'Water Only at the Soil Base',
      description: 'Avoid overhead watering so foliage stays dry overnight and fungal spores cannot spread.',
    },
  ]
}

export function getShortNextStep(scan, language = 'en') {
  const actions = resolveScanActions(scan, language)
  if (!actions.length) return ''
  return actions[0].title || actions[0].description || ''
}

/**
 * Open a dedicated, cleanly formatted printable Detailed Individual Scan PDF Report
 * in the user's selected language (English / हिन्दी / বাংলা).
 */
export function downloadIndividualScanPdf({
  scan,
  language = 'en',
  accountDisplay = 'Farmer Account',
  weatherSummary = '',
  previewImageUrl = '',
}) {
  if (!scan) return

  const dict = TRANSLATIONS[language] || TRANSLATIONS.en
  const t = (key, fallback) => dict[key] || TRANSLATIONS.en[key] || fallback

  const primaryDisease = scan.diseases?.[0]
  const severity = scan.overall_severity || scan.severity || 'pending'
  const conditionTitle = primaryDisease
    ? localizeDomainText(primaryDisease.disease_name, language)
    : scan.is_healthy
      ? t('status.healthy', 'Healthy')
      : t('status.pending', 'Pending')

  const severityLabel =
    severity === 'high'
      ? t('status.high', 'Urgent')
      : severity === 'moderate'
        ? t('status.moderate', 'Watch')
        : severity === 'healthy'
          ? t('status.healthy', 'Healthy')
          : t('status.low', 'Low Risk')

  const badgeBg =
    severity === 'high'
      ? '#FEE2E2'
      : severity === 'moderate'
        ? '#FEF3C7'
        : '#DCFCE7'
  const badgeColor =
    severity === 'high'
      ? '#B91C1C'
      : severity === 'moderate'
        ? '#92400E'
        : '#166534'

  const confidencePct =
    scan.ai_confidence != null
      ? `${Math.round(Number(scan.ai_confidence) * 100)}%`
      : primaryDisease?.confidence != null
        ? `${Math.round(Number(primaryDisease.confidence) * 100)}%`
        : '—'

  const { aiSummary, growerNote } = resolveScanNarrative(scan, language)
  const actions = resolveScanActions(scan, language)
  const scannedDate = new Date(scan.scanned_at || scan.detected_at || Date.now()).toLocaleString()
  const cropTitle = scan.plant_name || scan.crop_identified || 'Plant Scan'

  const actionRowsHtml = actions
    .map(
      (step, idx) => `
      <div class="step-card">
        <div class="step-num">${idx + 1}</div>
        <div class="step-body">
          <div class="step-cat">${escapeHtml(t(`cat.${step.category}`, (step.category || 'care').replace(/_/g, ' ')))}</div>
          <div class="step-title">${escapeHtml(step.title)}</div>
          <div class="step-desc">${escapeHtml(step.description)}</div>
        </div>
      </div>`
    )
    .join('')

  const html = `<!doctype html>
<html lang="${escapeHtml(language)}">
<head>
  <meta charset="utf-8" />
  <title>AgriVision AI — ${escapeHtml(cropTitle)} Report</title>
  <style>
    @page { size: A4; margin: 16mm; }
    * { box-sizing: border-box; }
    body {
      font-family: 'Lexend', 'Plus Jakarta Sans', 'Segoe UI', system-ui, sans-serif;
      color: #17231B;
      background: #FFFFFF;
      margin: 0;
      padding: 0;
      line-height: 1.55;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 2px solid #166534;
      padding-bottom: 14px;
      margin-bottom: 20px;
    }
    .brand { font-size: 20px; font-weight: 800; color: #166534; }
    .sub { font-size: 12px; color: #4B5B51; margin-top: 2px; }
    .meta { text-align: right; font-size: 11px; color: #4B5B51; }
    .banner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      background: ${badgeBg};
      border-radius: 16px;
      padding: 16px 20px;
      margin-bottom: 18px;
    }
    .banner-left { display: flex; align-items: center; gap: 14px; }
    .thumb { width: 72px; height: 72px; border-radius: 12px; object-fit: cover; border: 2px solid #fff; }
    .pill {
      display: inline-block;
      background: ${badgeColor};
      color: #fff;
      font-size: 11px;
      font-weight: 700;
      padding: 3px 10px;
      border-radius: 999px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .cond-title { font-size: 20px; font-weight: 800; margin: 6px 0 2px; color: #17231B; }
    .crop-meta { font-size: 12px; color: #36473C; }
    .conf-box {
      text-align: center;
      background: #fff;
      border-radius: 14px;
      padding: 10px 16px;
      min-width: 96px;
    }
    .conf-val { font-size: 20px; font-weight: 800; color: #166534; }
    .conf-lbl { font-size: 10px; font-weight: 700; color: #4B5B51; text-transform: uppercase; }
    .section {
      border: 1px solid #D7E5DA;
      border-radius: 14px;
      padding: 16px 18px;
      margin-bottom: 16px;
      background: #F8FAF7;
    }
    .section-title {
      font-size: 13px;
      font-weight: 800;
      color: #166534;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      margin: 0 0 10px;
    }
    .state-text { font-size: 14px; margin: 0; color: #17231B; }
    .step-card {
      display: flex;
      gap: 12px;
      background: #fff;
      border: 1px solid #E1ECE4;
      border-radius: 12px;
      padding: 12px 14px;
      margin-bottom: 10px;
    }
    .step-card:last-child { margin-bottom: 0; }
    .step-num {
      width: 28px;
      height: 28px;
      border-radius: 999px;
      background: #166534;
      color: #fff;
      font-size: 13px;
      font-weight: 800;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .step-cat { font-size: 10px; font-weight: 700; color: #166534; text-transform: uppercase; }
    .step-title { font-size: 14px; font-weight: 700; color: #17231B; margin-top: 2px; }
    .step-desc { font-size: 13px; color: #36473C; margin-top: 3px; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .footer {
      margin-top: 20px;
      padding-top: 10px;
      border-top: 1px solid #D7E5DA;
      font-size: 11px;
      color: #5C6D62;
      display: flex;
      justify-content: space-between;
    }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">AgriVision AI</div>
      <div class="sub">${escapeHtml(t('report.title', 'Detailed Plant Health Report'))}</div>
    </div>
    <div class="meta">
      <div><strong>${escapeHtml(accountDisplay)}</strong></div>
      <div>${escapeHtml(scannedDate)}</div>
    </div>
  </div>

  <div class="banner">
    <div class="banner-left">
      ${previewImageUrl ? `<img class="thumb" src="${escapeHtml(previewImageUrl)}" alt="" />` : ''}
      <div>
        <span class="pill">${escapeHtml(severityLabel)}</span>
        <div class="cond-title">${escapeHtml(conditionTitle)}</div>
        <div class="crop-meta">${escapeHtml(cropTitle)}</div>
      </div>
    </div>
    <div class="conf-box">
      <div class="conf-val">${escapeHtml(confidencePct)}</div>
      <div class="conf-lbl">${escapeHtml(t('report.confidence', 'AI Match'))}</div>
    </div>
  </div>

  <div class="section">
    <h2 class="section-title">${escapeHtml(t('report.currentState', 'Current Plant State'))}</h2>
    <p class="state-text">${escapeHtml(aiSummary)}</p>
  </div>

  <div class="section">
    <h2 class="section-title">${escapeHtml(t('report.actionPlan', 'Recommended Action Plan — What To Do Next'))}</h2>
    ${actionRowsHtml}
  </div>

  ${
    growerNote || weatherSummary
      ? `<div class="grid-2">
          ${
            growerNote
              ? `<div class="section"><h2 class="section-title">${escapeHtml(t('report.farmerNotes', 'Farmer Notes'))}</h2><p class="state-text">${escapeHtml(growerNote)}</p></div>`
              : ''
          }
          ${
            weatherSummary
              ? `<div class="section"><h2 class="section-title">${escapeHtml(t('report.weatherSnapshot', 'Local Weather Context'))}</h2><p class="state-text">${escapeHtml(weatherSummary)}</p></div>`
              : ''
          }
        </div>`
      : ''
  }

  <div class="footer">
    <span>AgriVision AI — Grow Smarter. Live Greener.</span>
    <span>Generated ${escapeHtml(new Date().toLocaleString())}</span>
  </div>
</body>
</html>`

  const printWin = window.open('', '_blank', 'width=860,height=920')
  if (!printWin) {
    window.print()
    return
  }
  printWin.document.open()
  printWin.document.write(html)
  printWin.document.close()
  printWin.focus()
  window.setTimeout(() => {
    printWin.print()
  }, 250)
}
