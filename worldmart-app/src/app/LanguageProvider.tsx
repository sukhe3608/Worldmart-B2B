// ============================================================
// LanguageProvider — English (en) & Hindi (hi) UI Localization
// Persists non-sensitive preference under wm_lang in localStorage
// ============================================================
import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'

export type Lang = 'en' | 'hi'

const TRANSLATIONS = {
  en: {
    // Shared / Header
    'nav.products': 'Products',
    'nav.buyerPortal': 'Buyer Portal',
    'nav.sellerPortal': 'Seller Portal',
    'nav.adminPortal': 'Portal Owner',
    'nav.account': 'Account',
    'nav.exit': 'Exit',
    'nav.light': 'Light',
    'nav.dark': 'Dark',
    'nav.signIn': 'Sign In / Register',
    'nav.resetDemo': 'Reset demo data',
    'nav.switchToBuyer': 'Switch to Buyer',
    'nav.switchToSeller': 'Switch to Seller',
    'nav.cart': 'Cart',
    'nav.search': 'Search',

    // Seller Sidebar
    'seller.dashboard': 'Dashboard',
    'seller.wallet': 'Wallet',
    'seller.leads': 'Leads',
    'seller.inventory': 'Inventory',
    'seller.catalogues': 'Catalogues',
    'seller.stock': 'Stock',
    'seller.parties': 'Parties',
    'seller.chat': 'Chat',
    'seller.documents': 'Documents',
    'seller.orders': 'Orders',
    'seller.sales': 'Sales',
    'seller.logistics': 'Logistics',
    'seller.purchases': 'Purchases',
    'seller.accounting': 'Accounting',
    'seller.expenses': 'Expenses',

    // Buyer Topnav
    'buyer.shop': 'Shop Products',
    'buyer.categories': 'All Categories',
    'buyer.rfqs': 'My RFQs',
    'buyer.quotations': 'Quotations',
    'buyer.po': 'Purchase Orders',
    'buyer.orders': 'Orders',
    'buyer.payments': 'Payments',
    'buyer.messages': 'Messages',

    // Admin Sidebar
    'admin.dashboard': 'Dashboard',
    'admin.verifications': 'Verifications',
    'admin.categories': 'Categories',
    'admin.leads': 'Lead Distribution',

    // Homepage
    'home.sellOn': 'Sell on WorldMart',
    'home.browseCats': 'Browse Categories',
    'home.featuredProducts': 'Featured Products',
    'home.buyLeads': 'Buy Leads',
    'home.verifiedSuppliers': 'Verified Suppliers',
    'home.postReq': 'Post Your Requirement',
    'home.helpSupport': 'Help & Support',
    'home.exploreByCat': 'Explore products by category',
    'home.featuredHeading': 'Featured products',
    'home.latestLeads': 'Latest buying requirements',
    'home.suppliersHeading': 'Featured suppliers',
    'home.growTitle': 'Grow your business with WorldMart',
    'home.growSub': 'Showcase your products, connect with buyers and build new business relationships.',
    'home.startSelling': 'Start selling on WorldMart',

    // Seller Dashboard
    'sd.subtitle': 'Overview of your wallet, buying leads, active orders, and recent sales.',
    'sd.addProduct': '+ Add product',
    'sd.browseLeads': 'Browse leads',
    'sd.walletBalance': 'Wallet Balance',
    'sd.newLeads': 'New Leads',
    'sd.activeProducts': 'Active Products',
    'sd.quotesAwaiting': 'Quotations Awaiting',
    'sd.activeOrders': 'Active Orders',
    'sd.shipments': 'Shipments',
    'sd.pipeline': 'Lead-to-Sale Pipeline (Demo)',
    'sd.quickActions': 'Quick actions',

    // Buyer Dashboard
    'bd.subtitle': 'Browse verified wholesale listings, add directly to cart, or request bulk quotations.',
    'bd.postRfq': '+ Post RFQ',
    'bd.viewCart': 'View Cart',
    'bd.allProducts': 'All Products',
    'bd.activity': 'Your Sourcing Activity',
    'bd.openRfqs': 'Open RFQs',
    'bd.quotesReceived': 'Quotations Received',
    'bd.cartItems': 'Cart Items',
    'bd.ordersInProgress': 'Orders in Progress',

    // Admin Dashboard
    'ad.title': 'Admin Operations Overview',
    'ad.subtitle': 'Monitor registrations, business verifications, categories, lead distribution and alerts.',
    'ad.awaitingVerif': 'Awaiting Verification',
    'ad.activeCats': 'Active Categories',
    'ad.activeLeads': 'Active Leads',
    'ad.kycQueue': 'Seller KYC Review Queue',

    // Finance & Billing
    'acc.title': 'Accounting & Ledger',
    'acc.subtitle': 'Live summary of sales, purchases, business expenses, receivables, and estimated GST (Demo).',
    'acc.printStatement': 'Print Statement',
    'acc.recordExpense': '+ Record Expense',
    'exp.title': 'Business Expenses',
    'exp.subtitle': 'Record freight, packaging, utility, and operational expenses (synced with Accounting).',
    'exp.printRegister': 'Print Register',

    // Invoice
    'inv.billedTo': 'Billed To (Buyer)',
    'inv.dispatchTerms': 'Dispatch & Commercial Terms',
    'inv.taxableSubtotal': 'Taxable Subtotal',
    'inv.grandTotal': 'Grand Total',
    'inv.amountWords': 'Amount in Words:',
    'inv.signatory': 'Authorised Signatory (Demo)',
    'inv.editBtn': 'Edit Invoice / Bill',
    'inv.printBtn': 'Print A4 Invoice',
  },
  hi: {
    // Shared / Header
    'nav.products': 'उत्पाद',
    'nav.buyerPortal': 'खरीदार पोर्टल',
    'nav.sellerPortal': 'विक्रेता पोर्टल',
    'nav.adminPortal': 'पोर्टल स्वामी',
    'nav.account': 'खाता',
    'nav.exit': 'बाहर निकलें',
    'nav.light': 'लाइट',
    'nav.dark': 'डार्क',
    'nav.signIn': 'साइन इन / रजिस्टर',
    'nav.resetDemo': 'डेमो डेटा रीसेट करें',
    'nav.switchToBuyer': 'खरीदार पोर्टल पर जाएं',
    'nav.switchToSeller': 'विक्रेता पोर्टल पर जाएं',
    'nav.cart': 'कार्ट',
    'nav.search': 'खोजें',

    // Seller Sidebar
    'seller.dashboard': 'डैशबोर्ड',
    'seller.wallet': 'वॉलेट',
    'seller.leads': 'लीड्स',
    'seller.inventory': 'इन्वेंटरी',
    'seller.catalogues': 'कैटलॉग',
    'seller.stock': 'स्टॉक',
    'seller.parties': 'पार्टियाँ',
    'seller.chat': 'चैट',
    'seller.documents': 'दस्तावेज़',
    'seller.orders': 'ऑर्डर',
    'seller.sales': 'बिक्री',
    'seller.logistics': 'लॉजिस्टिक्स',
    'seller.purchases': 'खरीद',
    'seller.accounting': 'अकाउंटिंग',
    'seller.expenses': 'खर्च',

    // Buyer Topnav
    'buyer.shop': 'उत्पाद खरीदें',
    'buyer.categories': 'सभी श्रेणियाँ',
    'buyer.rfqs': 'मेरी पूछताछ (RFQ)',
    'buyer.quotations': 'कोटेशन',
    'buyer.po': 'परचेज ऑर्डर',
    'buyer.orders': 'ऑर्डर',
    'buyer.payments': 'भुगतान',
    'buyer.messages': 'संदेश',

    // Admin Sidebar
    'admin.dashboard': 'डैशबोर्ड',
    'admin.verifications': 'सत्यापन (KYC)',
    'admin.categories': 'श्रेणियाँ',
    'admin.leads': 'लीड वितरण',

    // Homepage
    'home.sellOn': 'WorldMart पर बेचें',
    'home.browseCats': 'श्रेणियाँ देखें',
    'home.featuredProducts': 'प्रमुख उत्पाद',
    'home.buyLeads': 'खरीद लीड्स',
    'home.verifiedSuppliers': 'सत्यापित आपूर्तिकर्ता',
    'home.postReq': 'अपनी आवश्यकता पोस्ट करें',
    'home.helpSupport': 'सहायता और समर्थन',
    'home.exploreByCat': 'श्रेणी के अनुसार उत्पाद देखें',
    'home.featuredHeading': 'प्रमुख उत्पाद',
    'home.latestLeads': 'नवीनतम खरीद आवश्यकताएँ',
    'home.suppliersHeading': 'प्रमुख आपूर्तिकर्ता',
    'home.growTitle': 'WorldMart के साथ अपना व्यापार बढ़ाएं',
    'home.growSub': 'अपने उत्पाद प्रदर्शित करें, खरीदारों से जुड़ें और नए व्यावसायिक संबंध बनाएं।',
    'home.startSelling': 'WorldMart पर बेचना शुरू करें',

    // Seller Dashboard
    'sd.subtitle': 'आपके वॉलेट, खरीद लीड्स, सक्रिय ऑर्डर और हाल की बिक्री का विवरण।',
    'sd.addProduct': '+ उत्पाद जोड़ें',
    'sd.browseLeads': 'लीड्स देखें',
    'sd.walletBalance': 'वॉलेट बैलेंस',
    'sd.newLeads': 'नई लीड्स',
    'sd.activeProducts': 'सक्रिय उत्पाद',
    'sd.quotesAwaiting': 'प्रतीक्षारत कोटेशन',
    'sd.activeOrders': 'सक्रिय ऑर्डर',
    'sd.shipments': 'शिपमेंट',
    'sd.pipeline': 'लीड-से-बिक्री पाइपलाइन (डेमो)',
    'sd.quickActions': 'त्वरित कार्य',

    // Buyer Dashboard
    'bd.subtitle': 'सत्यापित थोक उत्पाद देखें, सीधे कार्ट में जोड़ें या बल्क कोटेशन मांगें।',
    'bd.postRfq': '+ नया RFQ पोस्ट करें',
    'bd.viewCart': 'कार्ट देखें',
    'bd.allProducts': 'सभी उत्पाद',
    'bd.activity': 'आपकी खरीद गतिविधि',
    'bd.openRfqs': 'खुले RFQs',
    'bd.quotesReceived': 'प्राप्त कोटेशन',
    'bd.cartItems': 'कार्ट आइटम',
    'bd.ordersInProgress': 'प्रगति पर ऑर्डर',

    // Admin Dashboard
    'ad.title': 'एडमिन संचालन अवलोकन',
    'ad.subtitle': 'पंजीकरण, व्यवसाय सत्यापन, श्रेणियाँ, लीड वितरण और अलर्ट की निगरानी करें।',
    'ad.awaitingVerif': 'सत्यापन लंबित',
    'ad.activeCats': 'सक्रिय श्रेणियाँ',
    'ad.activeLeads': 'सक्रिय लीड्स',
    'ad.kycQueue': 'विक्रेता KYC समीक्षा कतार',

    // Finance & Billing
    'acc.title': 'अकाउंटिंग और लेजर',
    'acc.subtitle': 'बिक्री, खरीद, व्यावसायिक खर्च, प्राप्य राशि और अनुमानित GST का लाइव विवरण (डेमो)।',
    'acc.printStatement': 'स्टेटमेंट प्रिंट करें',
    'acc.recordExpense': '+ खर्च दर्ज करें',
    'exp.title': 'व्यावसायिक खर्च',
    'exp.subtitle': 'माल ढुलाई, पैकेजिंग, बिजली और संचालन खर्च दर्ज करें (अकाउंटिंग से जुड़ा)।',
    'exp.printRegister': 'रजिस्टर प्रिंट करें',

    // Invoice
    'inv.billedTo': 'बिल प्राप्तकर्ता (खरीदार)',
    'inv.dispatchTerms': 'डिस्पैच और व्यावसायिक शर्तें',
    'inv.taxableSubtotal': 'कर योग्य उप-योग',
    'inv.grandTotal': 'कुल योग',
    'inv.amountWords': 'शब्दों में राशि:',
    'inv.signatory': 'अधिकृत हस्ताक्षरकर्ता (डेमो)',
    'inv.editBtn': 'इनवॉइस / बिल संपादित करें',
    'inv.printBtn': 'A4 इनवॉइस प्रिंट करें',
  },
} as const

export type TranslationKey = keyof typeof TRANSLATIONS.en

interface LanguageCtx {
  lang: Lang
  setLang: (lang: Lang) => void
  toggleLang: () => void
  t: (key: TranslationKey) => string
}

const LanguageContext = createContext<LanguageCtx>({} as LanguageCtx)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    try {
      const saved = localStorage.getItem('wm_lang')
      return saved === 'hi' ? 'hi' : 'en'
    } catch {
      return 'en'
    }
  })

  useEffect(() => {
    document.documentElement.lang = lang
    try {
      localStorage.setItem('wm_lang', lang)
    } catch {
      // Ignore storage failures
    }
  }, [lang])

  function setLang(next: Lang) {
    setLangState(next)
  }

  function toggleLang() {
    setLangState(prev => (prev === 'en' ? 'hi' : 'en'))
  }

  function t(key: TranslationKey): string {
    return TRANSLATIONS[lang][key] ?? TRANSLATIONS.en[key]
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export const useLanguage = () => useContext(LanguageContext)

