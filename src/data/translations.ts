export type SupportedLanguage = "en" | "hi" | "es" | "fr" | "de" | "ja";

export interface SiteTranslations {
  header: {
    searchPlaceholder: string;
    signIn: string;
    joinFree: string;
    allCategories: string;
    openMenuAria: string;
    accountOptionsAria: string;
  };
  languagePopover: {
    ariaLabel: string;
    title: string;
    description: string;
    languageLabel: string;
    currencyLabel: string;
    save: string;
    saving: string;
    savedToast: string;
    guestSavedToast: string;
    saveErrorToast: string;
  };
  mobileDrawer: {
    b2bSourcing: string;
    deliverTo: string;
    languageLabel: string;
    currencyLabel: string;
    savePreferences: string;
    saving: string;
  };
  landing: {
    heroBadge: string;
    heroTitlePrefix: string;
    heroTitleHighlight: string;
    heroSubtitle: string;
    heroCtaRfq: string;
    heroCtaExplore: string;
    trustHighlights: readonly [string, string, string, string];
    showingMatchesFor: string;
    clearSearch: string;
    sourceByCategory: string;
    clear: string;
    customSpecsPrompt: string;
    submitRfq: string;
    welcomeBack: string;
    dashboard: string;
    myRfqs: string;
    businessBuyerPrompt: string;
    createB2bAccount: string;
    signIn: string;
    joinFree: string;
    directB2bSourcing: string;
    oneRequestTitle: string;
    oneRequestDescription: string;
    quoteResponseLabel: string;
    managedQcLabel: string;
    requestForQuotation: string;
    featuredEyebrow: string;
    featuredHeading: string;
    featuredSubtitle: string;
    requestCustomQuote: string;
    noListingsMatch: string;
    resetFilters: string;
    leadTimePrefix: string;
    viewSpecs: string;
    requestQuote: string;
    howItWorksEyebrow: string;
    howItWorksHeading: string;
    howItWorksSubtitle: string;
    stepPrefix: string;
    buyerSegmentsEyebrow: string;
    buyerSegmentsHeading: string;
    bottomCtaTitle: string;
    bottomCtaBuyerSubtitle: string;
    bottomCtaGuestSubtitle: string;
    openBuyerWorkspace: string;
    createBuyerAccount: string;
  };
  footer: {
    stayConnected: string;
    stayConnectedDescription: string;
    regionLabel: string;
    rightsReserved: string;
    privacyPolicy: string;
    termsOfUse: string;
    cookiePreferences: string;
    accessibility: string;
  };
}

