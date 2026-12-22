// Ambajogai Connect website — all copy and page definitions in one place.
// Every user-facing string has an English ('en') and a Marathi ('mr') value.
// English pages live at the site root; Marathi mirrors live under /mr/.

export const SITE = {
  name: 'Ambajogai Connect',
  // Change this if the site is hosted on a different origin (used for canonical, hreflang, sitemap).
  url: 'https://ambajogai.com',
  ogImage: 'assets/gold-hero.jpg',
};

// Primary header navigation. `key` is used for aria-current.
export const NAV = [
  { key: 'home', file: 'index.html', en: 'Explore', mr: 'एक्सप्लोर' },
  { key: 'business', file: 'business.html', en: 'Business', mr: 'व्यवसाय' },
  { key: 'offers', file: 'offers.html', en: 'Offers', mr: 'ऑफर' },
  { key: 'jobs', file: 'jobs.html', en: 'Jobs', mr: 'नोकऱ्या' },
  { key: 'property', file: 'property.html', en: 'Property', mr: 'मालमत्ता' },
  { key: 'news', file: 'news.html', en: 'News', mr: 'बातम्या' },
  { key: 'categories', file: 'categories.html', en: 'More', mr: 'अधिक' },
];

// Shared interface strings.
export const UI = {
  skip: { en: 'Skip to content', mr: 'मुख्य मजकुरावर जा' },
  brandHome: { en: 'Ambajogai Connect home', mr: 'अंबाजोगाई कनेक्ट मुख्यपृष्ठ' },
  mainNav: { en: 'Main navigation', mr: 'मुख्य नेव्हिगेशन' },
  menu: { en: 'Menu', mr: 'मेनू' },
  menuClose: { en: 'Close menu', mr: 'मेनू बंद करा' },
  langOther: { en: 'मराठी', mr: 'English' },
  langSwitch: { en: 'Switch to Marathi', mr: 'Switch to English' },
  postCta: { en: 'Post a listing', mr: 'जाहिरात द्या' },
  search: { en: 'Search', mr: 'शोधा' },
  searchLabel: { en: 'Search Ambajogai', mr: 'अंबाजोगाईमध्ये शोधा' },
  searchNote: {
    en: 'Search works across offers, businesses, property, jobs, events and more.',
    mr: 'शोध ऑफर, व्यवसाय, मालमत्ता, नोकऱ्या, कार्यक्रम आणि अधिक मध्ये काम करतो.',
  },
  breadcrumb: { en: 'Breadcrumb', mr: 'ब्रेडक्रंब' },
  home: { en: 'Home', mr: 'मुख्यपृष्ठ' },
  footerDiscover: { en: 'Discover', mr: 'शोधा' },
  footerCity: { en: 'City', mr: 'शहर' },
  footerAbout: { en: 'About', mr: 'माहिती' },
  footerNote: {
    en: 'Ambajogai Connect — a community platform for Ambajogai and nearby villages, in English and Marathi.',
    mr: 'अंबाजोगाई कनेक्ट — अंबाजोगाई व आसपासच्या गावांसाठी समुदाय व्यासपीठ, इंग्रजी व मराठीत.',
  },
  ctaTitle: { en: 'Share something with your city', mr: 'तुमच्या शहरासाठी काहीतरी शेअर करा' },
  ctaText: {
    en: 'Residents can post goods, homes, jobs and events. Businesses can apply for a directory profile.',
    mr: 'रहिवासी वस्तू, घरे, नोकऱ्या व कार्यक्रम पोस्ट करू शकतात. व्यवसाय डायरेक्टरी प्रोफाइलसाठी अर्ज करू शकतात.',
  },
  emptyTitle: { en: 'No listings yet', mr: 'अजून काही जाहिराती नाहीत' },
  emptyText: {
    en: 'New listings appear here after a quick review. Be the first to share something with Ambajogai.',
    mr: 'नवीन जाहिराती तपासणीनंतर येथे दिसतात. अंबाजोगाईसाठी पहिलं काहीतरी शेअर करा.',
  },
  otherSections: { en: 'Explore other sections', mr: 'इतर विभाग पहा' },
  allCategories: { en: 'All 14 categories', mr: 'सर्व १४ विभाग' },
  viewAll: { en: 'View all', mr: 'सर्व पहा' },
  opensSoon: {
    en: 'Online posting opens with Ambajogai Connect accounts. Your details were not sent anywhere.',
    mr: 'ऑनलाइन पोस्टिंग अंबाजोगाई कनेक्ट खात्यांसह सुरू होईल. तुमची माहिती कुठेही पाठवली गेलेली नाही.',
  },
  reportOpensSoon: {
    en: 'Online reporting opens with Ambajogai Connect accounts. Your report was not sent anywhere.',
    mr: 'ऑनलाइन तक्रार अंबाजोगाई कनेक्ट खात्यांसह सुरू होईल. तुमची तक्रार कुठेही पाठवली गेलेली नाही.',
  },
};

