/**
 * Centralized promo code configuration and price calculation helper
 * used by Pricing and Checkout pages.
 */
export const PROMO_CODES = {
  WELCOME2027: {
    code: "WELCOME2027",
    label: "Welcome 2027 Special Offer",
    currency: "INR",
    discountsByMonthDuration: {
      12: 600,
      6: 500,
      3: 300,
      1: 100,
    },
    finalPricesByMonthDuration: {
      12: 2499,
      6: 1999,
      3: 1099,
      1: 399,
    },
  },
};

/**
 * Validates whether a promo code string is known.
 */
export function normalizePromoCode(rawCode) {
  return String(rawCode || "").trim().toUpperCase();
}

export function isValidPromoCode(rawCode) {
  const code = normalizePromoCode(rawCode);
  return Boolean(code && PROMO_CODES[code]);
}

/**
 * Evaluates a promo code against a specific plan and currency.
 * Returns normalized pricing breakdown for UI rendering.
 */
export function evaluatePromoForPlan(rawCode, plan, currency = "INR") {
  const baseInrPrice = Number(plan?.inrPrice || 0);
  const mrpInrPrice = Number(plan?.orignalPriceInInr || baseInrPrice);
  const baseUsdPrice = Number(plan?.usdPrice || 0);

  const fallback = {
    isApplied: false,
    code: null,
    discountAmount: 0,
    originalSalePrice: currency === "INR" ? baseInrPrice : baseUsdPrice,
    finalPrice: currency === "INR" ? baseInrPrice : baseUsdPrice,
    mrpPrice: mrpInrPrice,
    totalDiscountPercent: Number(plan?.discount || 0),
    error: null,
  };

  const code = normalizePromoCode(rawCode);
  if (!code) return fallback;

  const promoConfig = PROMO_CODES[code];
  if (!promoConfig) {
    return { ...fallback, error: "Invalid or expired promo code" };
  }

  if (currency !== promoConfig.currency) {
    return {
      ...fallback,
      error: `Promo code ${promoConfig.code} is valid on INR plans only`,
    };
  }

  const isMonthPlan = !plan?.durationType || plan.durationType === "MONTH";
  const duration = Number(plan?.duration);
  const discountAmount = isMonthPlan ? promoConfig.discountsByMonthDuration[duration] : undefined;
  const configuredFinalPrice = isMonthPlan ? promoConfig.finalPricesByMonthDuration[duration] : undefined;

  if (!discountAmount || !configuredFinalPrice) {
    return {
      ...fallback,
      error: `Promo code ${promoConfig.code} is not applicable to this plan`,
    };
  }

  const finalPrice = configuredFinalPrice;
  const totalDiscountPercent =
    mrpInrPrice > 0
      ? Math.round(((mrpInrPrice - finalPrice) / mrpInrPrice) * 100)
      : Number(plan?.discount || 0);

  return {
    isApplied: true,
    code: promoConfig.code,
    discountAmount,
    originalSalePrice: baseInrPrice,
    finalPrice,
    mrpPrice: mrpInrPrice,
    totalDiscountPercent,
    error: null,
  };
}
