export const YOGA_CARE_PLANS = {
  india: {
    individual: {
      trial: { amount: 199, currency: "INR", duration: 0, label: "Trial Class" },
      "1_month": { amount: 7500, originalAmount: 12000, discount: "37% Off", currency: "INR", duration: 1, label: "1 Month" },
      "3_month": { amount: 20700, originalAmount: 36000, discount: "42% Off", currency: "INR", duration: 3, label: "3 Months" },
      "6_month": { amount: 39600, originalAmount: 72000, discount: "45% Off", currency: "INR", duration: 6, label: "6 Months" }
    },
    group_2_5: {
      "1_month": { amount: 1500, currency: "INR", duration: 1, label: "Monthly" },
      "3_month": { amount: 4200, originalAmount: 4500, discount: "Recommended ★", savingsText: "Save ₹300", currency: "INR", duration: 3, label: "Quarterly" },
      "6_month": { amount: 8000, originalAmount: 9000, discount: "Recommended ★", savingsText: "Save ₹1,000", currency: "INR", duration: 6, label: "Half-Yearly" }
    }
  },
  international: {
    individual: {
      trial: { amount: 10, currency: "USD", duration: 0, label: "Trial Class" },
      "1_month": { amount: 200, currency: "USD", duration: 1, label: "1 Month" },
      "3_month": { amount: 525, currency: "USD", duration: 3, label: "3 Months" },
      "6_month": { amount: 950, currency: "USD", duration: 6, label: "6 Months" }
    },
    group_2_5: {
      "1_month": { amount: 60, currency: "USD", duration: 1, label: "Monthly" },
      "3_month": { amount: 160, originalAmount: 180, discount: "Recommended ★", savingsText: "Save $20", currency: "USD", duration: 3, label: "Quarterly" },
      "6_month": { amount: 300, originalAmount: 360, discount: "Recommended ★", savingsText: "Save $60", currency: "USD", duration: 6, label: "Half-Yearly" }
    }
  }
};

export const YOGA_CARE_PROGRAMS = {
  "general-fitness": "YogaCare – Personalised General Fitness",
  "weight-management": "YogaCare – Weight Loss & Fat Reduction",
  "diabetes-support": "YogaCare – Diabetes Support",
  "bp-heart-health": "YogaCare – BP & Heart Health",
  "joint-knee-care": "YogaCare – Joint & Knee Care",
  "back-cervical-care": "YogaCare – Back & Cervical Care",
  "pcod-pcos-womens-wellness": "YogaCare – PCOD/PCOS & Women’s Wellness",
  "stress-sleep": "YogaCare – Stress & Sleep",
  "senior-citizens-wellness": "YogaCare – Senior Citizens’ Wellness",
  "posture-mobility": "YogaCare – Posture & Mobility",
  "prenatal-yoga": "YogaCare – Prenatal Yoga (Yoga during pregnancy)",
  "kids-yoga": "YogaCare – Kids Yoga (6-15 Years)"
};