// The 14 public destinations (see docs/04-sitemap.md).
// `image` points to one of the bundled 506x506 photographs.
export const MODULES = [
  {
    key: 'business', image: 'gold-market.jpg',
    title: { en: 'Businesses in Ambajogai', mr: 'अंबाजोगाईमधील व्यवसाय' },
    eyebrow: { en: 'Business directory', mr: 'व्यवसाय निर्देशिका' },
    h1: { en: 'Businesses', mr: 'व्यवसाय' },
    subtitle: {
      en: 'Directory profiles for businesses and professional services in Ambajogai. Details appear only when deliberately entered for publication.',
      mr: 'अंबाजोगाईमधील व्यवसाय व व्यावसायिक सेवांची माहिती. जाहीर करण्यासाठी दिलेली माहितीच येथे दिसते.',
    },
    intro: {
      en: 'Local businesses and professional services with published profiles.',
      mr: 'प्रकाशित माहिती असलेले स्थानिक व्यवसाय व व्यावसायिक सेवा.',
    },
    search: { en: 'Search businesses…', mr: 'व्यवसाय शोधा…' },
    tile: { en: 'Shops and services near you', mr: 'जवळपासची दुकाने व सेवा' },
  },
  {
    key: 'food', image: 'gold-offers.jpg',
    title: { en: 'Food & drink in Ambajogai', mr: 'अंबाजोगाईमधील खाद्य व पेय' },
    eyebrow: { en: 'Food & drink', mr: 'खाद्य व पेय' },
    h1: { en: 'Food & drink', mr: 'खाद्य व पेय' },
    subtitle: {
      en: 'Restaurants, local eateries and cafes — menus, opening hours and contact details where provided. No unverified supply or reviews are shown.',
      mr: 'रेस्टॉरंट, स्थानिक खाद्यालये आणि कॅफे — मेनू, वेळा व संपर्क जिथे दिलेले आहेत. न तपासलेली माहिती किंवा रिव्ह्यू दाखवले जात नाहीत.',
    },
    intro: {
      en: 'Where to eat in Ambajogai — profiles and menus where provided.',
      mr: 'अंबाजोगाईमध्ये कुठे खावे — जिथे दिलेले आहेत तेथील माहिती व मेनू.',
    },
    search: { en: 'Search restaurants…', mr: 'रेस्टॉरंट शोधा…' },
    tile: { en: 'Restaurants and current deals', mr: 'रेस्टॉरंट आणि सध्याच्या ऑफर' },
  },
  {
    key: 'services', image: 'gold-market.jpg',
    title: { en: 'Services in Ambajogai', mr: 'अंबाजोगाईमधील सेवा' },
    eyebrow: { en: 'Services', mr: 'सेवा' },
    h1: { en: 'Services', mr: 'सेवा' },
    subtitle: {
      en: 'Professional and home services — printing, tailoring, repairs, cleaning and more.',
      mr: 'व्यावसायिक व घरगुती सेवा — प्रिंटिंग, शिलाई, दुरुस्ती, स्वच्छता आणि अधिक.',
    },
    intro: {
      en: 'Professional and home services in the city.',
      mr: 'शहरातील व्यावसायिक व घरगुती सेवा.',
    },
    search: { en: 'Search services…', mr: 'सेवा शोधा…' },
    tile: { en: 'Trades and everyday help', mr: 'कामगार व दैनंदिन मदत' },
  },
  {
    key: 'market', image: 'gold-market.jpg',
    title: { en: 'Buy & sell in Ambajogai', mr: 'अंबाजोगाईमध्ये विका आणि घ्या' },
    eyebrow: { en: 'Market', mr: 'बाजार' },
    h1: { en: 'Buy & Sell', mr: 'विका आणि घ्या' },
    subtitle: {
      en: 'Second-hand goods, furniture, vehicles and more, listed by local residents. Every item is reviewed before it appears here.',
      mr: 'रहिवाशांनी जाहीर केलेल्या वापरलेल्या वस्तू, फर्निचर, वाहने आणि अधिक. प्रत्येक जाहिरात तपासणीनंतरच येथे येते.',
    },
    intro: {
      en: 'Locally listed goods for sale, posted by residents.',
      mr: 'रहिवाशांच्या विक्रीसाठी ठेवलेल्या वस्तू.',
    },
    search: { en: 'Search items for sale…', mr: 'विक्रीच्या वस्तू शोधा…' },
    tile: { en: 'Items from local residents', mr: 'स्थानिक रहिवाशांच्या वस्तू' },
  },
  {
    key: 'property', image: 'gold-properties.jpg',
    title: { en: 'Property in Ambajogai', mr: 'अंबाजोगाईमधील मालमत्ता' },
    eyebrow: { en: 'Property', mr: 'मालमत्ता' },
    h1: { en: 'Property', mr: 'मालमत्ता' },
    subtitle: {
      en: 'Homes, shops and plots for sale or rent in Ambajogai. Images and details appear only after approval.',
      mr: 'अंबाजोगाईमध्ये विक्री किंवा भाड्याने घरे, दुकाने व प्लॉट्स. फोटो व माहिती मंजुरीनंतरच दिसते.',
    },
    intro: {
      en: 'Homes, shops and plots for sale or rent.',
      mr: 'विक्री किंवा भाड्याने घरे, दुकाने व प्लॉट्स.',
    },
    search: { en: 'Search properties…', mr: 'मालमत्ता शोधा…' },
    tile: { en: 'Homes for sale and rent', mr: 'विक्री व भाड्याने घरे' },
  },
  {
    key: 'jobs', image: 'gold-jobs.jpg',
    title: { en: 'Jobs in Ambajogai', mr: 'अंबाजोगाईमधील नोकऱ्या' },
    eyebrow: { en: 'Jobs', mr: 'नोकऱ्या' },
    h1: { en: 'Jobs', mr: 'नोकऱ्या' },
    subtitle: {
      en: 'Openings posted by employers around Ambajogai. Informational listings — not a government service.',
      mr: 'अंबाजोगाई आसपासच्या नियोक्त्यांनी प्रकाशित केलेल्या जागा. ही केवळ माहिती आहे — सरकारी सेवा नाही.',
    },
    intro: {
      en: 'Openings posted by employers around the city.',
      mr: 'शहरातील नियोक्त्यांनी जाहीर केलेल्या संधी.',
    },
    search: { en: 'Search job openings…', mr: 'नोकऱ्या शोधा…' },
    tile: { en: 'Openings around the city', mr: 'शहरातील संधी' },
  },
  {
    key: 'news', image: 'gold-news.jpg',
    title: { en: 'Ambajogai news', mr: 'अंबाजोगाईच्या बातम्या' },
    eyebrow: { en: 'News', mr: 'बातम्या' },
    h1: { en: 'News', mr: 'बातम्या' },
    subtitle: {
      en: 'Original local articles and city updates, with corrections marked where they apply.',
      mr: 'मूळ स्थानिक लेख आणि शहरातील ताज्या घडामोडी, दुरुस्त्या जिथे लागू तिथे नमूद.',
    },
    intro: {
      en: 'Original local articles and city updates.',
      mr: 'मूळ स्थानिक लेख व शहरातील घडामोडी.',
    },
    search: { en: 'Search news…', mr: 'बातम्या शोधा…' },
    tile: { en: 'What’s happening in Ambajogai', mr: 'अंबाजोगाईमध्ये काय घडत आहे' },
  },
  {
    key: 'events', image: 'gold-events.jpg',
    title: { en: 'Events in Ambajogai', mr: 'अंबाजोगाईमधील कार्यक्रम' },
    eyebrow: { en: 'Events', mr: 'कार्यक्रम' },
    h1: { en: 'Events', mr: 'कार्यक्रम' },
    subtitle: {
      en: 'Gatherings, programmes and community events around Ambajogai.',
      mr: 'अंबाजोगाईतील सभा, कार्यक्रम व सामुदायिक उपक्रम.',
    },
    intro: {
      en: 'Gatherings, programmes and community events.',
      mr: 'सभा, कार्यक्रम व सामुदायिक उपक्रम.',
    },
    search: { en: 'Search events…', mr: 'कार्यक्रम शोधा…' },
    tile: { en: 'Gatherings and programmes', mr: 'सभा व कार्यक्रम' },
  },
  {
    key: 'offers', image: 'gold-offers.jpg',
    title: { en: 'Offers in Ambajogai', mr: 'अंबाजोगाईमधील ऑफर' },
    eyebrow: { en: 'Offers', mr: 'ऑफर' },
    h1: { en: 'Offers', mr: 'ऑफर' },
    subtitle: {
      en: 'Current dated offers from approved businesses. Offers expire and disappear from view automatically.',
      mr: 'मंजूर व्यवसायांच्या सध्या चालू असलेल्या ऑफर. ऑफर मुदत संपल्यावर आपोआप दिसेनाशा होतात.',
    },
    intro: {
      en: 'Current dated offers from approved businesses.',
      mr: 'मंजूर व्यवसायांच्या सध्या चालू ऑफर.',
    },
    search: { en: 'Search offers…', mr: 'ऑफर शोधा…' },
    tile: { en: 'Current deals and discounts', mr: 'चालू ऑफर व सवलती' },
  },
  {
    key: 'ads', image: 'gold-offers.jpg',
    title: { en: 'Advertisements', mr: 'जाहिराती' },
    eyebrow: { en: 'Advertisements', mr: 'जाहिराती' },
    h1: { en: 'Advertisements', mr: 'जाहिराती' },
    subtitle: {
      en: 'Advertising placements for businesses and organisations. Every placement is labelled as an advertisement and dated.',
      mr: 'व्यवसाय व संस्थांसाठी जाहिरातीच्या जागा. प्रत्येक जाहिरात स्पष्टपणे नमूद व तारखेसह असते.',
    },
    intro: {
      en: 'Labelled advertising placements — dated and sponsor-identified.',
      mr: 'नमूद जाहिराती — तारीख व प्रायोजकासह.',
    },
    search: { en: 'Search advertisements…', mr: 'जाहिराती शोधा…' },
    tile: { en: 'Sponsored announcements', mr: 'प्रायोजित घोषणा' },
  },
  {
    key: 'education', image: 'gold-news.jpg',
    title: { en: 'Education in Ambajogai', mr: 'अंबाजोगाईमधील शिक्षण' },
    eyebrow: { en: 'Education', mr: 'शिक्षण' },
    h1: { en: 'Education', mr: 'शिक्षण' },
    subtitle: {
      en: 'Schools, colleges, coaching centres and learning resources in Ambajogai.',
      mr: 'अंबाजोगाईमधील शाळा, महाविद्यालये, कोचिंग सेंटर्स व शिक्षणाची साधने.',
    },
    intro: {
      en: 'Schools, colleges and learning resources.',
      mr: 'शाळा, महाविद्यालये व शिक्षण साधने.',
    },
    search: { en: 'Search education…', mr: 'शिक्षण शोधा…' },
    tile: { en: 'Schools, colleges and classes', mr: 'शाळा, महाविद्यालये व वर्ग' },
  },
  {
    key: 'healthcare', image: 'gold-properties.jpg',
    title: { en: 'Healthcare in Ambajogai', mr: 'अंबाजोगाईमधील आरोग्य सेवा' },
    eyebrow: { en: 'Healthcare', mr: 'आरोग्य सेवा' },
    h1: { en: 'Healthcare', mr: 'आरोग्य सेवा' },
    subtitle: {
      en: 'Hospitals, clinics, pharmacies and health providers in Ambajogai.',
      mr: 'अंबाजोगाईमधील रुग्णालये, दवाखाने, औषधालये व आरोग्य सेवा पुरवठादार.',
    },
    intro: {
      en: 'Hospitals, clinics, pharmacies and health providers.',
      mr: 'रुग्णालये, दवाखाने, औषधालये व आरोग्य सेवा.',
    },
    search: { en: 'Search healthcare…', mr: 'आरोग्य सेवा शोधा…' },
    tile: { en: 'Hospitals, clinics and pharmacies', mr: 'रुग्णालये, दवाखाने व औषधालये' },
  },
  {
    key: 'travel', image: 'gold-events.jpg',
    title: { en: 'Travel around Ambajogai', mr: 'अंबाजोगाईजवळचा प्रवास' },
    eyebrow: { en: 'Travel', mr: 'प्रवास' },
    h1: { en: 'Travel', mr: 'प्रवास' },
    subtitle: {
      en: 'Nearby places, sights, routes and travellers’ guidance for people visiting Ambajogai.',
      mr: 'अंबाजोगाईला येणाऱ्या प्रवाशांसाठी जवळची ठिकाणे, दर्शनीय स्थळे, मार्ग व मार्गदर्शन.',
    },
    intro: {
      en: 'Nearby places and travellers’ guidance.',
      mr: 'जवळची ठिकाणे व प्रवासी मार्गदर्शन.',
    },
    search: { en: 'Search places to visit…', mr: 'भेट देण्याजोगी ठिकाणे शोधा…' },
    tile: { en: 'Places to visit nearby', mr: 'जवळची दर्शनीय स्थळे' },
  },
  {
    key: 'community', image: 'gold-events.jpg',
    title: { en: 'Community in Ambajogai', mr: 'अंबाजोगाईचा समुदाय' },
    eyebrow: { en: 'Community', mr: 'समुदाय' },
    h1: { en: 'Community', mr: 'समुदाय' },
    subtitle: {
      en: 'Community posts — announcements, local causes and neighbourhood threads from residents.',
      mr: 'समुदाय पोस्ट्स — रहिवाशांच्या घोषणा, स्थानिक उपक्रम व परिसरातील विषय.',
    },
    intro: {
      en: 'Announcements, local causes and neighbourhood threads.',
      mr: 'घोषणा, स्थानिक उपक्रम व परिसरातील विषय.',
    },
    search: { en: 'Search community…', mr: 'समुदाय शोधा…' },
    tile: { en: 'Announcements and neighbourhood posts', mr: 'घोषणा व परिसरातील पोस्ट्स' },
  },
];

