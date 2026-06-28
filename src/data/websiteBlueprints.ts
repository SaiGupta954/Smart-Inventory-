export interface BlueprintSection {
  name: string;
  goal: string;
  elements: string[];
}

export interface WebsiteBlueprint {
  id: string;
  name: string;
  icon: string;
  tagline: string;
  goal: string;
  homepageGoal: string;
  pages: {
    name: string;
    sections: string[];
  }[];
  navigation: string[];
  technical: {
    frontend: string[];
    backend: string[];
    database: string[];
    integrations: string[];
  };
  conversion: string[];
  seo: string[];
}

export const WEBSITE_BLUEPRINTS: Record<string, WebsiteBlueprint> = {
  ecommerce: {
    id: "ecommerce",
    name: "E-Commerce Blueprint",
    icon: "ShoppingCart",
    tagline: "High-conversion online retail store",
    goal: "Showcase physical or digital merchandise, drive checkout transactions, and capture email leads.",
    homepageGoal: "Instantly display trending categories, featured discounts, and establish secure SSL trust signals.",
    pages: [
      {
        name: "Homepage",
        sections: [
          "Dynamic Hero (seasonal sale banner & CTA)",
          "Interactive Category grid",
          "Trending Products carousel",
          "Flash Deals timer module",
          "Customer Testimonials with purchase badges",
          "Trust factors (Free delivery, SSL Secure)"
        ]
      },
      {
        name: "Product Collection List",
        sections: [
          "Product grid with multi-filter (price, color, size, rating)",
          "Active filter chips",
          "Pagination or Infinite scroll loaders",
          "Quick-view preview modals"
        ]
      },
      {
        name: "Product Detail Page",
        sections: [
          "Multi-angle image gallery with magnifying zoom",
          "Pricing, stock status, and variant selector",
          "Add to Cart & Express Checkout CTAs",
          "Specifications & Detailed size charts",
          "Dynamic Product Q&A & Customer Reviews"
        ]
      },
      {
        name: "Secure Checkout & Cart",
        sections: [
          "Interactive cart item editor",
          "Express payment wallet integrations (Apple/Google Pay)",
          "Shipping address validation & tax estimate modules",
          "Final receipt and Order Success screen"
        ]
      },
      {
        name: "Returns / FAQ",
        sections: [
          "Self-service return generation",
          "Shipping policies & pricing questions",
          "FAQ grid with accordion details"
        ]
      }
    ],
    navigation: [
      "Home",
      "Shop (All Collections)",
      "Best Sellers",
      "About Our Sourcing",
      "FAQs / Returns",
      "Contact Support"
    ],
    technical: {
      frontend: ["React / Next.js", "Tailwind CSS", "Shadcn components", "Framer Motion"],
      backend: ["Node.js / Express", "Stripe API Client"],
      database: ["PostgreSQL (for orders)", "Redis (for cart session caching)"],
      integrations: ["Stripe / PayPal", "Google Analytics 4", "Klaviyo Email marketing", "Algolia Search"]
    },
    conversion: [
      "Dynamic exit-intent promo popups",
      "One-click buy buttons on product previews",
      "Customer reviews with photo uploads",
      "Abandoned cart automated email automation"
    ],
    seo: [
      "Structured product schema markup",
      "Auto-generated canonical tags for product variations",
      "Highly optimized WebP images with responsive sizes",
      "Meta tags with keyword inclusion"
    ]
  },
  saas: {
    id: "saas",
    name: "SaaS Website Blueprint",
    icon: "Layers",
    tagline: "Software-as-a-Service lead capture hub",
    goal: "Explain product value, demonstrate interactive features, and convert visitors into free-trial accounts or demos.",
    homepageGoal: "Lead with a powerful product screenshot, a friction-free sign-up form, and major enterprise social proof.",
    pages: [
      {
        name: "Homepage",
        sections: [
          "Hero section (Headline, CTA, dashboard screenshot mockup)",
          "Social proof ribbon (Enterprise logos)",
          "Core value pillars with interactive tabs",
          "Solution use-cases (by role / industry)",
          "Metrics of impact chart (e.g. 50% time saved)",
          "Bottom CTA ribbon (Book Demo, Try Free)"
        ]
      },
      {
        name: "Features / Platform Tour",
        sections: [
          "Deep-dive feature breakdowns with animated GIF flows",
          "Security & Compliance compliance panel (SOC2, GDPR)",
          "Developer SDK & API quick documentation console"
        ]
      },
      {
        name: "Pricing Plans Matrix",
        sections: [
          "Annual/Monthly billing toggles",
          "Plan tier cards (Starter, Pro, Enterprise)",
          "Feature breakdown matrix checkbox list",
          "Custom pricing inquiry form for enterprise"
        ]
      },
      {
        name: "Resources / Academy",
        sections: [
          "Categorized educational video courses",
          "SaaS calculator (ROI value estimator tool)",
          "Ebook/Guides gated lead magnets"
        ]
      },
      {
        name: "Contact / Request Demo",
        sections: [
          "Cal.com / Calendly calendar scheduling widget",
          "Qualification questionnaire forms",
          "Direct support phone & Live chat links"
        ]
      }
    ],
    navigation: [
      "Home",
      "Features & Solutions",
      "Pricing",
      "Resources (Blog & Guides)",
      "FAQ & Support",
      "Request a Demo"
    ],
    technical: {
      frontend: ["React / Next.js", "Tailwind CSS", "Recharts (interactive ROI chart)"],
      backend: ["Node.js / Express API gateway", "Auth0 OAuth Integration"],
      database: ["MongoDB (user preferences)", "Firestore (live analytics)"],
      integrations: ["HubSpot CRM", "Calendly Scheduler", "Stripe Billing Engine", "Intercom Live Chat"]
    },
    conversion: [
      "No credit card required messaging on all buttons",
      "Interactive ROI calculator tool to visualize savings",
      "Live support chat prompt triggered on pricing tab",
      "Gated educational whitepapers as lead magnets"
    ],
    seo: [
      "High-authority comparison pages (Us vs Competitor X)",
      "FAQ schema markup on price plans page",
      "Rich snippet ratings in search engine listings",
      "Fast Core Web Vitals scores via static generation"
    ]
  },
  portfolio: {
    id: "portfolio",
    name: "Portfolio / Agency Blueprint",
    icon: "Sparkles",
    tagline: "High-end visual project showcase",
    goal: "Exude creative expertise, demonstrate project results with real metrics, and attract premium clients.",
    homepageGoal: "Instantly capture attention with high-impact editorial typography, a video montage, and signature works.",
    pages: [
      {
        name: "Homepage",
        sections: [
          "Editorial greeting & high-concept video reel",
          "Signature cases grid with large imagery",
          "Strategic process timeline (Discovery -> Launch)",
          "Press and Awards ribbon",
          "Direct contact CTA with rapid response promise"
        ]
      },
      {
        name: "Case Studies Detail",
        sections: [
          "Client briefing, constraints, and project goals",
          "Immersive full-bleed media and interactive layout",
          "Impact Metrics block (e.g., +200% conversion spike)",
          "Direct quote client testimonial"
        ]
      },
      {
        name: "About & Team Profile",
        sections: [
          "Founding team biography and timeline story",
          "Studio values & sustainable work guidelines",
          "Speaking engagements & media publications list"
        ]
      },
      {
        name: "Contact & Booking",
        sections: [
          "Project inquiry questionnaire (budget, schedule)",
          "Secure email address & map of headquarters",
          "Active availability status banner"
        ]
      }
    ],
    navigation: [
      "Home",
      "Work (Case Studies)",
      "About Studio",
      "Capabilities & Skills",
      "FAQ / Pricing Tiers",
      "Start a Project"
    ],
    technical: {
      frontend: ["React / Vite", "Tailwind CSS", "Framer Motion", "Lenis Smooth Scroll"],
      backend: ["Node.js Serverless Function (for email dispatch)"],
      database: ["Supabase Database (portfolio items and reviews)"],
      integrations: ["Mailgun SMTP Service", "Fathom Privacy Analytics", "Pinterest board feed"]
    },
    conversion: [
      "Visible availability status tracker ('Booking for Q3')",
      "Clear metrics results showcased in big bold numbers",
      "High-contrast strategic call-to-actions at the foot of case pages",
      "Interactive form to immediately share project briefs"
    ],
    seo: [
      "Image descriptions using rich alt text metadata",
      "Local Business schema markup for agency offices",
      "Author schema details for creative credits",
      "Lightning-fast load speed with Next-gen images"
    ]
  },
  restaurant: {
    id: "restaurant",
    name: "Restaurant & Service Blueprint",
    icon: "Store",
    tagline: "Local business reservation & menu board",
    goal: "Present accurate visual menus, capture table reservations, and clearly display operating hours & maps.",
    homepageGoal: "Prominently display the reservation widget, physical address, and hours of operation.",
    pages: [
      {
        name: "Homepage",
        sections: [
          "Immersive ambient dining room background video",
          "Table reservation CTA block",
          "Interactive menu highlight highlights",
          "Operating hours and responsive Google Map integration",
          "Recent social press reviews"
        ]
      },
      {
        name: "Interactive Dining Menu",
        sections: [
          "Categorized food lists (Starters, Mains, Drinks, Vegan)",
          "Allergen warnings & ingredient tags",
          "Gorgeous food photography popups"
        ]
      },
      {
        name: "Reservations Engine",
        sections: [
          "Interactive table & date selection matrix",
          "Special request or party size selection",
          "SMS reservation receipt confirmation alert"
        ]
      },
      {
        name: "Contact & Catering",
        sections: [
          "Private party event booking inquiry forms",
          "Complete direct support details and parking notes",
          "Live weather advisory alerts"
        ]
      }
    ],
    navigation: [
      "Home",
      "Food Menu",
      "Table Reservation",
      "Catering & Events",
      "FAQ",
      "Contact & Location"
    ],
    technical: {
      frontend: ["React / Next.js", "Tailwind CSS", "Lucide Icons"],
      backend: ["Node.js Express", "Twilio SMS API Integration"],
      database: ["PostgreSQL (reservation slots and capacity tracker)"],
      integrations: ["OpenTable booking engine", "Twilio SMS", "Google Maps Platform (interactive directions)"]
    },
    conversion: [
      "One-tap reservation button pinned to mobile viewport bottom",
      "Gouth-watering high-resolution responsive food imagery",
      "Real-time empty table counts ('Only 4 tables left for tonight')",
      "Gift card quick purchasing options"
    ],
    seo: [
      "Detailed LocalBusiness schema with precise latitude/longitude",
      "Menu schema markup for accurate food item parsing in Google Search",
      "Google Business Profile linking on footer logos",
      "Optimized headings for local queries (e.g. 'Best steakhouse in Boston')"
    ]
  }
};