const EN_TRANSLATIONS: SiteTranslations = {
  header: {
    searchPlaceholder:
      "Search across Material Handling, Lighting, Industrial Machines...",
    signIn: "Sign in",
    joinFree: "Join free",
    allCategories: "All categories",
    openMenuAria: "Open navigation menu",
    accountOptionsAria: "Account options",
  },
  languagePopover: {
    ariaLabel: "Language and currency settings",
    title: "Set language and currency",
    description:
      "Select your preferred language and currency. You can update these settings at any time.",
    languageLabel: "Language",
    currencyLabel: "Currency",
    save: "Save",
    saving: "Saving...",
    savedToast: "Preferences saved to your account",
    guestSavedToast: "Language & currency updated for this session",
    saveErrorToast: "Could not save preferences to your account. Please try again.",
  },
  mobileDrawer: {
    b2bSourcing: "B2B Sourcing",
    deliverTo: "Deliver to",
    languageLabel: "Language",
    currencyLabel: "Currency",
    savePreferences: "Save preferences",
    saving: "Saving...",
  },
  landing: {
    heroBadge: "B2B Industrial & Commercial Equipment Marketplace",
    heroTitlePrefix: "Bulk Equipment Procurement for",
    heroTitleHighlight: "Businesses",
    heroSubtitle:
      "Buy industrial & commercial equipment in bulk. Browse 5 categories or submit one RFQ to get official GST quotes within 4 hours.",
    heroCtaRfq: "Request a Bulk Quote (RFQ)",
    heroCtaExplore: "Explore Equipment & MOQ",
    trustHighlights: [
      "5 Industrial & Commercial Categories",
      "Managed QC & Spec Verification",
      "GST-Compliant B2B Invoicing",
      "< 4h Sourcing Desk Quote Response",
    ],
    showingMatchesFor: "Showing matches for",
    clearSearch: "Clear search",
    sourceByCategory: "Source by category",
    clear: "Clear",
    customSpecsPrompt: "Custom technical specs or multi-category orders?",
    submitRfq: "Submit an RFQ",
    welcomeBack: "Welcome back,",
    dashboard: "Dashboard",
    myRfqs: "My RFQs",
    businessBuyerPrompt: "Business Buyer?",
    createB2bAccount: "Create B2B Account",
    signIn: "Sign in",
    joinFree: "Join free",
    directB2bSourcing: "Direct B2B Sourcing",
    oneRequestTitle: "One request, multiple quotes",
    oneRequestDescription:
      "Tell us your equipment specs and quantity once — receive curated Globalbaba quotes with Managed QC.",
    quoteResponseLabel: "Quote Response",
    managedQcLabel: "Managed QC",
    requestForQuotation: "Request for Quotation",
    featuredEyebrow: "Wholesale & Bulk Supply",
    featuredHeading: "Featured Industrial & Commercial Equipment",
    featuredSubtitle:
      "Indicative B2B pricing, minimum order quantities (MOQ), and dispatch timelines.",
    requestCustomQuote: "Request Custom Quote",
    noListingsMatch: "No equipment listings match your current filter.",
    resetFilters: "Reset filters",
    leadTimePrefix: "Lead time:",
    viewSpecs: "View Specs",
    requestQuote: "Request Quote",
    howItWorksEyebrow: "Simple B2B Workflow",
    howItWorksHeading: "How Globalbaba Sourcing Works",
    howItWorksSubtitle:
      "Designed for procurement teams that need reliable specs, vetted suppliers, and transparent bulk pricing.",
    stepPrefix: "Step",
    buyerSegmentsEyebrow: "Built for Commercial Buyers",
    buyerSegmentsHeading: "Industries & Businesses We Serve",
    bottomCtaTitle: "Ready to source industrial or commercial equipment?",
    bottomCtaBuyerSubtitle:
      "Head to your Buyer Workspace to submit an RFQ or update your company GST profile.",
    bottomCtaGuestSubtitle:
      "Create a free business buyer account in 60 seconds and submit your first RFQ.",
    openBuyerWorkspace: "Open Buyer Workspace",
    createBuyerAccount: "Create Buyer Account",
  },
  footer: {
    stayConnected: "Stay Connected",
    stayConnectedDescription:
      "Follow Globalbaba for catalog updates and product announcements.",
    regionLabel: "Region:",
    rightsReserved: "Globalbaba. All rights reserved.",
    privacyPolicy: "Privacy Policy",
    termsOfUse: "Terms of Use",
    cookiePreferences: "Cookie Preferences",
    accessibility: "Accessibility",
  },
};

