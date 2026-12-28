/* Indian Map Studio — 100% Standalone Offline Choropleth Engine */
(function () {
  "use strict";

  const MAP_DATA = window.BENGAL_MAP_DATA;
  if (!MAP_DATA || !Array.isArray(MAP_DATA.districts)) {
    alert("Could not load bengal-map-data.js");
    return;
  }

  const DISTRICTS = MAP_DATA.districts;
  const DIST_BY_ID = Object.fromEntries(DISTRICTS.map((d) => [d.id, d]));
  const STORAGE_KEY = "bengal_map_studio_state_v1";
  const SVG_NS = "http://www.w3.org/2000/svg";
  const FONT_STACK = '"Noto Sans Bengali", "Hind Siliguri", "Nirmala UI", "Vrinda", "Segoe UI", system-ui, Arial, sans-serif';

  // Common English & Bengali name aliases for forgiving CSV / paste matching
  const ALIASES = {
    darjeeling: ["darjeeling", "darjiling", "দার্জিলিং"],
    jalpaiguri: ["jalpaiguri", "জলপাইগুড়ি", "জলপাইগুড়ী"],
    cooch_behar: ["cooch behar", "coochbehar", "koch bihar", "kochbihar", "কোচবিহার", "কুচবিহার"],
    dhubri: ["dhubri", "goalpara", "ধুবড়ি", "ধুবড়ী", "ধুবরি"],
    dinajpur: ["dinajpur", "দিনাজপুর"],
    rangpur: ["rangpur", "রংপুর", "রঙপুর"],
    malda: ["malda", "maldah", "মালদা", "মালদহ"],
    bogra: ["bogra", "bogura", "বগুড়া", "বগুড়া"],
    mymensingh: ["mymensingh", "mymensing", "ময়মনসিংহ", "ময়মনসিংহ"],
    sylhet: ["sylhet", "silhet", "সিলেট"],
    cachar: ["cachar", "silchar", "কাছাড়", "কাছাড়"],
    pakur: ["pakur", "পাকুড়", "পাকুড়"],
    rajshahi: ["rajshahi", "রাজশাহী", "রাজশাহি"],
    pabna: ["pabna", "পাবনা"],
    jamtara: ["jamtara", "জামতাড়া", "জামতাড়া"],
    birbhum: ["birbhum", "বীরভূম"],
    murshidabad: ["murshidabad", "মুর্শিদাবাদ"],
    dacca: ["dacca", "dhaka", "ঢাকা"],
    tipperra: ["tipperra", "tippera", "tipperah", "comilla", "cumilla", "টিপেরা", "কুমিল্লা"],
    tripura: ["tripura", "hill tipperah", "ত্রিপুরা"],
    burdwan: ["burdwan", "bardhaman", "purba bardhaman", "বর্ধমান"],
    nadia: ["nadia", "nadiya", "নদিয়া", "নদিয়া", "নদীয়া"],
    faridpur: ["faridpur", "ফরিদপুর"],
    noakhali: ["noakhali", "নোয়াখালী", "নোয়াখালী", "নোয়াখালি"],
    manbhum: ["manbhum", "purulia", "মানভূম", "পুরুলিয়া"],
    bankura: ["bankura", "বাঁকুড়া", "বাঁকুড়া"],
    hooghly: ["hooghly", "hugli", "hoogly", "হুগলি", "হুগলী"],
    jessore: ["jessore", "jashore", "যশোর"],
    saraikela: ["saraikela", "seraikela", "সরাইকেলা", "সেরাইকেলা"],
    dhalbhum: ["dhalbhum", "singhbhum", "jamshedpur", "ধলভূম", "ধালভূম"],
    midnapore: ["midnapore", "midnapur", "medinipur", "মেদিনীপুর"],
    howrah: ["howrah", "haora", "হাওড়া", "হাওড়া"],
    parganas_24: ["24 parganas", "24 pargana", "24parganas", "twenty four parganas", "২৪ পরগনা", "চব্বিশ পরগনা"],
    khulna: ["khulna", "খুলনা"],
    backergunge: ["backergunge", "bakarganj", "barisal", "barishal", "বাকেরগঞ্জ", "বরিশাল"],
    chittagong: ["chittagong", "chattogram", "চট্টগ্রাম"],
    cht: ["chittagong hill tracts", "cht", "hill tracts", "পার্বত্য চট্টগ্রাম", "রাঙ্গামাটি"],
    rohang: ["rohang", "arakan", "rakhine", "রোহাং", "আরাকান"],
    calcutta: ["calcutta", "kolkata", "কলকাতা", "কলিকাতা"]
  };

  // Curated publication-grade color ramps
  const PALETTES = [
    { id: "bihar_green", name: "Greens (Bihar Style)", nameBn: "সবুজ (বিহার স্টাইল)", stops: ["#fffde7", "#e8f5b8", "#32a852", "#044d21"] },
    { id: "blues",       name: "Ocean Blues",          nameBn: "সমুদ্র নীল",          stops: ["#f0f9ff", "#bae6fd", "#0284c7", "#0c2d57"] },
    { id: "reds",        name: "Crimson Reds",         nameBn: "গাঢ় লাল",            stops: ["#fff5f5", "#fecaca", "#dc2626", "#5f0b17"] },
    { id: "oranges",     name: "Saffron Oranges",      nameBn: "গেরুয়া কমলা",        stops: ["#fffbeb", "#fed7aa", "#ea580c", "#6c1d07"] },
    { id: "purples",     name: "Royal Purples",        nameBn: "বেগুনি",              stops: ["#faf5ff", "#ddd6fe", "#7c3aed", "#2e1065"] },
    { id: "teal",        name: "Bengal Teal",          nameBn: "নীলচে সবুজ",          stops: ["#f0fdfa", "#99f6e4", "#0f766e", "#063231"] },
    { id: "indigo",      name: "Midnight Indigo",      nameBn: "ইন্ডিগো",             stops: ["#eef2ff", "#c7d2fe", "#4f46e5", "#1e1b4b"] },
    { id: "rose",        name: "Rose Berry",           nameBn: "গোলাপি",              stops: ["#fff1f2", "#fecdd3", "#e11d48", "#500724"] },
    { id: "amber",       name: "Gold → Espresso",      nameBn: "সোনালি বাদামি",       stops: ["#fefce8", "#fde68a", "#b45309", "#3b1706"] },
    { id: "viridis",     name: "Viridis",              nameBn: "ভিরিডিস",             stops: ["#440154", "#31688e", "#35b779", "#fde725"] },
    { id: "plasma",      name: "Plasma",               nameBn: "প্লাজমা",             stops: ["#0d0887", "#9c179e", "#ed7953", "#f0f921"] },
    { id: "rdylgn",      name: "Red ↔ Yellow ↔ Green", nameBn: "লাল ↔ হলুদ ↔ সবুজ",  stops: ["#b91c1c", "#facc15", "#15803d"] },
    { id: "rdbu",        name: "Red ↔ White ↔ Blue",   nameBn: "লাল ↔ সাদা ↔ নীল",    stops: ["#b91c1c", "#f8fafc", "#1d4ed8"] },
    { id: "brbg",        name: "Brown ↔ Teal",         nameBn: "বাদামি ↔ টিল",        stops: ["#8c510a", "#f5f5f5", "#01665e"] },
    { id: "magma",       name: "Magma",                nameBn: "ম্যাগমা",             stops: ["#0b0724", "#721f81", "#f1605d", "#fcfdbf"] },
    { id: "slate",       name: "Classic Gray",         nameBn: "ধূসর",                stops: ["#f8fafc", "#cbd5e1", "#475569", "#0f172a"] },
  ];

  // Sample datasets
  const PRESETS = {
    income: {
      titleEn: "Annual Income per Person by District",
      titleBn: "জেলাভিত্তিক বার্ষিক মাথাপিছু আয়",
      sourceEn: "Demo Data (Replace with your own)",
      sourceBn: "নমুনা তথ্য (নিজের তথ্য বসান)",
      kpiLabelEn: "Average",
      kpiLabelBn: "গড়",
      creditPrefixEn: "Created by",
      creditPrefixBn: "রচনাকার",
      paletteId: "bihar_green",
      prefix: "₹",
      suffix: "",
      decimals: 1,
      numFormat: "compact_k",
      values: {
        darjeeling: 74200, jalpaiguri: 48600, cooch_behar: 41200, dhubri: 32500,
        dinajpur: 39400, rangpur: 36800, malda: 38100, bogra: 44500,
        mymensingh: 41900, sylhet: 52300, cachar: 49100, pakur: 28400,
        rajshahi: 46700, pabna: 43200, jamtara: 30600, birbhum: 45900,
        murshidabad: 42400, dacca: 118500, tipperra: 54800, tripura: 68300,
        burdwan: 67500, nadia: 51200, faridpur: 42900, noakhali: 49600,
        manbhum: 40300, bankura: 44700, hooghly: 84200, jessore: 47800,
        saraikela: 56400, dhalbhum: 72100, midnapore: 58900, howrah: 96300,
        calcutta: 138400, parganas_24: 78600, khulna: 53400, backergunge: 46100,
        chittagong: 89200, cht: 34200, rohang: 26800
      }
    },
    literacy: {
      titleEn: "Literacy Rate by District (%)",
      titleBn: "জেলাভিত্তিক সাক্ষরতার হার (%)",
      sourceEn: "Sample Historical / Demo Dataset",
      sourceBn: "নমুনা তথ্য (পরিবর্তনযোগ্য)",
      kpiLabelEn: "Average",
      kpiLabelBn: "গড়",
      creditPrefixEn: "Created by",
      creditPrefixBn: "রচনাকার",
      paletteId: "blues",
      prefix: "",
      suffix: "%",
      decimals: 1,
      numFormat: "raw",
      values: Object.fromEntries(DISTRICTS.map((d) => [d.id, d.defaultValue]))
    },
    density: {
      titleEn: "Population Density (per km²)",
      titleBn: "জনসংখ্যার ঘনত্ব (প্রতি বর্গকিমি)",
      sourceEn: "Sample Demo Dataset",
      sourceBn: "নমুনা তথ্য (পরিবর্তনযোগ্য)",
      kpiLabelEn: "Average",
      kpiLabelBn: "গড়",
      creditPrefixEn: "Created by",
      creditPrefixBn: "রচনাকার",
      paletteId: "oranges",
      prefix: "",
      suffix: "",
      decimals: 0,
      numFormat: "indian",
      values: {
        darjeeling: 586, jalpaiguri: 622, cooch_behar: 832, dhubri: 896,
        dinajpur: 750, rangpur: 1030, malda: 1069, bogra: 1165,
        mymensingh: 1170, sylhet: 995, cachar: 459, pakur: 497,
        rajshahi: 1077, pabna: 1063, jamtara: 437, birbhum: 771,
        murshidabad: 1334, dacca: 2350, tipperra: 1740, tripura: 350,
        burdwan: 1100, nadia: 1316, faridpur: 930, noakhali: 850,
        manbhum: 468, bankura: 523, hooghly: 1753, jessore: 1060,
        saraikela: 401, dhalbhum: 644, midnapore: 980, howrah: 3306,
        calcutta: 4480, parganas_24: 1360, khulna: 528, backergunge: 834,
        chittagong: 1445, cht: 122, rohang: 96
      }
    },
    growth: {
      titleEn: "Annual Change / Growth (%)",
      titleBn: "বার্ষিক পরিবর্তন / প্রবৃদ্ধি (%)",
      sourceEn: "Sample Diverging Dataset",
      sourceBn: "নমুনা তথ্য (পরিবর্তনযোগ্য)",
      kpiLabelEn: "Average",
      kpiLabelBn: "গড়",
      creditPrefixEn: "Created by",
      creditPrefixBn: "রচনাকার",
      paletteId: "rdbu",
      prefix: "",
      suffix: "%",
      decimals: 1,
      numFormat: "raw",
      values: {
        darjeeling: 4.2, jalpaiguri: 1.8, cooch_behar: -1.4, dhubri: -3.2,
        dinajpur: 0.9, rangpur: -0.6, malda: 2.3, bogra: 1.5,
        mymensingh: 0.4, sylhet: 5.1, cachar: 2.8, pakur: -4.1,
        rajshahi: 2.6, pabna: 0.8, jamtara: -2.9, birbhum: 1.1,
        murshidabad: -0.8, dacca: 7.4, tipperra: 3.1, tripura: 4.9,
        burdwan: 3.8, nadia: 1.9, faridpur: -1.2, noakhali: 1.6,
        manbhum: -2.3, bankura: 0.3, hooghly: 4.5, jessore: 1.2,
        saraikela: 2.4, dhalbhum: 3.6, midnapore: 2.7, howrah: 5.3,
        calcutta: 6.8, parganas_24: 4.1, khulna: -0.4, backergunge: -1.9,
        chittagong: 5.7, cht: -2.8, rohang: -5.4
      }
    },
    blank: {
      titleEn: "Greater Bengal — District Data Map",
      titleBn: "বৃহত্তর বাংলা — জেলাভিত্তিক তথ্য মানচিত্র",
      sourceEn: "Your Source Here",
      sourceBn: "তথ্যসূত্র লিখুন",
      kpiLabelEn: "Average",
      kpiLabelBn: "গড়",
      creditPrefixEn: "Created by",
      creditPrefixBn: "রচনাকার",
      paletteId: "bihar_green",
      prefix: "",
      suffix: "",
      decimals: 1,
      numFormat: "standard",
      values: {}
    }
  };

  // UI Translation strings
  const I18N = {
    en: {
      appTitle: "Indian Map Studio",
      appSub: "Offline Choropleth Maker · 39 Enhanced Districts",
      btnOpen: "Open .json",
      btnSave: "Save .json",
      btnSvg: "SVG",
      btnCopy: "Copy PNG",
      btnPng: "Export PNG",
      tabData: "Data",
      tabColors: "Colors",
      tabStyle: "Style",
      tabExport: "Export",
      lblValue: "Value",
      lblOverrideColor: "Custom Color",
      lblCustomLabel: "Custom Label (optional)",
      lblLabelScale: "Label Size ×",
      secPresets: "Sample Presets",
      presetIncome: "Annual Income (₹)",
      presetLiteracy: "Literacy Rate (%)",
      presetDensity: "Density (per km²)",
      presetGrowth: "Growth / Change (%)",
      presetBlank: "Clear All (Blank Map for Your Data)",
      secBulk: "Paste / Upload CSV",
      btnTemplate: "CSV Template",
      btnApplyPaste: "Apply Pasted Data",
      btnUploadCsv: "Upload CSV/TSV",
      secTable: "District Data (39)",
      btnRandom: "Demo Random",
      sortName: "Name",
      sortHigh: "High → Low",
      sortLow: "Low → High",
      colDistrict: "District",
      colValue: "Value",
      secColorMode: "Color Mode",
      lblScaleType: "Scale Type",
      scaleCont: "Continuous Smooth",
      scaleEqual: "Equal Interval (Bins)",
      scaleQuant: "Quantile (Bins)",
      scaleLog: "Logarithmic",
      lblBins: "Classes / Steps",
      btnReverse: "⇄ Reverse Colors",
      btnClearOverrides: "Reset Manual Colors",
      secCustomShade: "Custom Any-Shade Builder",
      lblQuickHue: "Single-Color Shade Generator",
      btnGenShade: "Generate Light → Dark Shade",
      lblUseCustom: "Use custom 2/3-stop gradient",
      lblLow: "Low",
      lblMid: "Mid",
      lblHigh: "High",
      lblIncludeMid: "Include Middle Stop",
      secRange: "Domain & No-Data",
      lblMin: "Min (blank = auto)",
      lblMax: "Max (blank = auto)",
      lblNoData: "No-Data Fill",
      lblCanvasBg: "Background",
      secPalettes: "Curated Color Palettes",
      secTexts: "Titles & Source",
      lblTitle: "Map Title",
      lblSubtitle: "Subtitle (optional)",
      lblSourcePrefix: "Source Label",
      lblSourceText: "Source Text",
      lblTitleSize: "Title Size",
      lblTextColor: "Title/UI Color",
      secFormat: "Number Formatting",
      lblNumFmt: "Format",
      lblDecimals: "Decimals",
      lblPrefix: "Prefix (₹, $, etc.)",
      lblSuffix: "Suffix (%, km², etc.)",
      lblBnDigits: "Use Bengali digits (০১২৩৪৫৬৭৮৯)",
      secBoundaries: "Enhanced Boundaries",
      lblBorderWidth: "District Border Width",
      lblBorderColor: "Border Color",
      lblOuterWidth: "Outer Coastline Boost",
      lblShadow: "Subtle map drop shadow",
      secLabels: "Labels & Legend",
      btnResetPos: "Reset Positions",
      lblShowNames: "Show district names",
      lblShowValues: "Show data values",
      lblShowCalPin: "Show Calcutta city dot & leader line",
      lblAutoContrast: "Auto dark/white text contrast",
      lblShowLegend: "Show color legend bar",
      lblLabelSize: "Global Label Size",
      lblLabelColor: "Fixed Label Color",
      secSummary: "Summary KPI & Credit",
      lblKpiMode: "KPI Box",
      kpiAvg: "Average (Mean)",
      kpiMedian: "Median",
      kpiSum: "Total (Sum)",
      kpiMax: "Maximum",
      kpiMin: "Minimum",
      kpiCustom: "Custom",
      kpiHide: "Hidden",
      lblKpiLabel: "KPI Label",
      lblKpiCustomVal: "Custom KPI Text",
      lblCreditPrefix: "Credit Label",
      lblCreditHandle: "Credit / Handle",
      secCanvasSize: "Canvas Aspect Ratio",
      secExportOpts: "Download Options",
      lblPngScale: "PNG Resolution",
      lblTransparent: "Transparent PNG background",
      btnDownloadPng: "Download HD PNG Image",
      btnDownloadSvg: "Download Pure Vector SVG",
      btnCopyClipboard: "Copy PNG to Clipboard",
      btnExportBlank: "Download Blank Enhanced Boundary SVG",
      secProject: "Save & Restore",
      projectHint: "Everything works 100% offline in your browser and auto-saves locally. Save a .json project file to back up or share your map.",
      btnResetAll: "Reset Studio",
      stageHint: "Click any district to edit · Drag any label to move · Scroll to zoom"
    },
    bn: {
      appTitle: "ইন্ডিয়ান ম্যাপ স্টুডিও",
      appSub: "অফলাইন ডেটা ম্যাপ মেকার · ৩৯টি স্পষ্ট জেলা",
      btnOpen: "খুলুন .json",
      btnSave: "সংরক্ষণ .json",
      btnSvg: "SVG",
      btnCopy: "কপি PNG",
      btnPng: "PNG ডাউনলোড",
      tabData: "তথ্য",
      tabColors: "রং",
      tabStyle: "ডিজাইন",
      tabExport: "এক্সপোর্ট",
      lblValue: "মান",
      lblOverrideColor: "নিজের রং",
      lblCustomLabel: "কাস্টম নাম (ঐচ্ছিক)",
      lblLabelScale: "লেখার মাপ ×",
      secPresets: "নমুনা ডেটাসেট",
      presetIncome: "বার্ষিক আয় (₹)",
      presetLiteracy: "সাক্ষরতার হার (%)",
      presetDensity: "জনঘনত্ব (বর্গকিমি)",
      presetGrowth: "পরিবর্তন / প্রবৃদ্ধি (%)",
      presetBlank: "সব মুছে ফাঁকা ম্যাপ নিন",
      secBulk: "পেস্ট / CSV আপলোড",
      btnTemplate: "CSV টেমপ্লেট",
      btnApplyPaste: "পেস্ট করা তথ্য বসান",
      btnUploadCsv: "CSV/TSV আপলোড",
      secTable: "জেলার তথ্য (৩৯)",
      btnRandom: "নমুনা র‍্যান্ডম",
      sortName: "নাম",
      sortHigh: "বেশি → কম",
      sortLow: "কম → বেশি",
      colDistrict: "জেলা",
      colValue: "মান",
      secColorMode: "রঙের ধরন",
      lblScaleType: "স্কেলের ধরন",
      scaleCont: "মসৃণ গ্রেডিয়েন্ট",
      scaleEqual: "সমান ব্যবধান (বিন)",
      scaleQuant: "কোয়ান্টাইল (বিন)",
      scaleLog: "লগারিদমিক",
      lblBins: "ধাপ সংখ্যা",
      btnReverse: "⇄ রং উল্টে দিন",
      btnClearOverrides: "ম্যানুয়াল রং মুছুন",
      secCustomShade: "যেকোনো শেড তৈরি করুন",
      lblQuickHue: "একটি রং থেকে শেড তৈরি",
      btnGenShade: "হালকা → গাঢ় শেড তৈরি",
      lblUseCustom: "কাস্টম ২/৩-রঙের গ্রেডিয়েন্ট",
      lblLow: "কম",
      lblMid: "মাঝারি",
      lblHigh: "বেশি",
      lblIncludeMid: "মাঝের রং রাখুন",
      secRange: "সীমা ও ফাঁকা রং",
      lblMin: "সর্বনিম্ন (ফাঁকা = অটো)",
      lblMax: "সর্বোচ্চ (ফাঁকা = অটো)",
      lblNoData: "তথ্যহীন রং",
      lblCanvasBg: "পটভূমির রং",
      secPalettes: "তৈরি কালার প্যালেট",
      secTexts: "শিরোনাম ও সূত্র",
      lblTitle: "ম্যাপের শিরোনাম",
      lblSubtitle: "উপ-শিরোনাম (ঐচ্ছিক)",
      lblSourcePrefix: "সূত্রের লেবেল",
      lblSourceText: "তথ্যসূত্র",
      lblTitleSize: "শিরোনামের মাপ",
      lblTextColor: "লেখার রং",
      secFormat: "সংখ্যার ফরম্যাট",
      lblNumFmt: "ফরম্যাট",
      lblDecimals: "দশমিক ঘর",
      lblPrefix: "আগে চিহ্ন (₹, $)",
      lblSuffix: "পরে চিহ্ন (%, km²)",
      lblBnDigits: "বাংলা সংখ্যা ব্যবহার করুন (০১২৩৪৫৬৭৮৯)",
      secBoundaries: "উন্নত জেলা সীমানা",
      lblBorderWidth: "সীমানার পুরুত্ব",
      lblBorderColor: "সীমানার রং",
      lblOuterWidth: "বাইরের সীমানা গাড়ত্ব",
      lblShadow: "হালকা ছায়া",
      secLabels: "লেবেল ও লেজেন্ড",
      btnResetPos: "অবস্থান রিসেট",
      lblShowNames: "জেলার নাম দেখান",
      lblShowValues: "তথ্যের মান দেখান",
      lblShowCalPin: "কলকাতা চিহ্ন ও রেখা দেখান",
      lblAutoContrast: "অটো কালো/সাদা লেখা",
      lblShowLegend: "কালার বার লেজেন্ড দেখান",
      lblLabelSize: "সকল লেবেলের মাপ",
      lblLabelColor: "নির্দিষ্ট লেবেলের রং",
      secSummary: "গড় বক্স ও ক্রেডিট",
      lblKpiMode: "KPI বক্স",
      kpiAvg: "গড় (Mean)",
      kpiMedian: "মধ্যক (Median)",
      kpiSum: "মোট (Sum)",
      kpiMax: "সর্বোচ্চ",
      kpiMin: "সর্বনিম্ন",
      kpiCustom: "কাস্টম",
      kpiHide: "লুকান",
      lblKpiLabel: "KPI লেবেল",
      lblKpiCustomVal: "কাস্টম লেখা",
      lblCreditPrefix: "ক্রেডিট লেবেল",
      lblCreditHandle: "নাম / হ্যান্ডেল",
      secCanvasSize: "ছবির অনুপাত",
      secExportOpts: "ডাউনলোড অপশন",
      lblPngScale: "PNG কোয়ালিটি",
      lblTransparent: "স্বচ্ছ PNG পটভূমি",
      btnDownloadPng: "HD PNG ডাউনলোড করুন",
      btnDownloadSvg: "ভেক্টর SVG ডাউনলোড করুন",
      btnCopyClipboard: "ক্লিপবোর্ডে PNG কপি করুন",
      btnExportBlank: "ফাঁকা উন্নত সীমানা SVG নিন",
      secProject: "সংরক্ষণ ও পুনরুদ্ধার",
      projectHint: "সবকিছু ১০০% অফলাইনে কাজ করে এবং ব্রাউজারে অটো-সেভ থাকে। ব্যাকআপ রাখতে .json ফাইল সেভ করুন।",
      btnResetAll: "রিসেট করুন",
      stageHint: "এডিট করতে জেলায় ক্লিক করুন · নাম সরাতে টেনে নিন · জুম করতে স্ক্রল করুন"
    }
  };

  function defaultState() {
    const p = PRESETS.income;
    return {
      lang: "en",
      useBengaliDigits: false,
      title: p.titleEn,
      subtitle: "",
      titleSize: 40,
      sourcePrefix: "Source",
      sourceText: p.sourceEn,
      kpiMode: "avg",
      kpiLabel: p.kpiLabelEn,
      kpiCustomVal: "",
      creditPrefix: p.creditPrefixEn,
      creditText: "@yourhandle",
      paletteId: p.paletteId,
      reversePalette: false,
      useCustomRamp: false,
      customLow: "#fffde7",
      customMid: "#22a652",
      customHigh: "#00451c",
      customUseMid: true,
      scaleType: "continuous",
      binCount: 5,
      domainMin: "",
      domainMax: "",
      noDataColor: "#e2e8f0",
      canvasBg: "#ffffff",
      inkColor: "#0f172a",
      borderColor: "#1e293b",
      borderWidth: 1.05,
      outerBoost: 0.5,
      showShadow: true,
      showNames: true,
      showValues: true,
      showCalcuttaPin: true,
      autoContrast: true,
      labelColor: "#111827",
      labelScale: 1.0,
      showLegend: true,
      numFormat: p.numFormat,
      decimals: p.decimals,
      valPrefix: p.prefix,
      valSuffix: p.suffix,
      canvasAspect: "square",
      pngScale: 2,
      exportTransparent: false,
      values: { ...p.values },
      colorOverrides: {},
      labelOverrides: {},
      labelScales: {},
      labelOffsets: {}
    };
  }

  let state = loadState();
  let selectedId = null;
  let sortMode = "name";
  let searchQuery = "";
  let zoom = 1;
  let panX = 0;
  let panY = 0;
  let dragInfo = null; // dragging label on SVG

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return { ...defaultState(), ...parsed };
      }
    } catch (_) {}
    return defaultState();
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  // ---- Color Math ----
  function hexToRgb(hex) {
    const h = String(hex || "#000000").replace("#", "").trim();
    const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.padEnd(6, "0");
    const n = parseInt(full.slice(0, 6), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function rgbToHex(r, g, b) {
    const cl = (v) => Math.max(0, Math.min(255, Math.round(v)));
    return "#" + [cl(r), cl(g), cl(b)].map((v) => v.toString(16).padStart(2, "0")).join("");
  }

  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0, l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
    }
    return [h, s, l];
  }

  function hslToRgb(h, s, l) {
    if (s === 0) {
      const v = l * 255;
      return [v, v, v];
    }
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    const hue2rgb = (t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    return [hue2rgb(h + 1 / 3) * 255, hue2rgb(h) * 255, hue2rgb(h - 1 / 3) * 255];
  }

  function getActiveStops() {
    let stops;
    if (state.useCustomRamp) {
      stops = state.customUseMid
        ? [state.customLow, state.customMid, state.customHigh]
        : [state.customLow, state.customHigh];
    } else {
      const pal = PALETTES.find((p) => p.id === state.paletteId) || PALETTES[0];
      stops = [...pal.stops];
    }
    if (state.reversePalette) stops.reverse();
    return stops;
  }

  function sampleRamp(t, stops) {
    t = Math.max(0, Math.min(1, t));
    if (stops.length === 1) return stops[0];
    const scaled = t * (stops.length - 1);
    const i = Math.min(stops.length - 2, Math.floor(scaled));
    const f = scaled - i;
    const a = hexToRgb(stops[i]);
    const b = hexToRgb(stops[i + 1]);
    return rgbToHex(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f);
  }

  function relativeLuminance(hex) {
    const [r, g, b] = hexToRgb(hex).map((c) => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function contrastTextColor(bgHex) {
    const lum = relativeLuminance(bgHex);
    return lum > 0.36 ? "#0f172a" : "#ffffff";
  }

  function cssGradient(stops) {
    return `linear-gradient(90deg, ${stops.join(", ")})`;
  }

  // ---- Stats & Formatting ----
  function getNumericEntries() {
    const list = [];
    for (const d of DISTRICTS) {
      const v = state.values[d.id];
      if (v !== undefined && v !== null && v !== "" && Number.isFinite(Number(v))) {
        list.push({ id: d.id, val: Number(v) });
      }
    }
    return list;
  }

  function computeStats() {
    const entries = getNumericEntries();
    if (!entries.length) {
      return { count: 0, min: 0, max: 100, avg: 0, median: 0, sum: 0, sortedVals: [], rankMap: {} };
    }
    const vals = entries.map((e) => e.val).sort((a, b) => a - b);
    const sum = vals.reduce((a, b) => a + b, 0);
    const avg = sum / vals.length;
    const mid = Math.floor(vals.length / 2);
    const median = vals.length % 2 === 0 ? (vals[mid - 1] + vals[mid]) / 2 : vals[mid];
    const autoMin = vals[0];
    const autoMax = vals[vals.length - 1];
    const dMin = state.domainMin !== "" && Number.isFinite(Number(state.domainMin)) ? Number(state.domainMin) : autoMin;
    const dMax = state.domainMax !== "" && Number.isFinite(Number(state.domainMax)) ? Number(state.domainMax) : autoMax;
    const ranked = [...entries].sort((a, b) => b.val - a.val);
    const rankMap = {};
    ranked.forEach((e, idx) => { rankMap[e.id] = idx + 1; });
    return {
      count: entries.length,
      min: dMin,
      max: dMax === dMin ? dMin + 1 : dMax,
      dataMin: autoMin,
      dataMax: autoMax,
      avg,
      median,
      sum,
      sortedVals: vals,
      rankMap
    };
  }

  function toBengaliDigits(str) {
    const map = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
    return String(str).replace(/[0-9]/g, (ch) => map[Number(ch)]);
  }

  function formatNum(num, opts = {}) {
    if (num === undefined || num === null || num === "" || !Number.isFinite(Number(num))) return "";
    const n = Number(num);
    const dec = opts.decimals !== undefined ? opts.decimals : Number(state.decimals);
    const fmt = opts.format || state.numFormat;
    const prefix = opts.prefix !== undefined ? opts.prefix : state.valPrefix;
    const suffix = opts.suffix !== undefined ? opts.suffix : state.valSuffix;
    const abs = Math.abs(n);
    const sign = n < 0 ? "-" : "";
    let body = "";

    const trimZero = (s) => s.replace(/\.0+$/, "").replace(/(\.\d*[1-9])0+$/, "$1");

    if (fmt === "compact_k") {
      if (abs >= 1e3) body = trimZero((abs / 1e3).toFixed(dec)) + "k";
      else body = trimZero(abs.toFixed(dec));
    } else if (fmt === "compact_in") {
      if (abs >= 1e7) body = trimZero((abs / 1e7).toFixed(dec)) + "Cr";
      else if (abs >= 1e5) body = trimZero((abs / 1e5).toFixed(dec)) + "L";
      else if (abs >= 1e3) body = trimZero((abs / 1e3).toFixed(dec)) + "k";
      else body = trimZero(abs.toFixed(dec));
    } else if (fmt === "compact_std") {
      if (abs >= 1e9) body = trimZero((abs / 1e9).toFixed(dec)) + "B";
      else if (abs >= 1e6) body = trimZero((abs / 1e6).toFixed(dec)) + "M";
      else if (abs >= 1e3) body = trimZero((abs / 1e3).toFixed(dec)) + "k";
      else body = trimZero(abs.toFixed(dec));
    } else if (fmt === "indian") {
      body = abs.toLocaleString("en-IN", { maximumFractionDigits: dec });
    } else if (fmt === "standard") {
      body = abs.toLocaleString("en-US", { maximumFractionDigits: dec });
    } else {
      body = trimZero(abs.toFixed(dec));
    }
    let out = `${sign}${prefix}${body}${suffix}`;
    if (state.useBengaliDigits) out = toBengaliDigits(out);
    return out;
  }

  function formatKpiNum(num) {
    if (!Number.isFinite(num)) return "—";
    const fmt = (state.numFormat === "compact_k" || state.numFormat === "compact_in" || state.numFormat === "indian") ? "indian" : state.numFormat;
    return formatNum(Math.round(num * 10) / 10, { format: fmt, decimals: Math.abs(num) >= 100 ? 0 : Number(state.decimals) });
  }

  function getQuantileBreaks(sortedVals, k) {
    if (!sortedVals.length) return [];
    const breaks = [];
    for (let i = 0; i <= k; i++) {
      const p = (i / k) * (sortedVals.length - 1);
      const lo = Math.floor(p);
      const hi = Math.ceil(p);
      const v = sortedVals[lo] + (sortedVals[hi] - sortedVals[lo]) * (p - lo);
      breaks.push(v);
    }
    return breaks;
  }

  function colorForValue(val, stats, stops) {
    if (val === undefined || val === null || val === "" || !Number.isFinite(Number(val))) {
      return state.noDataColor;
    }
    const v = Number(val);
    const { min, max, sortedVals } = stats;
    const span = max - min || 1;
    let t = (v - min) / span;

    if (state.scaleType === "log") {
      const lo = Math.max(1e-6, min > 0 ? min : 1);
      const hi = Math.max(lo + 1, max > 0 ? max : lo + 1);
      const vv = Math.max(lo, v);
      t = (Math.log(vv) - Math.log(lo)) / (Math.log(hi) - Math.log(lo));
    } else if (state.scaleType === "equal") {
      const k = Number(state.binCount);
      const bi = Math.max(0, Math.min(k - 1, Math.floor(Math.max(0, Math.min(0.99999, t)) * k)));
      t = k === 1 ? 0.5 : bi / (k - 1);
    } else if (state.scaleType === "quantile") {
      const k = Number(state.binCount);
      const breaks = getQuantileBreaks(sortedVals, k);
      let bi = 0;
      for (let i = 1; i < k; i++) {
        if (v >= breaks[i]) bi = i;
      }
      t = k === 1 ? 0.5 : bi / (k - 1);
    }
    return sampleRamp(t, stops);
  }

  function getDistrictFill(d, stats, stops) {
    if (state.colorOverrides[d.id]) return state.colorOverrides[d.id];
    return colorForValue(state.values[d.id], stats, stops);
  }

  function getDistrictDisplayName(d) {
    if (state.labelOverrides[d.id]) return [state.labelOverrides[d.id]];
    if (state.lang === "bn") return [d.nameBn];
    if (state.lang === "both") return [d.nameEn, d.nameBn];
    return [d.nameEn];
  }

  // ---- SVG Builder ----
  function svgEl(tag, attrs = {}, parent = null) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, String(v));
    }
    if (parent) parent.appendChild(el);
    return el;
  }

  function getLayoutConfig() {
    const aspect = state.canvasAspect;
    if (aspect === "portrait") {
      return { w: 1080, h: 1350, titleY: 82, subY: 122, legY: 158, legW: 540, legH: 30, srcY: 238, mapBox: { x: 40, y: 268, w: 1000, h: 960 }, kpiX: 1018, kpiY: 1218, credY: 1308, showChrome: true };
    }
    if (aspect === "landscape") {
      return { w: 1440, h: 810, titleY: 70, subY: 108, legY: 230, legW: 360, legH: 26, srcY: 312, mapBox: { x: 520, y: 36, w: 880, h: 740 }, kpiX: 90, kpiY: 540, credY: 740, showChrome: true, landscape: true };
    }
    if (aspect === "maponly") {
      return { w: 1024, h: 981, mapBox: { x: 0, y: 0, w: 1024, h: 981 }, showChrome: false };
    }
    // Default Square 1:1 (exact Bihar infographic layout with generous breathing room!)
    return { w: 1080, h: 1080, titleY: 62, subY: 98, legY: 112, legW: 520, legH: 28, srcY: 188, mapBox: { x: 14, y: 212, w: 980, h: 830 }, kpiX: 1040, kpiY: 856, credY: 1036, showChrome: true };
  }

  function renderSvg(targetSvg, options = {}) {
    const svg = targetSvg;
    const isBlankOutline = Boolean(options.blankOutline);
    const transparentBg = Boolean(options.transparentBg);
    const lay = isBlankOutline
      ? { w: 1024, h: 981, mapBox: { x: 0, y: 0, w: 1024, h: 981 }, showChrome: false }
      : getLayoutConfig();

    svg.setAttribute("xmlns", SVG_NS);
    svg.setAttribute("viewBox", `0 0 ${lay.w} ${lay.h}`);
    svg.setAttribute("width", String(lay.w));
    svg.setAttribute("height", String(lay.h));
    svg.innerHTML = "";

    const stats = computeStats();
    const stops = getActiveStops();
    const ink = state.inkColor;
    const mutedInk = relativeLuminance(state.canvasBg) < 0.25 ? "#cbd5e1" : "#475569";

    const defs = svgEl("defs", {}, svg);

    // Background
    if (!transparentBg) {
      svgEl("rect", {
        x: 0, y: 0, width: lay.w, height: lay.h,
        fill: isBlankOutline ? "#ffffff" : state.canvasBg
      }, svg);
    }

    // Drop shadow filter
    if (state.showShadow && !isBlankOutline) {
      const flt = svgEl("filter", { id: "mapDropShadow", x: "-5%", y: "-5%", width: "110%", height: "112%" }, defs);
      svgEl("feDropShadow", { dx: 0, dy: 3, stdDeviation: 4, "flood-color": "#0f172a", "flood-opacity": "0.14" }, flt);
    }

    // Gradient def for legend bar
    const grad = svgEl("linearGradient", { id: "legendGrad", x1: "0%", y1: "0%", x2: "100%", y2: "0%" }, defs);
    stops.forEach((col, i) => {
      const pct = stops.length === 1 ? 0 : (i / (stops.length - 1)) * 100;
      svgEl("stop", { offset: `${pct}%`, "stop-color": col }, grad);
    });

    // Compute map transform to fit cleanly inside mapBox
    const mw = 1024, mh = 981;
    const s = Math.min(lay.mapBox.w / mw, lay.mapBox.h / mh);
    const tx = lay.mapBox.x + (lay.mapBox.w - mw * s) / 2;
    const ty = lay.mapBox.y + (lay.mapBox.h - mh * s) / 2;

    const mapGroup = svgEl("g", {
      transform: `translate(${tx.toFixed(2)}, ${ty.toFixed(2)}) scale(${s.toFixed(4)})`
    }, svg);

    // Outer coastline silhouette stroke boost (renders behind districts for crisp outer border)
    const coastWidth = Math.max(0, Number(state.borderWidth) + Number(state.outerBoost) * 2);
    if (!isBlankOutline && Number(state.outerBoost) > 0 && Number(state.borderWidth) > 0) {
      const outerG = svgEl("g", {
        filter: state.showShadow ? "url(#mapDropShadow)" : "none"
      }, mapGroup);
      for (const d of DISTRICTS) {
        if (d.isCity) continue;
        svgEl("path", {
          d: d.d,
          fill: "none",
          stroke: state.borderColor,
          "stroke-width": coastWidth.toFixed(2),
          "stroke-linejoin": "round",
          "stroke-linecap": "round"
        }, outerG);
      }
    }

    // District polygons
    const shapesG = svgEl("g", {
      filter: (!isBlankOutline && state.showShadow && Number(state.outerBoost) <= 0) ? "url(#mapDropShadow)" : "none"
    }, mapGroup);

    // Draw mainland districts first, then Calcutta enclave on top!
    const ordered = [...DISTRICTS].sort((a, b) => (a.isCity ? 1 : 0) - (b.isCity ? 1 : 0));

    for (const d of ordered) {
      const fill = isBlankOutline ? "#ffffff" : getDistrictFill(d, stats, stops);
      const isSelected = !options.forExport && d.id === selectedId;
      const strokeCol = isBlankOutline ? "#111827" : (isSelected ? "#0f766e" : state.borderColor);
      const sw = isBlankOutline ? 1.25 : (isSelected ? Math.max(2.2, Number(state.borderWidth) + 1.2) : Number(state.borderWidth));

      const path = svgEl("path", {
        d: d.d,
        fill,
        stroke: sw > 0 ? strokeCol : "none",
        "stroke-width": sw.toFixed(2),
        "stroke-linejoin": "round",
        "stroke-linecap": "round",
        "fill-rule": "evenodd",
        class: options.forExport ? "" : "district-shape",
        "data-id": d.id
      }, shapesG);

      if (!options.forExport && !isBlankOutline) {
        path.addEventListener("mouseenter", (e) => showTooltip(e, d, stats));
        path.addEventListener("mousemove", (e) => moveTooltip(e));
        path.addEventListener("mouseleave", hideTooltip);
        path.addEventListener("click", () => selectDistrict(d.id));
      }
    }

    // District labels & values
    if (!isBlankOutline && (state.showNames || state.showValues)) {
      const labelsG = svgEl("g", {}, mapGroup);

      for (const d of ordered) {
        if (d.isCity && !state.showCalcuttaPin) continue;

        const fill = getDistrictFill(d, stats, stops);
        const textCol = state.autoContrast ? contrastTextColor(fill) : state.labelColor;
        const userScale = Number(state.labelScales[d.id] || 1);
        const off = state.labelOffsets[d.id] || [0, 0];

        // Compute smart font size from inscribed radius
        const baseR = d.radius || 28;
        let nameFs = Math.max(8.2, Math.min(15.2, baseR * 0.31)) * Number(state.labelScale) * userScale;
        let valFs = Math.max(7.8, Math.min(14.5, baseR * 0.29)) * Number(state.labelScale) * userScale;

        // Fine-tuned defaults for compact & elongated districts (all user-draggable!)
        const BASE_TWEAKS = {
          howrah:      { dx: -1,  dy:  0, nfs: 7.0, vfs: 6.6 },
          saraikela:   { dx:  0,  dy:  1, nfs: 7.4, vfs: 7.0 },
          jamtara:     { dx:  2,  dy:  0, nfs: 8.6, vfs: 8.0 },
          pakur:       { dx:  0,  dy:  1, nfs: 9.2, vfs: 8.6 },
          bogra:       { dx:  0,  dy:  0, nfs: 9.6, vfs: 9.0 },
          hooghly:     { dx: -3,  dy: -3, nfs: 8.6, vfs: 8.0 },
          noakhali:    { dx:  2,  dy: -1, nfs: 9.8, vfs: 9.2 },
          chittagong:  { dx: -6,  dy:  12, nfs: 8.8, vfs: 8.4 },
          cht:         { dx:  0,  dy:  10, nfs: 10.4, vfs: 9.8 },
          parganas_24: { dx:  0,  dy: 12, nfs: 12.2, vfs: 11.4 },
          calcutta:    { dx:  0,  dy:  0, nfs: 8.8, vfs: 8.4 }
        };
        const tw = BASE_TWEAKS[d.id];
        if (tw) {
          nameFs = tw.nfs * state.labelScale * userScale;
          valFs = tw.vfs * state.labelScale * userScale;
        }

        let lx = d.cx + (tw ? tw.dx : 0) + off[0];
        let ly = d.cy + (tw ? tw.dy : 0) + off[1];

        // Crisp city dot + leader line for Calcutta enclave
        if (d.id === "calcutta") {
          const defOff = [28, -22];
          lx = d.cx + defOff[0] + off[0];
          ly = d.cy + defOff[1] + off[1];
          const dotColor = "#0f172a";
          svgEl("line", {
            x1: d.cx, y1: d.cy, x2: lx - 8, y2: ly + 5,
            stroke: "#0f172a", "stroke-width": 1.15, "stroke-dasharray": "2,1.5", opacity: 0.85
          }, labelsG);
          svgEl("circle", {
            cx: d.cx, cy: d.cy, r: 3.3,
            fill: fill, stroke: dotColor, "stroke-width": 1.6
          }, labelsG);
        }

        const lg = svgEl("g", {
          class: options.forExport ? "" : "district-label-group",
          "data-id": d.id
        }, labelsG);

        // Adjust vertical rotation slightly for Chittagong Hill Tracts
        if (d.rot) {
          const rotAng = d.id === "cht" ? 72 : d.rot;
          lg.setAttribute("transform", `rotate(${rotAng} ${lx.toFixed(1)} ${ly.toFixed(1)})`);
        }

        const lines = [];
        if (state.showNames) {
          const nmLines = getDistrictDisplayName(d);
          for (const nl of nmLines) {
            // Split very long name nicely inside narrow districts
            if (nl.length > 16 && d.id !== "cht") {
              const parts = nl.split(" ");
              if (parts.length >= 2) {
                lines.push({ text: parts.slice(0, Math.ceil(parts.length / 2)).join(" "), fs: nameFs, fw: 700 });
                lines.push({ text: parts.slice(Math.ceil(parts.length / 2)).join(" "), fs: nameFs, fw: 700 });
                continue;
              }
            }
            lines.push({ text: nl, fs: nameFs, fw: 700 });
          }
        }
        const vRaw = state.values[d.id];
        if (state.showValues && vRaw !== undefined && vRaw !== null && vRaw !== "" && Number.isFinite(Number(vRaw))) {
          lines.push({ text: formatNum(vRaw), fs: valFs, fw: 600, isVal: true });
        }

        if (!lines.length) continue;

        // Calculate vertical stack centered at ly
        const lineGap = 1.16;
        const totalH = lines.reduce((acc, ln) => acc + ln.fs * lineGap, 0);
        let curY = ly - totalH / 2 + lines[0].fs * 0.56;

        // For Calcutta leader callout, give subtle readable pill halo so it stays razor-sharp over 24 Parganas
        const haloFill = d.id === "calcutta"
          ? (contrastTextColor(getDistrictFill(DIST_BY_ID.parganas_24, stats, stops)) === "#ffffff" ? "rgba(15,23,42,0.72)" : "rgba(255,255,255,0.86)")
          : null;
        const effectiveTextCol = d.id === "calcutta"
          ? (contrastTextColor(getDistrictFill(DIST_BY_ID.parganas_24, stats, stops)) === "#ffffff" ? "#ffffff" : "#0f172a")
          : textCol;

        for (let i = 0; i < lines.length; i++) {
          const ln = lines[i];
          const tEl = svgEl("text", {
            x: lx.toFixed(1),
            y: curY.toFixed(1),
            "font-family": FONT_STACK,
            "font-size": ln.fs.toFixed(1),
            "font-weight": ln.fw,
            "text-anchor": "middle",
            "dominant-baseline": "central",
            fill: effectiveTextCol,
            "paint-order": "stroke fill",
            stroke: haloFill || "none",
            "stroke-width": haloFill ? "3.2" : "0",
            "stroke-linejoin": "round"
          }, lg);
          tEl.textContent = ln.text;
          if (i + 1 < lines.length) {
            curY += ((ln.fs + lines[i + 1].fs) * 0.5) * lineGap;
          }
        }

        if (!options.forExport) {
          lg.addEventListener("pointerdown", (e) => startLabelDrag(e, d, s));
          lg.addEventListener("click", (e) => {
            if (dragInfo && dragInfo.moved) return;
            e.stopPropagation();
            selectDistrict(d.id);
          });
        }
      }
    }

    // Infographic Chrome (Title, Legend Bar, Source, KPI Average, Credit)
    if (lay.showChrome && !isBlankOutline) {
      // Title & Subtitle
      const titleX = lay.landscape ? 58 : lay.w / 2;
      const titleAnchor = lay.landscape ? "start" : "middle";
      if (state.title) {
        const tEl = svgEl("text", {
          x: titleX,
          y: lay.titleY,
          "font-family": FONT_STACK,
          "font-size": lay.landscape ? Math.min(40, state.titleSize) : state.titleSize,
          "font-weight": 800,
          "text-anchor": titleAnchor,
          fill: ink,
          "letter-spacing": "-0.015em"
        }, svg);
        tEl.textContent = lay.landscape ? "" : state.title;
        if (lay.landscape) wrapSvgText(tEl, state.title, titleX, lay.titleY, 440, 44);
      }

      if (state.subtitle) {
        const sEl = svgEl("text", {
          x: titleX,
          y: lay.landscape ? lay.titleY + 86 : lay.subY,
          "font-family": FONT_STACK,
          "font-size": 19,
          "font-weight": 500,
          "text-anchor": titleAnchor,
          fill: mutedInk
        }, svg);
        sEl.textContent = state.subtitle;
      }

      // Smooth Pill Gradient Legend Bar (or Discrete Swatches)
      if (state.showLegend) {
        const lx = lay.landscape ? 58 : (lay.w - lay.legW) / 2;
        const ly = lay.legY + (state.subtitle && !lay.landscape ? 10 : 0);
        const lw = lay.legW;
        const lh = lay.legH;

        if (state.scaleType === "continuous" || state.scaleType === "log") {
          svgEl("rect", {
            x: lx, y: ly, width: lw, height: lh, rx: lh / 2, ry: lh / 2,
            fill: "url(#legendGrad)",
            stroke: relativeLuminance(state.canvasBg) < 0.25 ? "rgba(255,255,255,0.2)" : "rgba(15,23,42,0.14)",
            "stroke-width": 1
          }, svg);

          // 4 neat evenly spaced tick labels below legend pill (matching Bihar infographic!)
          const tickCount = 4;
          for (let i = 0; i < tickCount; i++) {
            const frac = i / (tickCount - 1);
            let tv;
            if (state.scaleType === "log") {
              const lo = Math.max(1e-6, stats.min > 0 ? stats.min : 1);
              const hi = Math.max(lo + 1, stats.max > 0 ? stats.max : lo + 1);
              tv = Math.exp(Math.log(lo) + frac * (Math.log(hi) - Math.log(lo)));
            } else {
              tv = stats.min + frac * (stats.max - stats.min);
            }
            const txPos = lx + frac * lw;
            const tLbl = svgEl("text", {
              x: txPos, y: ly + lh + 22,
              "font-family": FONT_STACK,
              "font-size": 16,
              "font-weight": 600,
              "text-anchor": i === 0 ? "start" : (i === tickCount - 1 ? "end" : "middle"),
              fill: ink
            }, svg);
            tLbl.textContent = formatKpiNum(tv);
          }
        } else {
          // Discrete / Binned Swatch Bar
          const k = Number(state.binCount);
          const swW = lw / k;
          const breaks = state.scaleType === "quantile"
            ? getQuantileBreaks(stats.sortedVals, k)
            : Array.from({ length: k + 1 }, (_, i) => stats.min + (i / k) * (stats.max - stats.min));
          for (let i = 0; i < k; i++) {
            const col = sampleRamp(k === 1 ? 0.5 : i / (k - 1), stops);
            svgEl("rect", {
              x: lx + i * swW, y: ly, width: swW, height: lh,
              fill: col,
              stroke: state.canvasBg, "stroke-width": 1.5
            }, svg);
          }
          // Outer pill frame
          svgEl("rect", {
            x: lx, y: ly, width: lw, height: lh, fill: "none",
            stroke: relativeLuminance(state.canvasBg) < 0.25 ? "rgba(255,255,255,0.22)" : "rgba(15,23,42,0.18)",
            "stroke-width": 1
          }, svg);
          // Tick labels at bin boundaries
          const labelEvery = k > 6 ? 2 : 1;
          for (let i = 0; i <= k; i += labelEvery) {
            const txPos = lx + (i / k) * lw;
            const tLbl = svgEl("text", {
              x: txPos, y: ly + lh + 22,
              "font-family": FONT_STACK,
              "font-size": 14,
              "font-weight": 600,
              "text-anchor": i === 0 ? "start" : (i === k ? "end" : "middle"),
              fill: ink
            }, svg);
            tLbl.textContent = formatNum(breaks[i], { decimals: 1 });
          }
        }
      }

      // Source line
      if (state.sourcePrefix || state.sourceText) {
        const sx = lay.landscape ? 58 : lay.w / 2;
        const sa = lay.landscape ? "start" : "middle";
        const sy = lay.srcY + (state.subtitle && !lay.landscape ? 10 : 0);
        if (state.sourcePrefix) {
          const sp = svgEl("text", {
            x: sx, y: sy,
            "font-family": FONT_STACK, "font-size": 16, "font-weight": 700,
            "text-anchor": sa, fill: ink
          }, svg);
          sp.textContent = state.sourcePrefix;
        }
        if (state.sourceText) {
          const st = svgEl("text", {
            x: sx, y: sy + 20,
            "font-family": FONT_STACK, "font-size": 14, "font-weight": 500,
            "text-anchor": sa, fill: mutedInk
          }, svg);
          st.textContent = state.sourceText;
        }
      }

      // KPI Summary Box (Bottom Right — exact Bihar Average style!)
      if (state.kpiMode !== "none") {
        let kpiValStr = "—";
        if (state.kpiMode === "avg") kpiValStr = stats.count ? formatKpiNum(stats.avg) : "—";
        else if (state.kpiMode === "median") kpiValStr = stats.count ? formatKpiNum(stats.median) : "—";
        else if (state.kpiMode === "sum") kpiValStr = stats.count ? formatKpiNum(stats.sum) : "—";
        else if (state.kpiMode === "max") kpiValStr = stats.count ? formatKpiNum(stats.dataMax) : "—";
        else if (state.kpiMode === "min") kpiValStr = stats.count ? formatKpiNum(stats.dataMin) : "—";
        else if (state.kpiMode === "custom") kpiValStr = state.kpiCustomVal || "—";

        const kx = lay.kpiX;
        const ky = lay.kpiY;
        const ka = lay.landscape ? "start" : "end";

        const kl = svgEl("text", {
          x: kx, y: ky,
          "font-family": FONT_STACK, "font-size": 19, "font-weight": 600,
          "text-anchor": ka, fill: mutedInk
        }, svg);
        kl.textContent = state.kpiLabel || "";

        const kv = svgEl("text", {
          x: kx, y: ky + 48,
          "font-family": FONT_STACK, "font-size": 46, "font-weight": 800,
          "text-anchor": ka, fill: ink, "letter-spacing": "-0.02em"
        }, svg);
        kv.textContent = kpiValStr;
      }

      // Credit / Watermark
      if (state.creditPrefix || state.creditText) {
        const cx = lay.landscape ? 58 : lay.w - 42;
        const ca = lay.landscape ? "start" : "end";
        const cy = lay.credY;
        if (state.creditPrefix) {
          const cp = svgEl("text", {
            x: cx, y: cy - 22,
            "font-family": FONT_STACK, "font-size": 14, "font-weight": 500,
            "text-anchor": ca, fill: mutedInk
          }, svg);
          cp.textContent = state.creditPrefix;
        }
        if (state.creditText) {
          const ct = svgEl("text", {
            x: cx, y: cy,
            "font-family": FONT_STACK, "font-size": 21, "font-weight": 800,
            "text-anchor": ca, fill: ink
          }, svg);
          ct.textContent = state.creditText;
        }
      }
    }
  }

  function wrapSvgText(textEl, str, x, startY, maxWidth, lineHeight) {
    const words = String(str).split(/\s+/);
    let line = [];
    let lineNum = 0;
    let tspan = svgEl("tspan", { x, y: startY }, textEl);
    for (const w of words) {
      line.push(w);
      tspan.textContent = line.join(" ");
      if (tspan.getComputedTextLength && line.length > 1 && line.join(" ").length > 22) {
        line.pop();
        tspan.textContent = line.join(" ");
        line = [w];
        lineNum++;
        tspan = svgEl("tspan", { x, y: startY + lineNum * lineHeight }, textEl);
        tspan.textContent = w;
      }
    }
  }

  // ---- Render Everything ----
  function renderAll() {
    renderSvg(document.getElementById("mapSvg"));
    renderDataTable();
    renderSelectedCard();
    saveState();
  }

  // ---- Tooltip ----
  const tooltipEl = document.getElementById("tooltip");
  function showTooltip(e, d, stats) {
    const val = state.values[d.id];
    const hasVal = val !== undefined && val !== null && val !== "" && Number.isFinite(Number(val));
    const rank = hasVal ? stats.rankMap[d.id] : null;
    const diff = hasVal && stats.count ? Number(val) - stats.avg : null;
    const diffStr = diff !== null ? `${diff >= 0 ? "+" : ""}${formatNum(diff)}` : "";

    tooltipEl.innerHTML = `
      <div class="tooltip-title">${escapeHtml(d.nameEn)}</div>
      <div class="tooltip-sub">${escapeHtml(d.nameBn)}</div>
      <div class="tooltip-val">${hasVal ? escapeHtml(formatNum(val)) : (state.lang === "bn" ? "তথ্য নেই" : "No data")}</div>
      ${hasVal ? `<div class="tooltip-meta">${state.lang === "bn" ? "র‍্যাংক" : "Rank"} #${rank}/${stats.count} · ${state.lang === "bn" ? "গড় থেকে" : "vs avg"} ${escapeHtml(diffStr)}</div>` : ""}
    `;
    tooltipEl.style.display = "block";
    moveTooltip(e);
  }
  function moveTooltip(e) {
    const pad = 14;
    let x = e.clientX + pad;
    let y = e.clientY + pad;
    if (x + 190 > window.innerWidth) x = e.clientX - 185;
    if (y + 95 > window.innerHeight) y = e.clientY - 90;
    tooltipEl.style.left = `${x}px`;
    tooltipEl.style.top = `${y}px`;
  }
  function hideTooltip() {
    tooltipEl.style.display = "none";
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  // ---- Label Dragging ----
  function startLabelDrag(e, d, svgScale) {
    if (e.button !== 0) return;
    e.stopPropagation();
    const off = state.labelOffsets[d.id] || [0, 0];
    dragInfo = {
      id: d.id,
      startX: e.clientX,
      startY: e.clientY,
      origOffX: off[0],
      origOffY: off[1],
      scale: svgScale,
      moved: false
    };
    window.addEventListener("pointermove", onLabelDragMove);
    window.addEventListener("pointerup", onLabelDragEnd);
  }
  function onLabelDragMove(e) {
    if (!dragInfo) return;
    const svg = document.getElementById("mapSvg");
    const rect = svg.getBoundingClientRect();
    const lay = getLayoutConfig();
    const displayFactor = (rect.width / lay.w) * dragInfo.scale;
    const dx = (e.clientX - dragInfo.startX) / (displayFactor || 1);
    const dy = (e.clientY - dragInfo.startY) / (displayFactor || 1);
    if (Math.hypot(e.clientX - dragInfo.startX, e.clientY - dragInfo.startY) > 3) {
      dragInfo.moved = true;
    }
    if (dragInfo.moved) {
      state.labelOffsets[dragInfo.id] = [
        Math.round((dragInfo.origOffX + dx) * 10) / 10,
        Math.round((dragInfo.origOffY + dy) * 10) / 10
      ];
      renderSvg(svg);
    }
  }
  function onLabelDragEnd() {
    window.removeEventListener("pointermove", onLabelDragMove);
    window.removeEventListener("pointerup", onLabelDragEnd);
    if (dragInfo && dragInfo.moved) {
      saveState();
      setTimeout(() => { dragInfo = null; }, 0);
    } else {
      dragInfo = null;
    }
  }

  // ---- District Selection ----
  function selectDistrict(id) {
    selectedId = id;
    activateTab("data");
    renderSelectedCard();
    renderSvg(document.getElementById("mapSvg"));
    const row = document.querySelector(`tr[data-row-id="${id}"]`);
    if (row) row.scrollIntoView({ block: "nearest", behavior: "smooth" });
    renderDataTable();
  }

  function renderSelectedCard() {
    const card = document.getElementById("selectedDistrictCard");
    if (!selectedId || !DIST_BY_ID[selectedId]) {
      card.style.display = "none";
      return;
    }
    const d = DIST_BY_ID[selectedId];
    card.style.display = "block";
    document.getElementById("selDistTitle").textContent = `${d.nameEn} · ${d.nameBn}`;
    const v = state.values[d.id];
    document.getElementById("selDistValue").value = (v !== undefined && v !== null) ? v : "";
    const ov = state.colorOverrides[d.id];
    document.getElementById("selDistColor").value = ov || getDistrictFill(d, computeStats(), getActiveStops());
    document.getElementById("selDistLabel").value = state.labelOverrides[d.id] || "";
    document.getElementById("selDistScale").value = state.labelScales[d.id] || 1;
  }

  // ---- Data Table ----
  function renderDataTable() {
    const tbody = document.getElementById("dataTableBody");
    const q = searchQuery.trim().toLowerCase();
    let list = DISTRICTS.filter((d) => {
      if (!q) return true;
      return d.nameEn.toLowerCase().includes(q) || d.nameBn.includes(q) || d.id.includes(q);
    });
    if (sortMode === "name") {
      list.sort((a, b) => a.nameEn.localeCompare(b.nameEn));
    } else if (sortMode === "desc") {
      list.sort((a, b) => (Number(state.values[b.id] ?? -Infinity)) - (Number(state.values[a.id] ?? -Infinity)));
    } else if (sortMode === "asc") {
      list.sort((a, b) => (Number(state.values[a.id] ?? Infinity)) - (Number(state.values[b.id] ?? Infinity)));
    }

    const stats = computeStats();
    const stops = getActiveStops();
    tbody.innerHTML = "";
    for (const d of list) {
      const tr = document.createElement("tr");
      tr.dataset.rowId = d.id;
      if (d.id === selectedId) tr.classList.add("selected");

      const tdName = document.createElement("td");
      tdName.className = "dist-name-cell";
      tdName.innerHTML = `<div class="dist-en">${escapeHtml(d.nameEn)}</div><div class="dist-bn">${escapeHtml(d.nameBn)}</div>`;
      tdName.addEventListener("click", () => selectDistrict(d.id));

      const tdVal = document.createElement("td");
      tdVal.style.textAlign = "right";
      const inp = document.createElement("input");
      inp.type = "number";
      inp.step = "any";
      inp.className = "val-input";
      inp.placeholder = "—";
      inp.value = (state.values[d.id] !== undefined && state.values[d.id] !== null) ? state.values[d.id] : "";
      inp.addEventListener("input", () => {
        if (inp.value === "") delete state.values[d.id];
        else state.values[d.id] = Number(inp.value);
        renderSvg(document.getElementById("mapSvg"));
        if (selectedId === d.id) document.getElementById("selDistValue").value = inp.value;
        saveState();
      });
      tdVal.appendChild(inp);

      const tdCol = document.createElement("td");
      tdCol.style.textAlign = "center";
      const cInp = document.createElement("input");
      cInp.type = "color";
      cInp.className = "cell-color-dot";
      cInp.value = state.colorOverrides[d.id] || getDistrictFill(d, stats, stops);
      cInp.addEventListener("input", () => {
        state.colorOverrides[d.id] = cInp.value;
        renderSvg(document.getElementById("mapSvg"));
        if (selectedId === d.id) document.getElementById("selDistColor").value = cInp.value;
        saveState();
      });
      tdCol.appendChild(cInp);

      tr.append(tdName, tdVal, tdCol);
      tbody.appendChild(tr);
    }
  }

  // ---- Palette Grid ----
  function renderPaletteGrid() {
    const grid = document.getElementById("paletteGrid");
    grid.innerHTML = "";
    for (const p of PALETTES) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "palette-card" + (!state.useCustomRamp && state.paletteId === p.id ? " active" : "");
      const stops = state.reversePalette ? [...p.stops].reverse() : p.stops;
      card.innerHTML = `
        <div class="palette-swatch" style="background:${cssGradient(stops)};"></div>
        <div class="palette-name">${state.lang === "bn" ? p.nameBn : p.name}</div>
      `;
      card.addEventListener("click", () => {
        state.paletteId = p.id;
        state.useCustomRamp = false;
        syncControlsFromState();
        renderPaletteGrid();
        renderAll();
      });
      grid.appendChild(card);
    }
  }

  // ---- CSV / Paste Parsing ----
  function normalizeKey(raw) {
    return String(raw || "")
      .trim()
      .toLowerCase()
      .replace(/["""'']/g, "")
      .replace(/\s+/g, " ");
  }

  function matchDistrict(nameStr) {
    const key = normalizeKey(nameStr);
    if (!key) return null;
    for (const d of DISTRICTS) {
      if (d.id === key || d.nameEn.toLowerCase() === key || d.nameBn === key) return d.id;
    }
    for (const [id, list] of Object.entries(ALIASES)) {
      if (list.some((al) => al.toLowerCase() === key)) return id;
    }
    // Partial contains match fallback
    for (const d of DISTRICTS) {
      if (d.nameEn.toLowerCase().includes(key) && key.length >= 4) return d.id;
    }
    return null;
  }

  function parseBengaliDigits(s) {
    const bn = "০১২৩৪৫৬৭৮৯";
    return String(s).replace(/[০-৯]/g, (ch) => String(bn.indexOf(ch)));
  }

  function applyBulkText(text) {
    const lines = String(text || "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    let matched = 0;
    const unmatched = [];
    for (const line of lines) {
      // Split by tab, comma, semicolon, or pipe
      const parts = line.includes("\t") ? line.split("\t") : line.split(/[,;|]/);
      if (parts.length < 2) continue;
      const distName = parts[0].trim();
      const valRaw = parseBengaliDigits(parts[1].trim()).replace(/[₹$,%\s]/g, "");
      if (normalizeKey(distName) === "district" || normalizeKey(distName) === "জেলা") continue;
      const id = matchDistrict(distName);
      if (!id) {
        unmatched.push(distName);
        continue;
      }
      const num = parseFloat(valRaw);
      if (Number.isFinite(num)) {
        state.values[id] = num;
        matched++;
      } else if (parts[1].trim() === "" || parts[1].trim() === "-") {
        delete state.values[id];
      }
    }
    const status = document.getElementById("pasteStatus");
    status.classList.add("show");
    if (matched > 0) {
      status.classList.remove("error");
      const extra = unmatched.length ? ` · Unmatched: ${unmatched.slice(0, 5).join(", ")}${unmatched.length > 5 ? "…" : ""}` : "";
      status.textContent = (state.lang === "bn" ? `${matched}টি জেলার তথ্য বসানো হয়েছে।` : `Matched and updated ${matched} district(s).`) + extra;
      renderAll();
    } else {
      status.classList.add("error");
      status.textContent = state.lang === "bn"
        ? "কোনো জেলা মেলেনি। ফরম্যাট: জেলা, মান (প্রতি লাইনে একটি)।"
        : "No matching districts found. Use: District, Value (one per line).";
    }
  }

  // ---- Language Switch ----
  function applyLanguage(lang) {
    state.lang = lang;
    document.querySelectorAll(".lang-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.lang === lang);
    });
    const dict = I18N[lang === "bn" ? "bn" : "en"];
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.dataset.i18n;
      if (dict[k]) el.textContent = dict[k];
    });
    document.getElementById("searchDist").placeholder = lang === "bn" ? "জেলা খুঁজুন..." : "Search district...";
    renderPaletteGrid();
    renderAll();
  }

  // ---- Tabs ----
  function activateTab(tabId) {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === tabId));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.toggle("active", p.id === `panel-${tabId}`));
  }

  // ---- Toast ----
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2300);
  }

  // ---- Exports (100% Client-Side) ----
  function getExportSvgString(opts = {}) {
    const tempSvg = document.createElementNS(SVG_NS, "svg");
    renderSvg(tempSvg, { forExport: true, blankOutline: opts.blankOutline, transparentBg: opts.transparentBg });
    const ser = new XMLSerializer();
    let str = ser.serializeToString(tempSvg);
    if (!str.startsWith("<?xml")) {
      str = '<?xml version="1.0" encoding="UTF-8"?>\n' + str;
    }
    return { svgString: str, w: Number(tempSvg.getAttribute("width")), h: Number(tempSvg.getAttribute("height")) };
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportSvg(blankOutline = false) {
    const { svgString } = getExportSvgString({ blankOutline });
    const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
    downloadBlob(blob, blankOutline ? "bengal-enhanced-boundaries.svg" : "bengal-map-infographic.svg");
    showToast(state.lang === "bn" ? "SVG ডাউনলোড হয়েছে!" : "SVG downloaded!");
  }

  function svgToPngBlob(callback) {
    const scale = Number(state.pngScale) || 2;
    const { svgString, w, h } = getExportSvgString({ transparentBg: state.exportTransparent });
    const svgBlob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      const ctx = canvas.getContext("2d");
      if (!state.exportTransparent) {
        ctx.fillStyle = state.canvasBg;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob((blob) => callback(blob), "image/png");
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      showToast("PNG export failed — try SVG export");
    };
    img.src = url;
  }

  function exportPng() {
    svgToPngBlob((blob) => {
      if (!blob) return;
      downloadBlob(blob, `bengal-map-${state.canvasAspect}-${state.pngScale}x.png`);
      showToast(state.lang === "bn" ? "HD PNG ডাউনলোড হয়েছে!" : "HD PNG downloaded!");
    });
  }

  function copyPngToClipboard() {
    if (!navigator.clipboard || typeof ClipboardItem === "undefined") {
      showToast("Clipboard image copy not supported here — use Export PNG");
      return;
    }
    svgToPngBlob(async (blob) => {
      if (!blob) return;
      try {
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        showToast(state.lang === "bn" ? "ক্লিপবোর্ডে কপি হয়েছে!" : "PNG copied to clipboard!");
      } catch (_) {
        showToast("Copy blocked by browser — use Export PNG");
      }
    });
  }

  function downloadCsvTemplate() {
    const header = state.lang === "bn" ? "জেলা,মান" : "District,Value";
    const rows = DISTRICTS.map((d) => {
      const name = state.lang === "bn" ? d.nameBn : d.nameEn;
      const v = state.values[d.id] !== undefined ? state.values[d.id] : "";
      return `${name},${v}`;
    });
    const csv = "\uFEFF" + [header, ...rows].join("\r\n");
    downloadBlob(new Blob([csv], { type: "text/csv;charset=utf-8" }), "bengal-districts-template.csv");
    showToast(state.lang === "bn" ? "CSV টেমপ্লেট ডাউনলোড হয়েছে!" : "CSV template downloaded!");
  }

  function saveProjectJson() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    downloadBlob(blob, "bengal-map-project.json");
    showToast(state.lang === "bn" ? "প্রজেক্ট সংরক্ষিত হয়েছে!" : "Project saved as .json!");
  }

  // ---- Zoom / Pan ----
  function updateZoomTransform() {
    const frame = document.getElementById("mapFrame");
    frame.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom})`;
    document.getElementById("zoomLabel").textContent = `${Math.round(zoom * 100)}%`;
  }

  // ---- Sync UI Controls <-> State ----
  function syncControlsFromState() {
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.value = val; };
    const chk = (id, val) => { const el = document.getElementById(id); if (el) el.checked = Boolean(val); };

    set("mapTitle", state.title);
    set("mapSubtitle", state.subtitle);
    set("titleSize", state.titleSize);
    document.getElementById("titleSizeVal").textContent = state.titleSize;
    set("sourcePrefix", state.sourcePrefix);
    set("sourceText", state.sourceText);
    set("kpiMode", state.kpiMode);
    set("kpiLabel", state.kpiLabel);
    set("kpiCustomVal", state.kpiCustomVal);
    document.getElementById("kpiCustomWrap").style.display = state.kpiMode === "custom" ? "block" : "none";
    set("creditPrefix", state.creditPrefix);
    set("creditText", state.creditText);
    set("scaleType", state.scaleType);
    set("binCount", state.binCount);
    chk("useCustomRamp", state.useCustomRamp);
    set("customLow", state.customLow);
    set("customMid", state.customMid);
    set("customHigh", state.customHigh);
    chk("customUseMid", state.customUseMid);
    set("domainMin", state.domainMin);
    set("domainMax", state.domainMax);
    set("noDataColor", state.noDataColor);
    set("canvasBg", state.canvasBg);
    set("inkColor", state.inkColor);
    set("borderColor", state.borderColor);
    set("borderWidth", state.borderWidth);
    document.getElementById("borderWidthVal").textContent = `${Number(state.borderWidth).toFixed(2)}px`;
    set("outerBoost", state.outerBoost);
    document.getElementById("outerBoostVal").textContent = `+${Number(state.outerBoost).toFixed(1)}`;
    chk("showShadow", state.showShadow);
    chk("showNames", state.showNames);
    chk("showValues", state.showValues);
    chk("showCalcuttaPin", state.showCalcuttaPin);
    chk("autoContrast", state.autoContrast);
    chk("showLegend", state.showLegend);
    set("labelColor", state.labelColor);
    set("labelScale", state.labelScale);
    document.getElementById("labelScaleVal").textContent = `${Number(state.labelScale).toFixed(2)}×`;
    set("numFormat", state.numFormat);
    set("decimals", state.decimals);
    set("valPrefix", state.valPrefix);
    set("valSuffix", state.valSuffix);
    chk("useBengaliDigits", state.useBengaliDigits);
    set("canvasAspect", state.canvasAspect);
    set("pngScale", state.pngScale);
    chk("exportTransparent", state.exportTransparent);

    document.querySelectorAll(".lang-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.lang === state.lang);
    });
  }

  function bindControls() {
    // Tabs
    document.querySelectorAll(".tab-btn").forEach((b) => {
      b.addEventListener("click", () => activateTab(b.dataset.tab));
    });

    // Language switch (also updates default UI text & optional Bengali digits!)
    document.querySelectorAll(".lang-btn").forEach((b) => {
      b.addEventListener("click", () => {
        const nextLang = b.dataset.lang;
        const wasBn = state.lang === "bn";
        const isBn = nextLang === "bn";
        if (isBn && !wasBn) {
          state.useBengaliDigits = true;
          if (state.sourcePrefix === "Source") state.sourcePrefix = "উৎস";
          if (state.kpiLabel === "Average") state.kpiLabel = "গড়";
          if (state.creditPrefix === "Created by") state.creditPrefix = "রচনাকার";
          // Auto-translate known preset title/source if unmodified
          for (const p of Object.values(PRESETS)) {
            if (state.title === p.titleEn) state.title = p.titleBn;
            if (state.sourceText === p.sourceEn) state.sourceText = p.sourceBn;
          }
        } else if (!isBn && wasBn && nextLang === "en") {
          state.useBengaliDigits = false;
          if (state.sourcePrefix === "উৎস") state.sourcePrefix = "Source";
          if (state.kpiLabel === "গড়") state.kpiLabel = "Average";
          if (state.creditPrefix === "রচনাকার") state.creditPrefix = "Created by";
          for (const p of Object.values(PRESETS)) {
            if (state.title === p.titleBn) state.title = p.titleEn;
            if (state.sourceText === p.sourceBn) state.sourceText = p.sourceEn;
          }
        }
        syncControlsFromState();
        applyLanguage(nextLang);
      });
    });

    // Helper binders
    const bindVal = (id, key, transform = (v) => v, onUpdate = null) => {
      const el = document.getElementById(id);
      if (!el) return;
      const evt = el.tagName === "SELECT" || el.type === "color" ? "input" : "input";
      el.addEventListener(evt, () => {
        state[key] = transform(el.value);
        if (onUpdate) onUpdate(state[key]);
        renderSvg(document.getElementById("mapSvg"));
        saveState();
      });
    };
    const bindChk = (id, key) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("change", () => {
        state[key] = el.checked;
        renderSvg(document.getElementById("mapSvg"));
        renderPaletteGrid();
        saveState();
      });
    };

    bindVal("mapTitle", "title");
    bindVal("mapSubtitle", "subtitle");
    bindVal("titleSize", "titleSize", Number, (v) => { document.getElementById("titleSizeVal").textContent = v; });
    bindVal("sourcePrefix", "sourcePrefix");
    bindVal("sourceText", "sourceText");
    bindVal("kpiMode", "kpiMode", (v) => v, (v) => {
      document.getElementById("kpiCustomWrap").style.display = v === "custom" ? "block" : "none";
    });
    bindVal("kpiLabel", "kpiLabel");
    bindVal("kpiCustomVal", "kpiCustomVal");
    bindVal("creditPrefix", "creditPrefix");
    bindVal("creditText", "creditText");
    bindVal("scaleType", "scaleType");
    bindVal("binCount", "binCount", Number);
    bindChk("useCustomRamp", "useCustomRamp");
    bindVal("customLow", "customLow", (v) => v, () => { state.useCustomRamp = true; document.getElementById("useCustomRamp").checked = true; renderPaletteGrid(); });
    bindVal("customMid", "customMid", (v) => v, () => { state.useCustomRamp = true; document.getElementById("useCustomRamp").checked = true; renderPaletteGrid(); });
    bindVal("customHigh", "customHigh", (v) => v, () => { state.useCustomRamp = true; document.getElementById("useCustomRamp").checked = true; renderPaletteGrid(); });
    bindChk("customUseMid", "customUseMid");
    bindVal("domainMin", "domainMin");
    bindVal("domainMax", "domainMax");
    bindVal("noDataColor", "noDataColor");
    bindVal("canvasBg", "canvasBg");
    bindVal("inkColor", "inkColor");
    bindVal("borderColor", "borderColor");
    bindVal("borderWidth", "borderWidth", Number, (v) => { document.getElementById("borderWidthVal").textContent = `${v.toFixed(2)}px`; });
    bindVal("outerBoost", "outerBoost", Number, (v) => { document.getElementById("outerBoostVal").textContent = `+${v.toFixed(1)}`; });
    bindChk("showShadow", "showShadow");
    bindChk("showNames", "showNames");
    bindChk("showValues", "showValues");
    bindChk("showCalcuttaPin", "showCalcuttaPin");
    bindChk("autoContrast", "autoContrast");
    bindChk("showLegend", "showLegend");
    bindVal("labelColor", "labelColor");
    bindVal("labelScale", "labelScale", Number, (v) => { document.getElementById("labelScaleVal").textContent = `${v.toFixed(2)}×`; });
    bindVal("numFormat", "numFormat");
    bindVal("decimals", "decimals", Number);
    bindVal("valPrefix", "valPrefix");
    bindVal("valSuffix", "valSuffix");
    bindChk("useBengaliDigits", "useBengaliDigits");
    bindVal("canvasAspect", "canvasAspect");
    bindVal("pngScale", "pngScale", Number);
    bindChk("exportTransparent", "exportTransparent");

    // Quick background buttons
    document.querySelectorAll("[data-bg]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.canvasBg = btn.dataset.bg;
        state.inkColor = relativeLuminance(state.canvasBg) < 0.25 ? "#f8fafc" : "#0f172a";
        syncControlsFromState();
        renderAll();
      });
    });

    // Reverse palette & clear manual overrides
    document.getElementById("btnReversePalette").addEventListener("click", () => {
      state.reversePalette = !state.reversePalette;
      renderPaletteGrid();
      renderAll();
    });
    document.getElementById("btnClearAllOverrides").addEventListener("click", () => {
      state.colorOverrides = {};
      renderAll();
      showToast(state.lang === "bn" ? "ম্যানুয়াল রং মুছে ফেলা হয়েছে" : "Manual color overrides cleared");
    });

    // Single-hue automatic shade generator!
    document.getElementById("btnGenerateHueRamp").addEventListener("click", () => {
      const base = document.getElementById("singleHuePicker").value;
      const [h, s] = rgbToHsl(...hexToRgb(base));
      const sat = Math.max(0.28, Math.min(0.88, s));
      state.customLow = rgbToHex(...hslToRgb(h, Math.max(0.18, sat * 0.45), 0.95));
      state.customMid = rgbToHex(...hslToRgb(h, sat, 0.50));
      state.customHigh = rgbToHex(...hslToRgb(h, Math.min(0.95, sat * 1.05), 0.17));
      state.customUseMid = true;
      state.useCustomRamp = true;
      state.reversePalette = false;
      syncControlsFromState();
      renderPaletteGrid();
      renderAll();
      showToast(state.lang === "bn" ? "নতুন শেড তৈরি হয়েছে!" : "Generated custom light → dark shade!");
    });

    // Reset label positions
    document.getElementById("btnResetLabelPos").addEventListener("click", () => {
      state.labelOffsets = {};
      state.labelScales = {};
      renderAll();
      showToast(state.lang === "bn" ? "লেবেলের অবস্থান রিসেট হয়েছে" : "Label positions reset");
    });

    // Selected district editor
    document.getElementById("btnCloseSel").addEventListener("click", () => {
      selectedId = null;
      renderSelectedCard();
      renderSvg(document.getElementById("mapSvg"));
      renderDataTable();
    });
    document.getElementById("selDistValue").addEventListener("input", (e) => {
      if (!selectedId) return;
      if (e.target.value === "") delete state.values[selectedId];
      else state.values[selectedId] = Number(e.target.value);
      renderSvg(document.getElementById("mapSvg"));
      renderDataTable();
      saveState();
    });
    document.getElementById("selDistColor").addEventListener("input", (e) => {
      if (!selectedId) return;
      state.colorOverrides[selectedId] = e.target.value;
      renderSvg(document.getElementById("mapSvg"));
      renderDataTable();
      saveState();
    });
    document.getElementById("btnClearDistColor").addEventListener("click", () => {
      if (!selectedId) return;
      delete state.colorOverrides[selectedId];
      renderAll();
    });
    document.getElementById("selDistLabel").addEventListener("input", (e) => {
      if (!selectedId) return;
      if (!e.target.value.trim()) delete state.labelOverrides[selectedId];
      else state.labelOverrides[selectedId] = e.target.value.trim();
      renderSvg(document.getElementById("mapSvg"));
      saveState();
    });
    document.getElementById("selDistScale").addEventListener("input", (e) => {
      if (!selectedId) return;
      const v = Number(e.target.value);
      if (Number.isFinite(v) && v >= 0.5 && v <= 2.5) state.labelScales[selectedId] = v;
      renderSvg(document.getElementById("mapSvg"));
      saveState();
    });

    // Presets
    document.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = PRESETS[btn.dataset.preset];
        if (!p) return;
        const isBn = state.lang === "bn";
        state.title = isBn ? p.titleBn : p.titleEn;
        state.sourceText = isBn ? p.sourceBn : p.sourceEn;
        state.kpiLabel = isBn ? p.kpiLabelBn : p.kpiLabelEn;
        state.paletteId = p.paletteId;
        state.useCustomRamp = false;
        state.reversePalette = false;
        state.domainMin = "";
        state.domainMax = "";
        state.valPrefix = p.prefix;
        state.valSuffix = p.suffix;
        state.decimals = p.decimals;
        state.numFormat = p.numFormat;
        state.values = { ...p.values };
        state.colorOverrides = {};
        syncControlsFromState();
        renderPaletteGrid();
        renderAll();
      });
    });

    // Randomize demo values
    document.getElementById("btnRandomize").addEventListener("click", () => {
      for (const d of DISTRICTS) {
        state.values[d.id] = Math.round((15 + Math.random() * 85) * 10) / 10;
      }
      state.colorOverrides = {};
      renderAll();
    });

    // Bulk paste & CSV upload
    document.getElementById("btnApplyPaste").addEventListener("click", () => {
      applyBulkText(document.getElementById("bulkPaste").value);
    });
    document.getElementById("btnUploadCsv").addEventListener("click", () => {
      document.getElementById("fileCsv").click();
    });
    document.getElementById("fileCsv").addEventListener("change", (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        const txt = String(reader.result || "");
        document.getElementById("bulkPaste").value = txt;
        applyBulkText(txt);
      };
      reader.readAsText(f, "utf-8");
      e.target.value = "";
    });
    document.getElementById("btnDownloadCsv").addEventListener("click", downloadCsvTemplate);

    // Search & sort
    document.getElementById("searchDist").addEventListener("input", (e) => {
      searchQuery = e.target.value;
      renderDataTable();
    });
    document.getElementById("sortDist").addEventListener("change", (e) => {
      sortMode = e.target.value;
      renderDataTable();
    });

    // Exports & Project Save/Load
    document.getElementById("btnExportPng").addEventListener("click", exportPng);
    document.getElementById("btnExportPng2").addEventListener("click", exportPng);
    document.getElementById("btnExportSvg").addEventListener("click", () => exportSvg(false));
    document.getElementById("btnExportSvg2").addEventListener("click", () => exportSvg(false));
    document.getElementById("btnExportOutline").addEventListener("click", () => exportSvg(true));
    document.getElementById("btnCopyPng").addEventListener("click", copyPngToClipboard);
    document.getElementById("btnCopyPng2").addEventListener("click", copyPngToClipboard);
    document.getElementById("btnSaveProject").addEventListener("click", saveProjectJson);
    document.getElementById("btnSaveProject2").addEventListener("click", saveProjectJson);
    document.getElementById("btnLoadProject").addEventListener("click", () => document.getElementById("fileProject").click());
    document.getElementById("btnLoadProject2").addEventListener("click", () => document.getElementById("fileProject").click());
    document.getElementById("fileProject").addEventListener("change", (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || "{}"));
          state = { ...defaultState(), ...parsed };
          syncControlsFromState();
          applyLanguage(state.lang);
          showToast(state.lang === "bn" ? "প্রজেক্ট লোড হয়েছে!" : "Project loaded!");
        } catch (_) {
          showToast("Invalid project JSON file");
        }
      };
      reader.readAsText(f, "utf-8");
      e.target.value = "";
    });

    document.getElementById("btnFactoryReset").addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEY);
      state = defaultState();
      selectedId = null;
      syncControlsFromState();
      applyLanguage(state.lang);
      showToast("Studio reset to defaults");
    });

    // Zoom controls & wheel zoom
    document.getElementById("btnZoomIn").addEventListener("click", () => {
      zoom = Math.min(4.5, zoom * 1.2);
      updateZoomTransform();
    });
    document.getElementById("btnZoomOut").addEventListener("click", () => {
      zoom = Math.max(0.5, zoom / 1.2);
      updateZoomTransform();
    });
    document.getElementById("btnZoomReset").addEventListener("click", () => {
      zoom = 1; panX = 0; panY = 0;
      updateZoomTransform();
    });
    const vp = document.getElementById("stageViewport");
    vp.addEventListener("wheel", (e) => {
      if (e.ctrlKey || e.metaKey || true) {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.12 : 0.89;
        zoom = Math.max(0.5, Math.min(4.5, zoom * factor));
        updateZoomTransform();
      }
    }, { passive: false });
  }

  // ---- Init ----
  syncControlsFromState();
  bindControls();
  applyLanguage(state.lang);
  updateZoomTransform();
})();