export const moduleByKey = Object.fromEntries(MODULES.map((m) => [m.key, m]));

// Home page hero, principles and section copy.
export const HOME = {
  eyebrow: { en: 'Ambajogai, Maharashtra', mr: 'अंबाजोगाई, महाराष्ट्र' },
  h1: {
    en: { before: 'Explore ', em: 'Ambajogai.' },
    mr: { before: '', em: 'अंबाजोगाई', after: ' फिरून पहा.' },
  },
  subtitle: {
    en: 'Restaurant offers, homes, local listings, and what’s happening around the city — find it without signing in.',
    mr: 'रेस्टॉरंट ऑफर, घरे, स्थानिक जाहिराती आणि शहरात काय घडत आहे — लॉग इन न करता शोधा.',
  },
  heroAlt: {
    en: 'A street in Ambajogai at golden hour, with market stalls beside old basalt-stone architecture.',
    mr: 'सोनेरी प्रकाशातील अंबाजोगाईचा एक रस्ता, जुन्या दगडी बांधणीच्या शेजारी बाजाराच्या दुकानांसह.',
  },
  searchPlaceholder: { en: 'Search offers, homes, items…', mr: 'ऑफर, घरे, वस्तू शोधा…' },
  principles: [
    { en: 'No sign-in needed', mr: 'लॉग इनशिवाय' },
    { en: 'Reviewed before publishing', mr: 'प्रसिद्धीपूर्वी तपासणी' },
    { en: 'English & मराठी', mr: 'इंग्रजी व मराठी' },
  ],
  browseTitle: { en: 'Browse the city', mr: 'शहर फिरून पहा' },
  browseText: {
    en: 'Seven ways into everything happening in Ambajogai.',
    mr: 'अंबाजोगाईमधील सर्व गोष्टींसाठी सात मार्ग.',
  },
  recentTitle: { en: 'Recent listings', mr: 'नवीन जाहिराती' },
  recentText: {
    en: 'New listings appear here after review. Nothing has been posted yet.',
    mr: 'नवीन जाहिराती तपासणीनंतर येथे दिसतात. अजून काहीही पोस्ट केलेले नाही.',
  },
};