const HI_TRANSLATIONS: SiteTranslations = {
  header: {
    searchPlaceholder:
      "मटेरियल हैंडलिंग, लाइटिंग, इंडस्ट्रियल मशीनें खोजें...",
    signIn: "साइन इन",
    joinFree: "मुफ़्त जुड़ें",
    allCategories: "सभी श्रेणियाँ",
    openMenuAria: "नेविगेशन मेनू खोलें",
    accountOptionsAria: "अकाउंट विकल्प",
  },
  languagePopover: {
    ariaLabel: "भाषा और मुद्रा सेटिंग्स",
    title: "भाषा और मुद्रा चुनें",
    description:
      "अपनी पसंदीदा भाषा और मुद्रा चुनें। आप इन्हें किसी भी समय अपडेट कर सकते हैं।",
    languageLabel: "भाषा",
    currencyLabel: "मुद्रा",
    save: "सहेजें",
    saving: "सहेजा जा रहा है...",
    savedToast: "प्राथमिकताएँ आपके अकाउंट में सहेजी गईं",
    guestSavedToast: "इस सत्र के लिए भाषा और मुद्रा अपडेट की गई",
    saveErrorToast:
      "प्राथमिकताएँ आपके अकाउंट में सहेजी नहीं जा सकीं। कृपया पुनः प्रयास करें।",
  },
  mobileDrawer: {
    b2bSourcing: "B2B सोर्सिंग",
    deliverTo: "डिलीवरी स्थान",
    languageLabel: "भाषा",
    currencyLabel: "मुद्रा",
    savePreferences: "प्राथमिकताएँ सहेजें",
    saving: "सहेजा जा रहा है...",
  },
  landing: {
    heroBadge: "B2B इंडस्ट्रियल और कमर्शियल इक्विपमेंट मार्केटप्लेस",
    heroTitlePrefix: "व्यवसायों के लिए थोक उपकरण",
    heroTitleHighlight: "खरीद मंच",
    heroSubtitle:
      "5 औद्योगिक श्रेणियों में थोक लाइनों की तुलना करें या GST-अनुपालक इनवॉइसिंग के साथ Managed QC कोटेशन पाने के लिए एक RFQ सबमिट करें।",
    heroCtaRfq: "बल्क कोटेशन (RFQ) मांगें",
    heroCtaExplore: "उपकरण और MOQ देखें",
    trustHighlights: [
      "5 इंडस्ट्रियल और कमर्शियल श्रेणियाँ",
      "Managed QC और स्पेसिफिकेशन सत्यापन",
      "GST-अनुपालक B2B इनवॉइसिंग",
      "< 4 घंटे में सोर्सिंग डेस्क कोटेशन",
    ],
    showingMatchesFor: "परिणाम दिखाए जा रहे हैं:",
    clearSearch: "खोज साफ़ करें",
    sourceByCategory: "श्रेणी के अनुसार खरीदें",
    clear: "हटाएँ",
    customSpecsPrompt: "कस्टम तकनीकी स्पेक्स या मल्टी-कैटेगरी ऑर्डर?",
    submitRfq: "RFQ सबमिट करें",
    welcomeBack: "वापसी पर स्वागत है,",
    dashboard: "डैशबोर्ड",
    myRfqs: "मेरे RFQs",
    businessBuyerPrompt: "बिज़नेस बायर?",
    createB2bAccount: "B2B अकाउंट बनाएँ",
    signIn: "साइन इन",
    joinFree: "मुफ़्त जुड़ें",
    directB2bSourcing: "डायरेक्ट B2B सोर्सिंग",
    oneRequestTitle: "एक अनुरोध, कई कोटेशन",
    oneRequestDescription:
      "एक बार अपने उपकरण के स्पेक्स और मात्रा बताएं — Managed QC के साथ चुनिंदा Globalbaba कोटेशन प्राप्त करें।",
    quoteResponseLabel: "कोटेशन प्रतिक्रिया",
    managedQcLabel: "Managed QC",
    requestForQuotation: "कोटेशन के लिए अनुरोध (RFQ)",
    featuredEyebrow: "थोक और बल्क सप्लाई",
    featuredHeading: "प्रमुख इंडस्ट्रियल और कमर्शियल उपकरण",
    featuredSubtitle:
      "सांकेतिक B2B मूल्य, न्यूनतम ऑर्डर मात्रा (MOQ), और डिस्पैच समयसीमा।",
    requestCustomQuote: "कस्टम कोटेशन मांगें",
    noListingsMatch: "आपके वर्तमान फ़िल्टर से कोई उपकरण सूची मेल नहीं खाती।",
    resetFilters: "फ़िल्टर रीसेट करें",
    leadTimePrefix: "लीड टाइम:",
    viewSpecs: "स्पेक्स देखें",
    requestQuote: "कोटेशन मांगें",
    howItWorksEyebrow: "सरल B2B कार्यप्रणाली",
    howItWorksHeading: "Globalbaba सोर्सिंग कैसे काम करती है",
    howItWorksSubtitle:
      "उन खरीद टीमों के लिए डिज़ाइन किया गया जिन्हें विश्वसनीय स्पेक्स, सत्यापित सप्लायर और पारदर्शी थोक मूल्य चाहिए।",
    stepPrefix: "चरण",
    buyerSegmentsEyebrow: "कमर्शियल खरीदारों के लिए निर्मित",
    buyerSegmentsHeading: "वे उद्योग और व्यवसाय जिनकी हम सेवा करते हैं",
    bottomCtaTitle: "इंडस्ट्रियल या कमर्शियल उपकरण खरीदने के लिए तैयार हैं?",
    bottomCtaBuyerSubtitle:
      "RFQ सबमिट करने या अपनी कंपनी की GST प्रोफ़ाइल अपडेट करने के लिए अपने Buyer Workspace पर जाएँ।",
    bottomCtaGuestSubtitle:
      "60 सेकंड में मुफ़्त बिज़नेस बायर अकाउंट बनाएँ और अपना पहला RFQ सबमिट करें।",
    openBuyerWorkspace: "बायर वर्कस्पेस खोलें",
    createBuyerAccount: "बायर अकाउंट बनाएँ",
  },
  footer: {
    stayConnected: "जुड़े रहें",
    stayConnectedDescription:
      "कैटलॉग अपडेट और नए उत्पादों की जानकारी के लिए Globalbaba को फ़ॉलो करें।",
    regionLabel: "क्षेत्र:",
    rightsReserved: "Globalbaba. सर्वाधिकार सुरक्षित।",
    privacyPolicy: "गोपनीयता नीति",
    termsOfUse: "उपयोग की शर्तें",
    cookiePreferences: "कुकी प्राथमिकताएँ",
    accessibility: "सुगम्यता",
  },
};

