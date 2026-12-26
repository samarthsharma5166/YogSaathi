export const YOGA_CARE_PLANS = {
  india: {
    individual: {
      trial: { amount: 199, currency: "INR", duration: 0, label: "Trial Class" },
      "1_month": { amount: 7500, originalAmount: 12000, discount: "37% Off", currency: "INR", duration: 1, label: "1 Month" },
      "3_month": { amount: 20700, originalAmount: 36000, discount: "42% Off", currency: "INR", duration: 3, label: "3 Months" },
      "6_month": { amount: 39600, originalAmount: 72000, discount: "45% Off", currency: "INR", duration: 6, label: "6 Months", freeGiftText: "🎁 Free 6mm Anti-Slip Yoga Mat (Till 26 Jan)" }
    },
    group_2_5: {
      "1_month": {
        amount: 1500,
        currency: "INR",
        duration: 1,
        label: "Monthly",
        inclusionsText: "12 Yoga Classes",
      },
      "3_month": {
        amount: 4200,
        originalAmount: 4500,
        savingsText: "Save ₹300",
        discount: "Recommended ★",
        recommended: true,
        currency: "INR",
        duration: 3,
        label: "Quarterly",
        inclusionsText: "36 Yoga Classes, 1 Dietician Session, 1 Special Yoga Demo",
      },
      "6_month": {
        amount: 8000,
        originalAmount: 9000,
        savingsText: "Save ₹1,000",
        discount: "Recommended ★",
        recommended: true,
        currency: "INR",
        duration: 6,
        label: "Half-Yearly",
        inclusionsText: "72 Yoga Classes, 2 Dietician Sessions, 2 Special Yoga Demos",
        freeGiftText: "🎁 Free 6mm Anti-Slip Yoga Mat (Till 26 Jan)",
      }
    }
  },
  international: {
    individual: {
      trial: { amount: 10, currency: "USD", duration: 0, label: "Trial Class" },
      "1_month": { amount: 200, currency: "USD", duration: 1, label: "1 Month" },
      "3_month": { amount: 525, currency: "USD", duration: 3, label: "3 Months" },
      "6_month": { amount: 950, currency: "USD", duration: 6, label: "6 Months", freeGiftText: "🎁 Free 6mm Anti-Slip Yoga Mat (Till 26 Jan)" }
    },
    group_2_5: {
      "1_month": {
        amount: 60,
        currency: "USD",
        duration: 1,
        label: "Monthly",
        inclusionsText: "12 Yoga Classes",
      },
      "3_month": {
        amount: 160,
        originalAmount: 180,
        savingsText: "Save $20",
        discount: "Recommended ★",
        recommended: true,
        currency: "USD",
        duration: 3,
        label: "Quarterly",
        inclusionsText: "36 Yoga Classes, 1 Dietician Session, 1 Special Yoga Demo",
      },
      "6_month": {
        amount: 300,
        originalAmount: 360,
        savingsText: "Save $60",
        discount: "Recommended ★",
        recommended: true,
        currency: "USD",
        duration: 6,
        label: "Half-Yearly",
        inclusionsText: "72 Yoga Classes, 2 Dietician Sessions, 2 Special Yoga Demos",
        freeGiftText: "🎁 Free 6mm Anti-Slip Yoga Mat (Till 26 Jan)",
      }
    }
  }
};

export const YOGA_CARE_PROGRAMS = [
  { id: "general-fitness", name: "YogaCare – Personalised General Fitness", emoji: "1️⃣" },
  { id: "weight-management", name: "YogaCare – Weight Loss & Fat Reduction", emoji: "2️⃣" },
  { id: "diabetes-support", name: "YogaCare – Diabetes Support", emoji: "3️⃣" },
  { id: "bp-heart-health", name: "YogaCare – BP & Heart Health", emoji: "4️⃣" },
  { id: "joint-knee-care", name: "YogaCare – Joint & Knee Care", emoji: "5️⃣" },
  { id: "back-cervical-care", name: "YogaCare – Back & Cervical Care", emoji: "6️⃣" },
  { id: "pcod-pcos-womens-wellness", name: "YogaCare – PCOD/PCOS & Women’s Wellness", emoji: "7️⃣" },
  { id: "stress-sleep", name: "YogaCare – Stress & Sleep", emoji: "8️⃣" },
  { id: "senior-citizens-wellness", name: "YogaCare – Senior Citizens’ Wellness", emoji: "9️⃣" },
  { id: "posture-mobility", name: "YogaCare – Posture & Mobility", emoji: "🔟" },
  { id: "prenatal-yoga", name: "YogaCare – Prenatal Yoga (Yoga during pregnancy)", emoji: "1️⃣1️⃣" },
  { id: "kids-yoga", name: "YogaCare – Kids Yoga (6-15 Years)", emoji: "1️⃣2️⃣" }
];