// Info and policy pages. Blocks: ['p', text] | ['h2', text] | ['ul', [items]] | ['link', {href, text}]
export const INFO_PAGES = [
  {
    key: 'about', file: 'about.html',
    title: { en: 'About Ambajogai Connect', mr: 'अंबाजोगाई कनेक्टविषयी' },
    eyebrow: { en: 'About', mr: 'माहिती' },
    h1: { en: 'About Ambajogai Connect', mr: 'अंबाजोगाई कनेक्टविषयी' },
    subtitle: {
      en: 'A community platform for Ambajogai and nearby villages, in English and Marathi.',
      mr: 'अंबाजोगाई आणि आसपासच्या गावांसाठी समुदाय व्यासपीठ, इंग्रजी आणि मराठीत.',
    },
    blocks: {
      en: [
        ['p', 'Ambajogai Connect brings the city together in one place: local news, restaurant offers, businesses and services, properties, jobs, events and buy-and-sell listings.'],
        ['p', 'The goal is simple: someone should be able to find a current local offer, a person to contact or a city update without signing in. Listings are reviewed before they appear, and contact details are shown only when they have been entered for publication.'],
        ['h2', 'What you can find here'],
        ['ul', ['Business directory and food & drink', 'Services, education, healthcare and travel', 'Property, jobs and buy & sell classifieds', 'Local news, events, offers and community posts']],
        ['p', 'The site is available in English and मराठी. Use the language switch in the header at any time.'],
      ],
      mr: [
        ['p', 'अंबाजोगाई कनेक्ट शहरातील गोष्टी एकाच ठिकाणी आणते: स्थानिक बातम्या, रेस्टॉरंट ऑफर, व्यवसाय व सेवा, मालमत्ता, नोकऱ्या, कार्यक्रम आणि विका-घ्या जाहिराती.'],
        ['p', 'उद्देश साधा आहे: कोणालाही लॉग इन न करता चालू असलेली स्थानिक ऑफर, संपर्कासाठी व्यक्ती किंवा शहरातील ताजी माहिती सहज सापडावी. प्रत्येक जाहिरात प्रसिद्ध होण्यापूर्वी तपासली जाते, आणि संपर्क तपशील केवळ प्रकाशनासाठी दिले असल्यासच दिसतात.'],
        ['h2', 'येथे काय सापडेल'],
        ['ul', ['व्यवसाय निर्देशिका आणि खाद्य व पेय', 'सेवा, शिक्षण, आरोग्य सेवा व प्रवास', 'मालमत्ता, नोकऱ्या आणि विका-घ्या जाहिराती', 'स्थानिक बातम्या, कार्यक्रम, ऑफर व समुदाय पोस्ट्स']],
        ['p', 'हे संकेतस्थळ इंग्रजी आणि मराठी दोन्ही भाषांत उपलब्ध आहे. वरच्या भाषा निवडीतून कधीही भाषा बदला.'],
      ],
    },
  },
  {
    key: 'contact', file: 'contact.html',
    title: { en: 'Contact Ambajogai Connect', mr: 'अंबाजोगाई कनेक्टशी संपर्क' },
    eyebrow: { en: 'Contact', mr: 'संपर्क' },
    h1: { en: 'Contact', mr: 'संपर्क' },
    subtitle: {
      en: 'How to reach the Ambajogai Connect team.',
      mr: 'अंबाजोगाई कनेक्ट टीमशी कसे संपर्क साधावा.',
    },
    blocks: {
      en: [
        ['p', 'Have a question, a correction or a listing to report? The team reads every message.'],
        ['p', 'Direct contact details (email and phone) are being set up and will be published on this page. In the meantime, use the report page for anything that needs attention.'],
        ['link', { href: 'report.html', text: 'Report a listing' }],
      ],
      mr: [
        ['p', 'प्रश्न, दुरुस्ती किंवा तक्रार असल्यास टीम प्रत्येक संदेश वाचते.'],
        ['p', 'संपर्क क्रमांक आणि ईमेल पत्ता लवकरच या पानावर प्रकाशित केले जातील. तोपर्यंत काही नोंदवायचे असल्यास तक्रार करण्याचे पान वापरा.'],
        ['link', { href: 'report.html', text: 'जाहिरातीची तक्रार करा' }],
      ],
    },
  },
  {
    key: 'advertise', file: 'advertise.html',
    title: { en: 'Advertise on Ambajogai Connect', mr: 'अंबाजोगाई कनेक्टवर जाहिरात' },
    eyebrow: { en: 'Advertise', mr: 'जाहिरात' },
    h1: { en: 'Advertise', mr: 'जाहिरात' },
    subtitle: {
      en: 'How businesses can be featured on Ambajogai Connect.',
      mr: 'तुमचा व्यवसाय अंबाजोगाई कनेक्टवर कसा दाखवता येईल.',
    },
    blocks: {
      en: [
        ['p', 'Posting is free. Every advertisement is clearly labelled as an advertisement, shown with its date and kept separate from business directory profiles.'],
        ['p', 'Offers need an approved business profile first. Advertising does not change whether, or how highly, other listings are shown.'],
        ['h2', 'Labelled placements'],
        ['ul', ['Home page placements', 'Directory placements beside business and food listings', 'Offers with an expiry date']],
        ['p', 'Rates and placement details will be published here.'],
      ],
      mr: [
        ['p', 'जाहिरात पोस्ट करणे मोफत आहे. प्रत्येक जाहिरात जाहिरात म्हणून स्पष्ट नमूद केली जाते, तारखेसह दाखवली जाते आणि व्यवसायाच्या प्रोफाइलपेक्षा वेगळी असते.'],
        ['p', 'ऑफर देण्यापूर्वी व्यवसायाचे मंजूर प्रोफाइल आवश्यक आहे. जाहिरात दिल्याने इतर जाहिरातींच्या मंजुरीवर किंवा क्रमावर परिणाम होत नाही.'],
        ['h2', 'नमूद जाहिरातीच्या जागा'],
        ['ul', ['मुख्यपृष्ठावरील जागा', 'व्यवसाय व खाद्यपदार्थ यादीच्या शेजारील जागा', 'मुदत तारखेसह ऑफर']],
        ['p', 'दर व जागांची तपशीलवार माहिती येथे प्रकाशित केली जाईल.'],
      ],
    },
  },
  {
    key: 'privacy', file: 'privacy.html',
    title: { en: 'Privacy — Ambajogai Connect', mr: 'गोपनीयता — अंबाजोगाई कनेक्ट' },
    eyebrow: { en: 'Privacy', mr: 'गोपनीयता' },
    h1: { en: 'Privacy', mr: 'गोपनीयता' },
    subtitle: {
      en: 'What this website collects and how your information is handled.',
      mr: 'हे संकेतस्थळ कोणती माहिती घेते आणि ती कशी वापरली जाते.',
    },
    blocks: {
      en: [
        ['p', 'This public website does not collect personal information. There is no sign-in here, no comments, no advertising cookies and no third-party tracking.'],
        ['p', 'When you create an account in the Ambajogai Connect app, your mobile number is used for sign-in and moderation. Contact details are shown publicly only when you deliberately enter them for publication. Revisions and moderation decisions are kept for accountability.'],
        ['h2', 'Your choices'],
        ['ul', ['You can ask for your details to be corrected or removed.', 'You can withdraw a listing you posted.', 'Please do not post a phone number you are not allowed to share.']],
        ['p', 'For any privacy request, see the contact page.'],
      ],
      mr: [
        ['p', 'हे सार्वजनिक संकेतस्थळ वैयक्तिक माहिती गोळा करत नाही. येथे लॉग इन नाही, टिप्पण्या नाहीत, जाहिरातीच्या कुकीज नाहीत आणि तृतीय-पक्षीय ट्रॅकिंग नाही.'],
        ['p', 'अंबाजोगाई कनेक्ट अॅपमध्ये खाते तयार केल्यास तुमचा मोबाइल क्रमांक लॉग इन आणि तपासणीसाठी वापरला जातो. संपर्क तपशील केवळ प्रकाशनासाठी दिल्यासच सार्वजनिक दिसतात. जबाबदारीसाठी बदलांचा इतिहास व तपासणीचे निर्णय जतन केले जातात.'],
        ['h2', 'तुमचे पर्याय'],
        ['ul', ['तुमची माहिती दुरुस्त करण्यासाठी किंवा हटवण्यासाठी विनंती करू शकता.', 'तुम्ही पोस्ट केलेली जाहिरात मागे घेऊ शकता.', 'शेअर करण्याची परवानगी नसलेला फोन नंबर कृपया पोस्ट करू नका.']],
        ['p', 'गोपनीयतेसंबंधी कोणत्याही विनंतीसाठी संपर्क पान पहा.'],
      ],
    },
  },
  {
    key: 'terms', file: 'terms.html',
    title: { en: 'Terms of use — Ambajogai Connect', mr: 'वापराच्या अटी — अंबाजोगाई कनेक्ट' },
    eyebrow: { en: 'Terms', mr: 'अटी' },
    h1: { en: 'Terms of use', mr: 'वापराच्या अटी' },
    subtitle: {
      en: 'The rules for using Ambajogai Connect.',
      mr: 'अंबाजोगाई कनेक्ट वापरण्याचे नियम.',
    },
    blocks: {
      en: [
        ['p', 'By using Ambajogai Connect you agree to use it for finding and sharing genuine local information.'],
        ['h2', 'When you post'],
        ['ul', ['Give only accurate information you have permission to share.', 'Use your own photos and correct prices, dates and contact details.', 'Listings are reviewed and may be removed without notice.', 'Do not post illegal goods, impersonate someone else, repeat the same listing, or post advance-fee job offers.']],
        ['h2', 'Transactions'],
        ['p', 'Deals happen directly between the people involved. Ambajogai Connect does not handle payments and does not guarantee any offer, product or job.'],
        ['h2', 'Changes'],
        ['p', 'These terms may be updated as the service grows. The current version is always on this page.'],
      ],
      mr: [
        ['p', 'अंबाजोगाई कनेक्ट वापरून तुम्ही खरी स्थानिक माहिती शोधण्यासाठी व शेअर करण्यासाठी ते वापरण्यास सहमत होता.'],
        ['h2', 'जाहिरात देताना'],
        ['ul', ['फक्त अचूक आणि शेअर करण्याची परवानगी असलेली माहिती द्या.', 'स्वतःचे फोटो आणि योग्य किंमत, तारीख व संपर्क तपशील वापरा.', 'जाहिराती तपासल्या जातात व पूर्वसूचनेशिवाय काढल्या जाऊ शकतात.', 'बेकायदेशीर वस्तू, दुसऱ्याची ओळख, एकच जाहिरात वारंवार किंवा आगाऊ शुल्क घेणाऱ्या नोकऱ्या पोस्ट करू नका.']],
        ['h2', 'व्यवहार'],
        ['p', 'व्यवहार संबंधित व्यक्तींमध्ये थेट होतो. अंबाजोगाई कनेक्ट पेमेंट हाताळत नाही आणि कोणत्याही ऑफर, वस्तू किंवा नोकरीची हमी देत नाही.'],
        ['h2', 'बदल'],
        ['p', 'सेवा वाढत असताना या अटी अद्ययावत केल्या जाऊ शकतात. सध्याची आवृत्ती नेहमी या पानावर उपलब्ध असते.'],
      ],
    },
  },
  {
    key: 'guidelines', file: 'guidelines.html',
    title: { en: 'Community guidelines — Ambajogai Connect', mr: 'समुदाय मार्गदर्शक तत्त्वे — अंबाजोगाई कनेक्ट' },
    eyebrow: { en: 'Guidelines', mr: 'मार्गदर्शक तत्त्वे' },
    h1: { en: 'Community guidelines', mr: 'समुदाय मार्गदर्शक तत्त्वे' },
    subtitle: {
      en: 'What makes a listing useful to everyone in Ambajogai.',
      mr: 'अंबाजोगाईतील सर्वांसाठी जाहिरात उपयुक्त कशी होते.',
    },
    blocks: {
      en: [
        ['ul', ['Use original photos, current prices and valid dates.', 'One listing per item or service.', 'Be respectful in wording and images.', 'No illegal goods, impersonation, duplicate ads or advance-fee jobs.', 'Business-related listings should come from a real, registered business profile.']],
        ['h2', 'What happens if a rule is broken'],
        ['p', 'Staff may edit, hide or remove a listing, or close an account, and will record the reason. You can report anything that looks wrong from the report page.'],
      ],
      mr: [
        ['ul', ['स्वतःचे फोटो, चालू किंमत आणि योग्य तारखा द्या.', 'एका वस्तूसाठी किंवा सेवेसाठी एकच जाहिरात द्या.', 'शब्दांत आणि फोटोंमध्ये सन्मानाने वागा.', 'बेकायदेशीर वस्तू, बनावट ओळख, डुप्लिकेट जाहिराती व आगाऊ शुल्क घेणाऱ्या नोकऱ्या निषिद्ध आहेत.', 'व्यवसायाशी निगडित जाहिराती खऱ्या, नोंदणीकृत व्यवसाय प्रोफाइलमधून असाव्यात.']],
        ['h2', 'नियम मोडल्यास काय होते'],
        ['p', 'कर्मचारी जाहिरात संपादित, लपवू किंवा काढू शकतात, किंवा खाते बंद करू शकतात आणि कारण नोंदवतात. चुकीचं वाटणारं काहीही तक्रार पानावरून कळवू शकता.'],
      ],
    },
  },
  {
    key: 'disclaimer', file: 'disclaimer.html',
    title: { en: 'Disclaimer — Ambajogai Connect', mr: 'अस्वीकरण — अंबाजोगाई कनेक्ट' },
    eyebrow: { en: 'Disclaimer', mr: 'अस्वीकरण' },
    h1: { en: 'Disclaimer', mr: 'अस्वीकरण' },
    subtitle: {
      en: 'Please keep this in mind before acting on a listing.',
      mr: 'कोणत्याही जाहिरातीवर कार्यवाही करण्यापूर्वी हे लक्षात ठेवा.',
    },
    blocks: {
      en: [
        ['ul', ['Verify sellers, ownership, documents and employers directly.', 'We do not handle payments or guarantee any offer, product or job.', 'Government job or scheme updates may be unofficial; check the official source.', 'Being listed does not mean an organisation or person is endorsed by Ambajogai Connect.']],
        ['p', 'Listings expire and can be edited or removed at any time. If something looks wrong, please report it.'],
      ],
      mr: [
        ['ul', ['विक्रेता, मालकी, कागदपत्रे आणि नियोक्त्याची माहिती स्वतः खात्री करा.', 'आम्ही पेमेंट हाताळत नाही आणि कोणत्याही ऑफर, वस्तू किंवा नोकरीची हमी देत नाही.', 'सरकारी नोकऱ्या किंवा योजनांची माहिती अनधिकृत असू शकते; अधिकृत स्त्रोत तपासा.', 'जाहिरात दिसणे म्हणजे अंबाजोगाई कनेक्टचा संबंधित संस्थेला किंवा व्यक्तीला पाठिंबा असा होत नाही.']],
        ['p', 'जाहिरातींची मुदत संपू शकते आणि त्या कधीही संपादित किंवा काढल्या जाऊ शकतात. काही चूक दिसल्यास कृपया तक्रार करा.'],
      ],
    },
  },
  {
    key: 'report', file: 'report.html',
    title: { en: 'Report a listing — Ambajogai Connect', mr: 'जाहिरातीची तक्रार करा — अंबाजोगाई कनेक्ट' },
    eyebrow: { en: 'Report', mr: 'तक्रार' },
    h1: { en: 'Report a listing', mr: 'जाहिरातीची तक्रार करा' },
    subtitle: {
      en: 'If something here is wrong, report it. Reports are reviewed by staff.',
      mr: 'येथे काही चूक असल्यास कळवा. प्रत्येक तक्रार तपासली जाते.',
    },
    form: true,
    blocks: {
      en: [
        ['p', 'Spot something that should not be here? Tell us what is wrong and where you saw it.'],
      ],
      mr: [
        ['p', 'जे येथे असू नये असे काही आढळल्यास तक्रार करा. काय चूक आहे आणि ते तुम्हाला कुठे दिसले ते कळवा.'],
      ],
    },
  },
  {
    key: 'search', file: 'search.html',
    title: { en: 'Search Ambajogai Connect', mr: 'अंबाजोगाई कनेक्टमध्ये शोधा' },
    eyebrow: { en: 'Discover', mr: 'शोध' },
    h1: { en: 'Search', mr: 'शोध' },
    subtitle: {
      en: 'Search across news, offers, businesses, property, jobs, events and more.',
      mr: 'बातम्या, ऑफर, व्यवसाय, मालमत्ता, नोकऱ्या, कार्यक्रम आणि अधिक मध्ये शोधा.',
    },
    search: { en: 'Search Ambajogai…', mr: 'अंबाजोगाईमध्ये शोधा…' },
    special: 'search',
  },
];