const ES_TRANSLATIONS: SiteTranslations = {
  header: {
    searchPlaceholder:
      "Buscar en Manejo de Materiales, Iluminación, Máquinas Industriales...",
    signIn: "Iniciar sesión",
    joinFree: "Únete gratis",
    allCategories: "Todas las categorías",
    openMenuAria: "Abrir menú de navegación",
    accountOptionsAria: "Opciones de cuenta",
  },
  languagePopover: {
    ariaLabel: "Configuración de idioma y moneda",
    title: "Configurar idioma y moneda",
    description:
      "Selecciona tu idioma y moneda preferidos. Puedes actualizar esta configuración en cualquier momento.",
    languageLabel: "Idioma",
    currencyLabel: "Moneda",
    save: "Guardar",
    saving: "Guardando...",
    savedToast: "Preferencias guardadas en tu cuenta",
    guestSavedToast: "Idioma y moneda actualizados para esta sesión",
    saveErrorToast:
      "No se pudieron guardar las preferencias en tu cuenta. Inténtalo de nuevo.",
  },
  mobileDrawer: {
    b2bSourcing: "Abastecimiento B2B",
    deliverTo: "Enviar a",
    languageLabel: "Idioma",
    currencyLabel: "Moneda",
    savePreferences: "Guardar preferencias",
    saving: "Guardando...",
  },
  landing: {
    heroBadge: "Mercado B2B de Equipos Industriales y Comerciales",
    heroTitlePrefix: "Compra de Equipos al Por Mayor para",
    heroTitleHighlight: "Empresas",
    heroSubtitle:
      "Compara líneas mayoristas en 5 categorías industriales o envía una RFQ para recibir cotizaciones con Control de Calidad y facturación GST.",
    heroCtaRfq: "Solicitar Cotización (RFQ)",
    heroCtaExplore: "Explorar Equipos y MOQ",
    trustHighlights: [
      "5 Categorías Industriales y Comerciales",
      "Control de Calidad y Verificación Técnica",
      "Facturación B2B Compatible con GST",
      "Respuesta de Cotización en < 4h",
    ],
    showingMatchesFor: "Mostrando resultados para",
    clearSearch: "Limpiar búsqueda",
    sourceByCategory: "Buscar por categoría",
    clear: "Limpiar",
    customSpecsPrompt: "¿Especificaciones técnicas o pedidos multicategoría?",
    submitRfq: "Enviar una RFQ",
    welcomeBack: "Bienvenido de nuevo,",
    dashboard: "Panel",
    myRfqs: "Mis RFQs",
    businessBuyerPrompt: "¿Comprador Empresarial?",
    createB2bAccount: "Crear Cuenta B2B",
    signIn: "Iniciar sesión",
    joinFree: "Únete gratis",
    directB2bSourcing: "Abastecimiento B2B Directo",
    oneRequestTitle: "Una solicitud, múltiples cotizaciones",
    oneRequestDescription:
      "Indícanos tus especificaciones y cantidad una vez — recibe cotizaciones seleccionadas de Globalbaba con Control de Calidad.",
    quoteResponseLabel: "Respuesta de Cotización",
    managedQcLabel: "Control de Calidad",
    requestForQuotation: "Solicitar Cotización",
    featuredEyebrow: "Suministro Mayorista y por Volumen",
    featuredHeading: "Equipos Industriales y Comerciales Destacados",
    featuredSubtitle:
      "Precios indicativos B2B, cantidades mínimas de pedido (MOQ) y plazos de envío.",
    requestCustomQuote: "Solicitar Cotización Personalizada",
    noListingsMatch: "Ningún equipo coincide con tu filtro actual.",
    resetFilters: "Restablecer filtros",
    leadTimePrefix: "Plazo de entrega:",
    viewSpecs: "Ver Especificaciones",
    requestQuote: "Solicitar Cotización",
    howItWorksEyebrow: "Flujo B2B Simple",
    howItWorksHeading: "Cómo Funciona Globalbaba Sourcing",
    howItWorksSubtitle:
      "Diseñado para equipos de compras que necesitan especificaciones fiables, proveedores verificados y precios transparentes.",
    stepPrefix: "Paso",
    buyerSegmentsEyebrow: "Diseñado para Compradores Comerciales",
    buyerSegmentsHeading: "Industrias y Empresas que Atendemos",
    bottomCtaTitle: "¿Listo para adquirir equipos industriales o comerciales?",
    bottomCtaBuyerSubtitle:
      "Ve a tu Espacio de Comprador para enviar una RFQ o actualizar el perfil fiscal de tu empresa.",
    bottomCtaGuestSubtitle:
      "Crea una cuenta de comprador empresarial gratis en 60 segundos y envía tu primera RFQ.",
    openBuyerWorkspace: "Abrir Espacio de Comprador",
    createBuyerAccount: "Crear Cuenta de Comprador",
  },
  footer: {
    stayConnected: "Mantente Conectado",
    stayConnectedDescription:
      "Sigue a Globalbaba para actualizaciones del catálogo y nuevos productos.",
    regionLabel: "Región:",
    rightsReserved: "Globalbaba. Todos los derechos reservados.",
    privacyPolicy: "Política de Privacidad",
    termsOfUse: "Términos de Uso",
    cookiePreferences: "Preferencias de Cookies",
    accessibility: "Accesibilidad",
  },
};

