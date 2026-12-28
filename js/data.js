/**
 * JAGMAAN Portfolio Structured Content
 * All projects are clearly labeled as Interactive Concept Builds / Showcase Demos.
 */
window.JAGMAAN_DATA = {
  industryHighlights: {
    all: {
      note: "Showing complete full-stack web & AI automation capabilities tailored for growing local businesses.",
      highlightServices: ["web", "ai", "systems"]
    },
    hospitality: {
      note: "Best fit for Restaurants & Cafés: high-converting digital menus, instant table booking pages, and 24/7 WhatsApp AI reservation agents.",
      highlightServices: ["web", "ai"]
    },
    fitness: {
      note: "Best fit for Gyms & Fitness Studios: membership landing pages, trial-pass booking funnels, and automated WhatsApp follow-up reminders.",
      highlightServices: ["web", "ai", "systems"]
    },
    education: {
      note: "Best fit for Coaching Centres: course showcase portals, batch schedule pages, AI admission assistants, and Google Sheets lead tracking.",
      highlightServices: ["web", "ai", "systems"]
    },
    retail: {
      note: "Best fit for Shops & Personal Brands: sleek product showcases, fast mobile landing pages, WhatsApp order bots, and inquiry capture.",
      highlightServices: ["web", "systems"]
    }
  },

  projects: [
    {
      id: "saffron-ember",
      title: "Saffron & Ember Bistro",
      category: "full",
      categoryLabel: "Full System",
      typeTag: "Website + AI Booking",
      badge: "Showcase Concept",
      image: "bistro_dark_luxury_1798432171988.jpg",
      shortDesc: "Luxury dining website paired with an instant WhatsApp AI table-booking assistant and live reservation sheet.",
      summary: "Designed to help modern restaurants turn Instagram and Google Maps visitors into confirmed table reservations without missed phone calls during peak dinner hours.",
      features: [
        "Moody editorial hero with interactive menu categories & chef highlights",
        "AI table reservation agent that captures date, time, party size & seating notes",
        "Automatic booking logging into Google Sheets with instant owner notification",
        "One-tap WhatsApp confirmation, directions & mobile-first performance"
      ],
      stack: ["HTML5", "CSS3", "JavaScript", "AI Agent", "WhatsApp API", "Google Sheets"],
      workflowPreview: "Guest taps 'Book Table' -> AI Agent checks slot -> Logs row in Reservations Sheet -> Sends WhatsApp confirmation",
      deliverable: "Responsive Website + Reservation Bot"
    },
    {
      id: "roastline-cafe",
      title: "Roastline Specialty Café",
      category: "websites",
      categoryLabel: "Website",
      typeTag: "Digital Menu & Site",
      badge: "Showcase Concept",
      image: "artisan_specialty_coffee_editorial_1798432172527.jpg",
      shortDesc: "Warm dark-roast aesthetic website with QR-friendly digital menu, pre-order flow, and event inquiries.",
      summary: "Built for specialty cafés that want their online presence to feel as crafted as their espresso bar, with fast mobile load times for QR table scanning.",
      features: [
        "QR-ready mobile menu with dietary tags & seasonal drink spotlight",
        "Direct WhatsApp pre-order handoff for rush-hour coffee pickups",
        "Catering & private workshop inquiry form with clean validation",
        "SEO-friendly local schema structure for Maps & Google search visibility"
      ],
      stack: ["Responsive UI", "SEO Structure", "WhatsApp Integration", "Fast Static Build"],
      workflowPreview: "QR Scan -> Browse Menu -> Tap 'Pre-Order on WhatsApp' -> Pre-filled order reaches barista instantly",
      deliverable: "Brand Website + QR Menu Experience"
    },
    {
      id: "apex-pulse-fitness",
      title: "Apex Pulse Fitness",
      category: "websites",
      categoryLabel: "Website",
      typeTag: "Gym Funnel & Site",
      badge: "Showcase Concept",
      image: "futuristic_boutique_gym_interior_1798432182638.jpg",
      shortDesc: "High-energy boutique gym website engineered to showcase programs, trainers, and convert free-trial leads.",
      summary: "Combines striking architectural visuals with a frictionless membership comparison layout and automated trial-pass booking workflow.",
      features: [
        "Tiered membership showcase with clear monthly / quarterly toggles",
        "Interactive class schedule filter (Strength, HIIT, Mobility, Personal Training)",
        "Free-trial pass capture connected directly to WhatsApp follow-up",
        "Mobile-optimized layout built for Instagram ad landing traffic"
      ],
      stack: ["Modern UI/UX", "Interactive Filters", "Lead Funnel", "WhatsApp API"],
      workflowPreview: "Ad Click -> View Plans -> Book Free Trial -> Lead saved & welcome message dispatched",
      deliverable: "High-Converting Gym Website & Funnel"
    },
    {
      id: "vertex-academy",
      title: "Vertex Coaching Academy",
      category: "full",
      categoryLabel: "Full System",
      typeTag: "Portal + AI Advisor",
      badge: "Showcase Concept",
      image: "tech_coaching_desk_setup_1798432178594.jpg",
      shortDesc: "Structured coaching institute site with batch timelines, fee overview, and an AI admission counselor.",
      summary: "Helps coaching centres answer repetitive questions about batch timings, syllabus, and demo classes automatically while organizing every student lead.",
      features: [
        "Clean course explorer covering tracks, schedules & downloadable syllabus overview",
        "24/7 AI admission assistant handling FAQs and demo-class bookings",
        "Structured inquiry pipeline synced into a counselor Google Sheet",
        "Mobile-first contact forms tailored for students and parents"
      ],
      stack: ["Web Development", "AI Support Agent", "Google Sheets Sync", "Form Automation"],
      workflowPreview: "Student Inquiry -> AI answers batch/fee FAQ -> Books Demo Slot -> Counselor Sheet updated",
      deliverable: "Academy Website + AI Admission Desk"
    },
    {
      id: "obsidian-goods",
      title: "Obsidian Goods Store",
      category: "websites",
      categoryLabel: "Website",
      typeTag: "Local Store Showcase",
      badge: "Showcase Concept",
      image: "obsidian_tech_essentials_hero_1798432185119.jpg",
      shortDesc: "Minimalist boutique product showcase enabling local retailers to collect orders cleanly via WhatsApp.",
      summary: "Ideal for independent shops and creators who want a luxury online storefront feel without heavy e-commerce overhead or complex checkout friction.",
      features: [
        "Editorial product grid with crisp imagery and variant preview cards",
        "Zero-friction WhatsApp order cart drafting exact SKU & quantity",
        "Lightning-fast loading speed tuned for mobile shoppers",
        "Simple contact & wholesale inquiry section for B2B buyers"
      ],
      stack: ["UI/UX Design", "Interactive Catalog", "WhatsApp Checkout", "Performance Tuning"],
      workflowPreview: "Browse Collection -> Select Item -> Generate Order Message -> Confirm on WhatsApp",
      deliverable: "Product Showcase + WhatsApp Order Flow"
    },
    {
      id: "autoflow-desk",
      title: "AutoFlow Business Desk",
      category: "ai",
      categoryLabel: "AI Automation",
      typeTag: "AI Agent + CRM Sync",
      badge: "Live Concept Demo",
      image: "futuristic_data_nodes_hero_1798432465018.jpg",
      shortDesc: "Reusable AI automation engine connecting WhatsApp, web forms, booking logic, and Google Sheets.",
      summary: "A modular automation architecture designed for busy local business owners to stop losing leads in unread messages and automate daily admin work.",
      features: [
        "Multi-channel lead intake from website forms and WhatsApp messages",
        "Intent classification for bookings, pricing FAQs, reschedules & support",
        "Automated row creation & status updates in Google Sheets CRM",
        "Instant confirmation messages plus structured owner summary alerts"
      ],
      stack: ["AI Agents", "Workflow Logic", "Webhooks", "Google Sheets API", "WhatsApp"],
      workflowPreview: "Message In -> AI Intent Parser -> Slot/Rule Check -> Sheet Update -> Instant Confirmation",
      deliverable: "Custom AI Workflow & Integration Pipeline"
    }
  ],

  automationScenarios: {
    restaurant: {
      id: "restaurant",
      label: "Restaurant Booking",
      businessName: "Saffron & Ember AI",
      channelLabel: "WhatsApp Bot",
      sheetName: "Reservations_Sheet",
      columns: ["Time", "Guest", "Party / Slot", "Status"],
      nodes: [
        { title: "Customer Message", sub: "WhatsApp booking text" },
        { title: "AI Booking Agent", sub: "Extracts date, guests & time" },
        { title: "Table Slot Check", sub: "Validates seating capacity" },
        { title: "Google Sheets", sub: "Appends confirmed booking" },
        { title: "Instant Reply", sub: "Sends table confirmation" }
      ],
      conversation: [
        { sender: "user", text: "Hi! Do you have a table for 4 tonight at 8 PM?", time: "6:14 PM" },
        { sender: "agent", text: "Hey! Yes — we have an indoor booth open for 4 guests tonight at 8:00 PM. What name should I reserve it under?", time: "6:14 PM" },
        { sender: "user", text: "Aarav Sharma. Window seat if possible!", time: "6:15 PM" },
        { sender: "agent", text: "Booked! Table #07 (window booth preference noted) for Aarav Sharma — 4 guests, tonight at 8:00 PM. Reply 'MENU' to preview specials.", time: "6:15 PM" }
      ],
      newRow: ["6:15 PM", "Aarav Sharma", "4 Guests • 8:00 PM", "Confirmed"],
      existingRows: [
        ["5:42 PM", "Meera Patel", "2 Guests • 7:30 PM", "Confirmed"],
        ["5:58 PM", "Rohan Verma", "6 Guests • 8:30 PM", "Confirmed"]
      ],
      quickPrompts: [
        "Can I book for 2 tomorrow at 7 PM?",
        "Send me the menu",
        "Are you open on Sundays?"
      ],
      autoReplies: {
        menu: "Here's our Chef's Tasting & Ala Carte digital menu link — ready on mobile! Would you also like me to reserve a table for tonight?",
        sunday: "Yes! We're open Sundays from 12:30 PM to 11:00 PM. Tell me your preferred time and guest count and I'll lock in a table.",
        default: "Got it! I've checked tonight's availability and noted your request in our booking sheet. Drop your name & guest count to lock your reservation instantly."
      }
    },
    gym: {
      id: "gym",
      label: "Gym Trial Inquiry",
      businessName: "Apex Pulse AI",
      channelLabel: "Web + WhatsApp",
      sheetName: "Fitness_Leads",
      columns: ["Time", "Lead", "Goal / Plan", "Status"],
      nodes: [
        { title: "Lead Message", sub: "Instagram / Web click" },
        { title: "AI Fitness Advisor", sub: "Captures goal & timing" },
        { title: "Trial Scheduler", sub: "Matches trainer slot" },
        { title: "Google Sheets", sub: "Saves CRM lead entry" },
        { title: "Pass Delivered", sub: "Sends QR trial invite" }
      ],
      conversation: [
        { sender: "user", text: "Hello, I want to try a morning strength session.", time: "9:02 AM" },
        { sender: "agent", text: "Welcome to Apex Pulse! Our free 1-day trial is open for 7 AM or 8 AM tomorrow. Which works best, and what's your main goal?", time: "9:02 AM" },
        { sender: "user", text: "7 AM tomorrow — fat loss and strength. I'm Kabir.", time: "9:03 AM" },
        { sender: "agent", text: "Awesome Kabir! Your trial pass for tomorrow at 7:00 AM is confirmed. Coach will greet you at reception. Pass ID: AP-249.", time: "9:03 AM" }
      ],
      newRow: ["9:03 AM", "Kabir Singh", "Strength • 7 AM Trial", "Confirmed"],
      existingRows: [
        ["8:10 AM", "Neha Joshi", "HIIT • 6 PM Trial", "Confirmed"],
        ["8:41 AM", "Dev Kapoor", "Personal Training", "Follow-up"]
      ],
      quickPrompts: [
        "What are the membership plans?",
        "Do you offer evening classes?",
        "Book a free trial"
      ],
      autoReplies: {
        plan: "We offer Monthly, Quarterly & Annual memberships plus Personal Training packs. Share your preferred workout timing and I'll send the full comparison card!",
        evening: "Yes — evening Strength & HIIT batches run at 5:30 PM, 6:30 PM, and 7:30 PM Monday to Saturday.",
        default: "Great! I've logged your fitness inquiry for our coaching team. Share your name and preferred time (morning/evening) to claim your free trial pass."
      }
    },
    coaching: {
      id: "coaching",
      label: "Coaching Admission",
      businessName: "Vertex AI Counselor",
      channelLabel: "Admission Bot",
      sheetName: "Student_Inquiries",
      columns: ["Time", "Student", "Course / Batch", "Status"],
      nodes: [
        { title: "Student Inquiry", sub: "Website / WhatsApp" },
        { title: "AI Counselor", sub: "Understands course track" },
        { title: "Batch Matcher", sub: "Picks open demo slot" },
        { title: "Google Sheets", sub: "Logs counselor lead" },
        { title: "Demo Booked", sub: "Sends syllabus & time" }
      ],
      conversation: [
        { sender: "user", text: "Hi, when does the next Python & Web Dev batch start?", time: "2:20 PM" },
        { sender: "agent", text: "Hi! The next Full-Stack & AI Foundations batch starts Monday (evening 6:00 PM). Would you like to join a free demo session this Saturday?", time: "2:20 PM" },
        { sender: "user", text: "Yes please! My name is Ananya.", time: "2:21 PM" },
        { sender: "agent", text: "All set Ananya! Your Saturday 11:00 AM demo seat is reserved and I've sent your details to our academic counselor with the syllabus PDF.", time: "2:21 PM" }
      ],
      newRow: ["2:21 PM", "Ananya Rao", "Web + AI • Sat Demo", "Confirmed"],
      existingRows: [
        ["1:05 PM", "Siddharth M.", "Frontend • Evening", "Confirmed"],
        ["1:48 PM", "Priya Nair", "Weekend Track", "Follow-up"]
      ],
      quickPrompts: [
        "Share batch fee structure",
        "Are weekend classes available?",
        "Book Saturday demo"
      ],
      autoReplies: {
        fee: "Monthly and full-track enrollment options are available with starter scholarships for early seats. I can notify our counselor to share exact batch fees.",
        weekend: "Yes! Our Weekend Cohort runs Saturdays & Sundays from 10:30 AM to 1:00 PM with live mentor labs.",
        default: "Thanks for reaching out! I've added your interest to the admission tracker. Drop your name and preferred track to reserve a free demo seat."
      }
    },
    cafe: {
      id: "cafe",
      label: "Café Pre-Order",
      businessName: "Roastline Order AI",
      channelLabel: "WhatsApp Order",
      sheetName: "Pickup_Orders",
      columns: ["Time", "Customer", "Order Summary", "Status"],
      nodes: [
        { title: "Quick Order", sub: "QR menu / WhatsApp" },
        { title: "AI Order Parser", sub: "Reads items & milk opts" },
        { title: "Prep Time Calc", sub: "Checks barista queue" },
        { title: "Google Sheets", sub: "Logs kitchen ticket" },
        { title: "Ready Alert", sub: "Sends pickup ETA" }
      ],
      conversation: [
        { sender: "user", text: "2 iced oat lattes & 1 blueberry croissant for pickup in 15 mins", time: "10:12 AM" },
        { sender: "agent", text: "Order captured! 2x Iced Oat Latte + 1x Blueberry Croissant. Pickup ready around 10:27 AM. Can I note your name on the cups?", time: "10:12 AM" },
        { sender: "user", text: "Maya — less sugar on one latte please.", time: "10:13 AM" },
        { sender: "agent", text: "Updated! Ticket #RL-84 sent to the barista bar (1 regular, 1 less sugar) for Maya. See you at 10:27 AM!", time: "10:13 AM" }
      ],
      newRow: ["10:13 AM", "Maya Das", "2 Oat Latte, 1 Croissant", "Preparing"],
      existingRows: [
        ["9:56 AM", "Ishaan K.", "1 Flat White, 1 Bagel", "Picked Up"],
        ["10:04 AM", "Zoya Khan", "2 Cold Brew", "Ready"]
      ],
      quickPrompts: [
        "Do you have almond milk?",
        "What's the pickup wait time?",
        "Order 1 cold brew"
      ],
      autoReplies: {
        milk: "Yes! We stock Oat, Almond, and Soy milk alongside fresh whole milk with zero extra wait time.",
        wait: "Current barista queue is light — pickup orders are averaging 10 to 12 minutes right now!",
        default: "Logged your note! Reply with item count, milk preference, and pickup time and I'll generate your barista ticket right away."
      }
    }
  }
};