export const CATEGORIES_PAGE = {
  file: 'categories.html',
  title: { en: 'All categories — Ambajogai Connect', mr: 'सर्व विभाग — अंबाजोगाई कनेक्ट' },
  eyebrow: { en: 'Directory', mr: 'निर्देशिका' },
  h1: { en: 'All categories', mr: 'सर्व विभाग' },
  subtitle: {
    en: 'Fourteen ways into everything happening in Ambajogai.',
    mr: 'अंबाजोगाईमधील सर्व गोष्टींपर्यंत पोहोचण्याचे चौदा मार्ग.',
  },
};

export const POST_PAGE = {
  file: 'post.html',
  title: { en: 'Post a listing — Ambajogai Connect', mr: 'जाहिरात द्या — अंबाजोगाई कनेक्ट' },
  eyebrow: { en: 'Post', mr: 'जाहिरात' },
  h1: { en: 'Post a listing', mr: 'जाहिरात द्या' },
  subtitle: {
    en: 'Share goods, homes, jobs and events with your city. Every submission is reviewed before it appears publicly.',
    mr: 'वस्तू, घरे, नोकऱ्या व कार्यक्रम तुमच्या शहरासोबत शेअर करा. प्रत्येक जाहिरात प्रसिद्ध होण्यापूर्वी तपासली जाते.',
  },
  search: { en: 'Search Ambajogai…', mr: 'अंबाजोगाईमध्ये शोधा…' },
  fields: {
    module: { en: 'Module', mr: 'विभाग' },
    title: { en: 'Title', mr: 'शीर्षक' },
    body: { en: 'Description', mr: 'माहिती' },
    price: { en: 'Price (₹)', mr: 'किंमत (₹)' },
    location: { en: 'Location', mr: 'ठिकाण' },
  },
  hints: {
    title: { en: '5 to 120 characters', mr: '५ ते १२० अक्षरे' },
    body: { en: '15 to 2000 characters', mr: '१५ ते २००० अक्षरे' },
    price: { en: 'Optional', mr: 'ऐच्छिक' },
    location: { en: 'Area, village or landmark', mr: 'परिसर, गाव किंवा खूण' },
  },
  placeholders: {
    title: { en: 'e.g. Two-bedroom flat near the bus stand', mr: 'उदा. बस स्टँडजवळ २ बेडरूम फ्लॅट' },
    body: { en: 'Include the details someone would need before getting in touch.', mr: 'संपर्क करण्यापूर्वी दुसऱ्याला लागणारी माहिती लिहा.' },
    price: { en: 'e.g. 8500', mr: 'उदा. ८५००' },
    location: { en: 'e.g. Beed Road', mr: 'उदा. बीड रोड' },
  },
  submit: { en: 'Submit for review', mr: 'तपासणीसाठी पाठवा' },
  cancel: { en: 'Cancel', mr: 'रद्द करा' },
  note: {
    en: 'Every new listing stays pending until approved by staff.',
    mr: 'प्रत्येक नवीन जाहिरात कर्मचाऱ्यांच्या मंजुरीपर्यंत प्रलंबित राहते.',
  },
  errors: {
    title: { en: 'Title must be 5 to 120 characters.', mr: 'शीर्षक ५ ते १२० अक्षरे असावे.' },
    body: { en: 'Description must be 15 to 2000 characters.', mr: 'माहिती १५ ते २००० अक्षरे असावी.' },
    price: { en: 'Price must be a number of 0 or more.', mr: 'किंमत ० किंवा त्याहून मोठी संख्या असावी.' },
  },
  notSent: { en: 'Not sent', mr: 'पाठवले नाही' },
};