const FR_TRANSLATIONS: SiteTranslations = {
  header: {
    searchPlaceholder:
      "Rechercher Manutention, Éclairage, Machines Industrielles...",
    signIn: "Se connecter",
    joinFree: "Inscription gratuite",
    allCategories: "Toutes les catégories",
    openMenuAria: "Ouvrir le menu de navigation",
    accountOptionsAria: "Options du compte",
  },
  languagePopover: {
    ariaLabel: "Paramètres de langue et de devise",
    title: "Définir la langue et la devise",
    description:
      "Sélectionnez votre langue et votre devise préférées. Vous pouvez les modifier à tout moment.",
    languageLabel: "Langue",
    currencyLabel: "Devise",
    save: "Enregistrer",
    saving: "Enregistrement...",
    savedToast: "Préférences enregistrées sur votre compte",
    guestSavedToast: "Langue et devise mises à jour pour cette session",
    saveErrorToast:
      "Impossible d'enregistrer les préférences sur votre compte. Veuillez réessayer.",
  },
  mobileDrawer: {
    b2bSourcing: "Approvisionnement B2B",
    deliverTo: "Livrer à",
    languageLabel: "Langue",
    currencyLabel: "Devise",
    savePreferences: "Enregistrer les préférences",
    saving: "Enregistrement...",
  },
  landing: {
    heroBadge: "Place de Marché B2B d'Équipements Industriels et Commerciaux",
    heroTitlePrefix: "Approvisionnement en Gros pour les",
    heroTitleHighlight: "Entreprises",
    heroSubtitle:
      "Comparez les gammes de gros sur 5 catégories industrielles ou soumettez une RFQ pour recevoir des devis avec contrôle qualité et facturation GST.",
    heroCtaRfq: "Demander un Devis (RFQ)",
    heroCtaExplore: "Explorer Équipements & MOQ",
    trustHighlights: [
      "5 Catégories Industrielles & Commerciales",
      "Contrôle Qualité & Vérification Technique",
      "Facturation B2B Conforme GST",
      "Réponse Devis Sourcing en < 4h",
    ],
    showingMatchesFor: "Résultats pour",
    clearSearch: "Effacer la recherche",
    sourceByCategory: "Rechercher par catégorie",
    clear: "Effacer",
    customSpecsPrompt:
      "Spécifications techniques sur mesure ou commandes multi-catégories ?",
    submitRfq: "Soumettre une RFQ",
    welcomeBack: "Bon retour,",
    dashboard: "Tableau de bord",
    myRfqs: "Mes RFQs",
    businessBuyerPrompt: "Acheteur Professionnel ?",
    createB2bAccount: "Créer un Compte B2B",
    signIn: "Se connecter",
    joinFree: "Inscription gratuite",
    directB2bSourcing: "Sourcing B2B Direct",
    oneRequestTitle: "Une demande, plusieurs devis",
    oneRequestDescription:
      "Indiquez vos spécifications et quantités une fois — recevez des devis Globalbaba sélectionnés avec contrôle qualité.",
    quoteResponseLabel: "Réponse Devis",
    managedQcLabel: "Contrôle Qualité",
    requestForQuotation: "Demande de Devis (RFQ)",
    featuredEyebrow: "Vente en Gros & Volume",
    featuredHeading: "Équipements Industriels & Commerciaux Vedettes",
    featuredSubtitle:
      "Tarifs indicatifs B2B, quantités minimales de commande (MOQ) et délais d'expédition.",
    requestCustomQuote: "Demander un Devis Personnalisé",
    noListingsMatch: "Aucun équipement ne correspond à votre filtre actuel.",
    resetFilters: "Réinitialiser les filtres",
    leadTimePrefix: "Délai :",
    viewSpecs: "Voir les Spécifications",
    requestQuote: "Demander un Devis",
    howItWorksEyebrow: "Flux B2B Simple",
    howItWorksHeading: "Comment Fonctionne Globalbaba Sourcing",
    howItWorksSubtitle:
      "Conçu pour les équipes achats exigeant des spécifications fiables, des fournisseurs vérifiés et des tarifs de gros transparents.",
    stepPrefix: "Étape",
    buyerSegmentsEyebrow: "Conçu pour les Acheteurs Commerciaux",
    buyerSegmentsHeading: "Industries et Entreprises que Nous Servons",
    bottomCtaTitle:
      "Prêt à sourcer des équipements industriels ou commerciaux ?",
    bottomCtaBuyerSubtitle:
      "Accédez à votre Espace Acheteur pour soumettre une RFQ ou mettre à jour votre profil GST.",
    bottomCtaGuestSubtitle:
      "Créez un compte acheteur professionnel gratuit en 60 secondes et soumettez votre première RFQ.",
    openBuyerWorkspace: "Ouvrir l'Espace Acheteur",
    createBuyerAccount: "Créer un Compte Acheteur",
  },
  footer: {
    stayConnected: "Rester Connecté",
    stayConnectedDescription:
      "Suivez Globalbaba pour les mises à jour du catalogue et les nouveautés.",
    regionLabel: "Région :",
    rightsReserved: "Globalbaba. Tous droits réservés.",
    privacyPolicy: "Politique de Confidentialité",
    termsOfUse: "Conditions d'Utilisation",
    cookiePreferences: "Préférences des Cookies",
    accessibility: "Accessibilité",
  },
};

