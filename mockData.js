/**
 * Mock Product Review Datasets for Demo Mode
 */

const MOCK_DATASETS = {
  earbuds: {
    productName: "Aura Sound-Pro Wireless Earbuds",
    category: "Electronics",
    description: "Premium active noise-cancelling wireless earbuds with 30-hour battery life.",
    reviews: [
      {
        reviewer: "Sarah M.",
        date: "2026-06-28",
        rating: 5,
        text: "These earbuds are absolutely amazing! The sound quality is crystal clear, and the active noise cancellation works like magic. Highly recommend to everyone!"
      },
      {
        reviewer: "David K.",
        date: "2026-06-27",
        rating: 5,
        text: "The battery life is stellar. I charged them once and they lasted the whole week. Extremely satisfied with this purchase."
      },
      {
        reviewer: "Emily R.",
        date: "2026-06-25",
        rating: 4,
        text: "Very comfortable fit. They don't fall out during my morning runs. The touch controls are a bit sensitive but overall a great product."
      },
      {
        reviewer: "Michael B.",
        date: "2026-06-24",
        rating: 3,
        text: "Sound is good but the companion app is clunky and sometimes fails to connect. It works okay, but could be much better."
      },
      {
        reviewer: "Jessica L.",
        date: "2026-06-20",
        rating: 2,
        text: "The audio quality is fine, but the microphone is terrible. People can barely hear me during phone calls. Not worth the premium price."
      },
      {
        reviewer: "Robert H.",
        date: "2026-06-18",
        rating: 1,
        text: "Very disappointed. The left earbud stopped working after just three days. It broke completely and I had to request a refund."
      },
      {
        reviewer: "Amanda T.",
        date: "2026-06-15",
        rating: 4,
        text: "Great value for money. Noise cancelling is superb for this price range. Easy to pair with both my phone and laptop."
      },
      {
        reviewer: "James P.",
        date: "2026-06-10",
        rating: 2,
        text: "It was okay at first, but now the connection keeps dropping. Annoying issues make it hard to enjoy music."
      }
    ]
  },
  chair: {
    productName: "ErgoComfort Orthopedic Office Chair",
    category: "Office Furniture",
    description: "Ergonomic desk chair with lumbar support, 3D armrests, and breathable mesh back.",
    reviews: [
      {
        reviewer: "Alex G.",
        date: "2026-07-01",
        rating: 5,
        text: "My back pain is completely gone! This chair provides exceptional lumbar support. It is highly comfortable and worth every single penny."
      },
      {
        reviewer: "Elena V.",
        date: "2026-06-30",
        rating: 4,
        text: "Very sturdy build quality. Assembly was a breeze and took less than 15 minutes. The seat cushion is comfortable but slightly firm."
      },
      {
        reviewer: "Marcus D.",
        date: "2026-06-28",
        rating: 5,
        text: "Stellar office chair. The 3D armrests are fantastic and adjust perfectly. Smooth wheels don't scratch my hardwood floors."
      },
      {
        reviewer: "Sophia W.",
        date: "2026-06-24",
        rating: 3,
        text: "The chair is fine, but the headrest is too high for shorter people. Nice materials, but the design is not ideal for everyone."
      },
      {
        reviewer: "Brian F.",
        date: "2026-06-20",
        rating: 2,
        text: "The mesh back feels cool, but the armrests are clunky and hard. For an expensive chair, I expected much better comfort."
      },
      {
        reviewer: "Chloe M.",
        date: "2026-06-15",
        rating: 1,
        text: "Awful customer service and defective product. The gas lift cylinder failed on day two and the chair keeps sinking. Horrible experience."
      }
    ]
  },
  blender: {
    productName: "NutriMax Pro 1200W Blender",
    category: "Kitchen Appliances",
    description: "High-speed professional blender with nutrient extraction blades and travel cups.",
    reviews: [
      {
        reviewer: "Kevin S.",
        date: "2026-07-03",
        rating: 5,
        text: "Incredibly powerful! It crushes ice and frozen fruit in seconds. Perfect green smoothies every single morning. Love it!"
      },
      {
        reviewer: "Laura P.",
        date: "2026-07-02",
        rating: 5,
        text: "Easy to clean and very simple to operate. The travel cups are super convenient for taking my breakfast on the go."
      },
      {
        reviewer: "Daniel N.",
        date: "2026-06-29",
        rating: 4,
        text: "Awesome blender. It is quite loud, but that is expected for a 1200W motor. Sturdy suction feet keep it secured to the counter."
      },
      {
        reviewer: "Rachel C.",
        date: "2026-06-26",
        rating: 2,
        text: "Blends well, but the plastic jar feel cheap. Also, the blades are starting to rust after a few weeks. Disappointed with the quality."
      },
      {
        reviewer: "Thomas G.",
        date: "2026-06-22",
        rating: 1,
        text: "Worst purchase ever. The motor smelled like it was burning on the first use. It crashed completely and stopped spinning. Garbage product."
      }
    ]
  }
};

// Export for Node.js or attach to window for browser
if (typeof module !== "undefined" && module.exports) {
  module.exports = { MOCK_DATASETS };
} else {
  window.MOCK_DATASETS = MOCK_DATASETS;
}