export const REPORT_FORM = {
  reason: { en: 'What is wrong?', mr: 'काय चूक आहे?' },
  reasons: [
    { en: 'Wrong or misleading information', mr: 'चुकीची किंवा दिशाभूल करणारी माहिती' },
    { en: 'Illegal or inappropriate item', mr: 'बेकायदेशीर किंवा अनुचित वस्तू/सामग्री' },
    { en: 'Impersonation or fake listing', mr: 'ओळखीचा गैरवापर किंवा बनावट जाहिरात' },
    { en: 'Something else', mr: 'इतर' },
  ],
  message: { en: 'Details (max 700 characters)', mr: 'तपशील (जास्तीत जास्त ७०० अक्षरे)' },
  placeholder: {
    en: 'Tell us what is wrong and where you saw it.',
    mr: 'काय चूक आहे आणि ते तुम्हाला कुठे दिसले ते सांगा.',
  },
  submit: { en: 'Send report', mr: 'तक्रार पाठवा' },
  error: { en: 'Please write at least 10 characters.', mr: 'कृपया किमान १० अक्षरे लिहा.' },
};

export const SEARCH_PAGE = {
  resultsTitle: { en: 'Search results', mr: 'शोध निकाल' },
  resultsFor: { en: 'Results for', mr: 'यासाठी निकाल' },
  noResultsTitle: { en: 'No listings found', mr: 'कोणतीही जाहिरात सापडली नाही' },
  noResultsText: {
    en: 'Listings appear in search as they are published. In the meantime, browse a section below.',
    mr: 'जाहिराती प्रकाशित झाल्यावर शोधात दिसतात. तोपर्यंत खालील विभाग पहा.',
  },
  idleText: {
    en: 'Enter a word above to search offers, businesses, property, jobs, events and more.',
    mr: 'ऑफर, व्यवसाय, मालमत्ता, नोकऱ्या, कार्यक्रम आणि अधिक शोधण्यासाठी वर एक शब्द लिहा.',
  },
  browseTitle: { en: 'Or browse a section', mr: 'किंवा विभाग पहा' },
};

export const NOT_FOUND_PAGE = {
  file: '404.html',
  title: { en: 'Page not found — Ambajogai Connect', mr: 'पृष्ठ सापडले नाही — अंबाजोगाई कनेक्ट' },
  h1: { en: 'Page not found', mr: 'पृष्ठ सापडले नाही' },
  subtitle: {
    en: 'The page you were looking for is not here. It may have moved, or the address may be mistyped.',
    mr: 'तुम्ही शोधत असलेले पृष्ठ येथे नाही. ते हलवले असू शकते किंवा पत्ता चुकीचा असू शकतो.',
  },
  browse: { en: 'Browse all categories', mr: 'सर्व विभाग पहा' },
  home: { en: 'Go to the home page', mr: 'मुख्यपृष्ठावर जा' },
};