const DE_TRANSLATIONS: SiteTranslations = {
  header: {
    searchPlaceholder:
      "Suche in Materialfluss, Beleuchtung, Industriemaschinen...",
    signIn: "Anmelden",
    joinFree: "Kostenlos registrieren",
    allCategories: "Alle Kategorien",
    openMenuAria: "Navigationsmenü öffnen",
    accountOptionsAria: "Kontooptionen",
  },
  languagePopover: {
    ariaLabel: "Sprach- und Währungseinstellungen",
    title: "Sprache und Währung festlegen",
    description:
      "Wählen Sie Ihre bevorzugte Sprache und Währung. Sie können diese Einstellungen jederzeit ändern.",
    languageLabel: "Sprache",
    currencyLabel: "Währung",
    save: "Speichern",
    saving: "Wird gespeichert...",
    savedToast: "Einstellungen in Ihrem Konto gespeichert",
    guestSavedToast: "Sprache & Währung für diese Sitzung aktualisiert",
    saveErrorToast:
      "Einstellungen konnten nicht in Ihrem Konto gespeichert werden. Bitte erneut versuchen.",
  },
  mobileDrawer: {
    b2bSourcing: "B2B-Beschaffung",
    deliverTo: "Liefern nach",
    languageLabel: "Sprache",
    currencyLabel: "Währung",
    savePreferences: "Einstellungen speichern",
    saving: "Wird gespeichert...",
  },
  landing: {
    heroBadge: "B2B-Marktplatz für Industrie- und Gewerbeausrüstung",
    heroTitlePrefix: "Großbeschaffung von Ausrüstung für",
    heroTitleHighlight: "Unternehmen",
    heroSubtitle:
      "Vergleichen Sie Großhandelslinien in 5 Industriekategorien oder senden Sie eine RFQ für geprüfte Angebote mit GST-konformer Rechnungsstellung.",
    heroCtaRfq: "Großangebot anfordern (RFQ)",
    heroCtaExplore: "Ausrüstung & MOQ entdecken",
    trustHighlights: [
      "5 Industrie- & Gewerbekategorien",
      "Geprüfte Qualität & Spezifikationen",
      "GST-konforme B2B-Rechnungsstellung",
      "< 4 Std. Angebotsantwort vom Sourcing-Team",
    ],
    showingMatchesFor: "Ergebnisse für",
    clearSearch: "Suche löschen",
    sourceByCategory: "Nach Kategorie suchen",
    clear: "Zurücksetzen",
    customSpecsPrompt:
      "Individuelle technische Daten oder kategorieübergreifende Bestellungen?",
    submitRfq: "RFQ absenden",
    welcomeBack: "Willkommen zurück,",
    dashboard: "Dashboard",
    myRfqs: "Meine RFQs",
    businessBuyerPrompt: "Geschäftskunde?",
    createB2bAccount: "B2B-Konto erstellen",
    signIn: "Anmelden",
    joinFree: "Kostenlos registrieren",
    directB2bSourcing: "Direktes B2B-Sourcing",
    oneRequestTitle: "Eine Anfrage, mehrere Angebote",
    oneRequestDescription:
      "Geben Sie Ihre Spezifikationen und Mengen einmal an — erhalten Sie kuratierte Globalbaba-Angebote mit Qualitätsprüfung.",
    quoteResponseLabel: "Angebotsantwort",
    managedQcLabel: "Qualitätsprüfung",
    requestForQuotation: "Angebotsanfrage (RFQ)",
    featuredEyebrow: "Großhandel & Mengenlieferung",
    featuredHeading: "Ausgewählte Industrie- & Gewerbeausrüstung",
    featuredSubtitle:
      "Richtpreise für B2B, Mindestbestellmengen (MOQ) und Lieferzeiten.",
    requestCustomQuote: "Individuelles Angebot anfordern",
    noListingsMatch: "Keine Ausrüstung entspricht Ihrem aktuellen Filter.",
    resetFilters: "Filter zurücksetzen",
    leadTimePrefix: "Lieferzeit:",
    viewSpecs: "Details ansehen",
    requestQuote: "Angebot anfordern",
    howItWorksEyebrow: "Einfacher B2B-Workflow",
    howItWorksHeading: "So funktioniert Globalbaba Sourcing",
    howItWorksSubtitle:
      "Entwickelt für Einkaufsteams, die zuverlässige Spezifikationen, geprüfte Lieferanten und transparente Großhandelspreise benötigen.",
    stepPrefix: "Schritt",
    buyerSegmentsEyebrow: "Für gewerbliche Einkäufer entwickelt",
    buyerSegmentsHeading: "Branchen & Unternehmen, die wir beliefern",
    bottomCtaTitle:
      "Bereit für die Beschaffung von Industrie- oder Gewerbeausrüstung?",
    bottomCtaBuyerSubtitle:
      "Öffnen Sie Ihren Käuferbereich, um eine RFQ einzureichen oder Ihr GST-Unternehmensprofil zu aktualisieren.",
    bottomCtaGuestSubtitle:
      "Erstellen Sie in 60 Sekunden ein kostenloses Geschäftskundenkonto und senden Sie Ihre erste RFQ.",
    openBuyerWorkspace: "Käuferbereich öffnen",
    createBuyerAccount: "Käuferkonto erstellen",
  },
  footer: {
    stayConnected: "Verbunden bleiben",
    stayConnectedDescription:
      "Folgen Sie Globalbaba für Katalog-Updates und Produktneuheiten.",
    regionLabel: "Region:",
    rightsReserved: "Globalbaba. Alle Rechte vorbehalten.",
    privacyPolicy: "Datenschutz",
    termsOfUse: "Nutzungsbedingungen",
    cookiePreferences: "Cookie-Einstellungen",
    accessibility: "Barrierefreiheit",
  },
};

const JA_TRANSLATIONS: SiteTranslations = {
  header: {
    searchPlaceholder:
      "マテリアルハンドリング、照明、産業機械などを検索...",
    signIn: "ログイン",
    joinFree: "無料登録",
    allCategories: "すべてのカテゴリー",
    openMenuAria: "ナビゲーションメニューを開く",
    accountOptionsAria: "アカウント設定",
  },
  languagePopover: {
    ariaLabel: "言語と通貨の設定",
    title: "言語と通貨の設定",
    description:
      "ご希望の言語と通貨を選択してください。設定はいつでも変更できます。",
    languageLabel: "言語",
    currencyLabel: "通貨",
    save: "保存",
    saving: "保存中...",
    savedToast: "設定をアカウントに保存しました",
    guestSavedToast: "このセッションの言語と通貨を更新しました",
    saveErrorToast:
      "アカウントに設定を保存できませんでした。もう一度お試しください。",
  },
  mobileDrawer: {
    b2bSourcing: "B2B調達",
    deliverTo: "配送先",
    languageLabel: "言語",
    currencyLabel: "通貨",
    savePreferences: "設定を保存",
    saving: "保存中...",
  },
  landing: {
    heroBadge: "産業・商業機器向けB2Bマーケットプレイス",
    heroTitlePrefix: "法人向け機器の大口調達：",
    heroTitleHighlight: "ビジネスを加速",
    heroSubtitle:
      "5つの産業カテゴリーで卸売ラインを比較、または認証済みサプライヤーからGST対応請求書付きの見積もり(RFQ)を依頼できます。",
    heroCtaRfq: "一括見積もりを依頼 (RFQ)",
    heroCtaExplore: "機器とMOQを見る",
    trustHighlights: [
      "5つの産業・商業カテゴリー",
      "認証済み品質と仕様",
      "GST対応のB2B請求書発行",
      "ソーシングデスクが4時間以内に回答",
    ],
    showingMatchesFor: "検索結果：",
    clearSearch: "検索をクリア",
    sourceByCategory: "カテゴリーから探す",
    clear: "クリア",
    customSpecsPrompt:
      "カスタム仕様や複数カテゴリーにまたがる大口注文ですか？",
    submitRfq: "RFQを送信",
    welcomeBack: "おかえりなさい、",
    dashboard: "ダッシュボード",
    myRfqs: "マイRFQ",
    businessBuyerPrompt: "法人バイヤーですか？",
    createB2bAccount: "B2Bアカウントを作成",
    signIn: "ログイン",
    joinFree: "無料登録",
    directB2bSourcing: "ダイレクトB2B調達",
    oneRequestTitle: "1つの依頼で複数の見積もり",
    oneRequestDescription:
      "仕様と数量を一度入力するだけで、品質管理されたGlobalbaba公式見積もりを取得できます。",
    quoteResponseLabel: "見積もり回答",
    managedQcLabel: "管理された品質検査",
    requestForQuotation: "見積依頼 (RFQ)",
    featuredEyebrow: "卸売・大口供給",
    featuredHeading: "注目の産業・商業機器",
    featuredSubtitle:
      "B2B参考単価、最小発注数量（MOQ）、リードタイムをご確認ください。",
    requestCustomQuote: "カスタム見積もりを依頼",
    noListingsMatch: "現在の条件に一致する機器が見つかりません。",
    resetFilters: "フィルターをリセット",
    leadTimePrefix: "納期目安：",
    viewSpecs: "仕様を見る",
    requestQuote: "見積もりを依頼",
    howItWorksEyebrow: "シンプルなB2Bワークフロー",
    howItWorksHeading: "Globalbaba調達の仕組み",
    howItWorksSubtitle:
      "信頼性の高い仕様、認証済みサプライヤー、透明な卸売価格を必要とする調達チーム向けに設計されています。",
    stepPrefix: "ステップ",
    buyerSegmentsEyebrow: "法人バイヤーのために構築",
    buyerSegmentsHeading: "対応する業界・業種",
    bottomCtaTitle: "産業・商業機器の調達の準備はできましたか？",
    bottomCtaBuyerSubtitle:
      "バイヤーワークスペースを開いて、新しいRFQを送信したりGST会社プロフィールを更新できます。",
    bottomCtaGuestSubtitle:
      "60秒で無料の法人バイヤーアカウントを作成し、最初のRFQを送信しましょう。",
    openBuyerWorkspace: "バイヤーワークスペースを開く",
    createBuyerAccount: "バイヤーアカウントを作成",
  },
  footer: {
    stayConnected: "最新情報を受け取る",
    stayConnectedDescription:
      "Globalbabaをフォローしてカタログ更新や新着製品をチェック。",
    regionLabel: "地域：",
    rightsReserved: "Globalbaba. All rights reserved.",
    privacyPolicy: "プライバシーポリシー",
    termsOfUse: "利用規約",
    cookiePreferences: "Cookie設定",
    accessibility: "アクセシビリティ",
  },
};

export const TRANSLATIONS: Record<SupportedLanguage, SiteTranslations> = {
  en: EN_TRANSLATIONS,
  hi: HI_TRANSLATIONS,
  es: ES_TRANSLATIONS,
  fr: FR_TRANSLATIONS,
  de: DE_TRANSLATIONS,
  ja: JA_TRANSLATIONS,
};

/**
 * Resolve translations for a selected language code, defaulting safely to English.
 */
export function getTranslations(language?: string | null): SiteTranslations {
  if (!language) {
    return EN_TRANSLATIONS;
  }
  const normalized = language.trim().toLowerCase() as SupportedLanguage;
  return TRANSLATIONS[normalized] ?? EN_TRANSLATIONS;
}
