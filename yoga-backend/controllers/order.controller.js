import { instance as razorpay } from "../index.js";
import crypto from "crypto";
import { prisma } from '../db/db.js'
import { isIndianNumber } from "../utils/PhoneChecker.js";
import path from 'path'
import fs from 'fs'
import { generateYogaInvoice } from "../utils/generateInvoice.js";
import { invoice_subscription_plan } from "../utils/messages.js";

const PROMO_CODES_CONFIG = {
  WELCOME2027: {
    code: "WELCOME2027",
    currency: "INR",
    discountsByMonthDuration: { 12: 600, 6: 500, 3: 300, 1: 100 },
    finalPricesByMonthDuration: { 12: 2499, 6: 1999, 3: 1099, 1: 399 },
  },
};

function resolvePromoPricing(promocode, plan, isIndian) {
  if (!promocode) {
    return { appliedPromo: null, discountAmount: 0, finalUnitPrice: null, error: null };
  }

  const normalizedPromo = String(promocode).trim().toUpperCase();
  const promo = PROMO_CODES_CONFIG[normalizedPromo];

  if (!promo) {
    return { appliedPromo: null, discountAmount: 0, finalUnitPrice: null, error: "Invalid or expired promo code" };
  }

  if (!isIndian) {
    return {
      appliedPromo: null,
      discountAmount: 0,
      finalUnitPrice: null,
      error: `Promo code ${promo.code} is valid for INR payments only`,
    };
  }

  const isMonthPlan = plan.durationType === "MONTH";
  const finalUnitPrice = isMonthPlan ? promo.finalPricesByMonthDuration[plan.duration] : undefined;
  const discountAmount = isMonthPlan ? promo.discountsByMonthDuration[plan.duration] : undefined;

  if (!finalUnitPrice || !discountAmount) {
    return {
      appliedPromo: null,
      discountAmount: 0,
      finalUnitPrice: null,
      error: `Promo code ${promo.code} is not valid for this plan`,
    };
  }

  return {
    appliedPromo: promo.code,
    discountAmount,
    finalUnitPrice,
    error: null,
  };
}

// 1. Create Razorpay Order
export const createOrder = async (req, res) => {
  try {
    const { planId, phoneNumber, startDate, name, promocode } = req.body;

    const plan = await prisma.plan.findUnique({ where: { id: planId } });
    if (!plan) return res.status(404).json({ success: false, message: "Plan not found" });

    // check user is from indian or not
    if (!phoneNumber) {
      return res.status(400).json({ success: false, message: "Phone number is required" });
    }

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const minDate = tomorrow.toISOString().split("T")[0];

    if (startDate < minDate) {
      return res.status(400).json({ success: false, message: "Start date cannot be in the past" });
    }

    let user = await prisma.user.findUnique({ where: { phoneNumber: phoneNumber } });
    if (!user){
      if (!name || !phoneNumber) {
        return res.status(400).json({success:false, message: "Please fill in all fields" });
      }

      if (phoneNumber.length < 10) {
        return res.status(400).json({ success: false, message: "Phone number should be 10 digits long" });
      }

      const generateReferralCode = (name) => {
        const random = Math.random().toString(36).substring(2, 8);
        return `${name.split(" ")[0].toLowerCase()}-${random}`;
      };
        user = await prisma.user.create({
          data: {
            name,
            phoneNumber,
            referralCode: generateReferralCode(name),
          }
        });

    }

    // check if have alredy subscription
    const existingSubscription = await prisma.subscription.findMany({
      where: {
        userId:user.id,
        expiresAt:{
          gte: new Date(startDate)
        },
        plan: {
          isFreeTrial: false,
        },
      },
    });

    if (existingSubscription && existingSubscription.length > 0) {
      return res.status(400).json({ success: false, message: "User already has a subscription" });
    }

    const isIndian = isIndianNumber(phoneNumber);
    const currency = isIndian ? "INR" : "USD";

    const promoResult = resolvePromoPricing(promocode, plan, isIndian);
    if (promoResult.error) {
      return res.status(400).json({
        success: false,
        message: promoResult.error,
      });
    }

    const baseUnitPrice = isIndian ? plan.inrPrice : plan.usdPrice;
    const unitPrice = promoResult.finalUnitPrice ?? baseUnitPrice;
    const amount = unitPrice ? unitPrice * 100 : 0;

    if (amount <= 0) {
      return res.status(400).json({ success: false, message: "Invalid plan pricing" });
    }
    const options = {
      amount,
      currency,
      receipt: `receipt_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);

    const payment = await prisma.payment.create({
      data: {
        razorpay_order_id: order.id,
        userId: user.id,
        planId: planId,
        amount: unitPrice,
        currency,
        status: "PENDING",
        startDate,
        ...(promoResult.appliedPromo && {
          verificationNote: `Promo code ${promoResult.appliedPromo} applied (₹${promoResult.discountAmount} off)`,
        }),
      },
    });

    res.json({
      success: true,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      key: process.env.KEY_ID,
      plan,
      userId: user.id,
      paymentId: payment.id,
      appliedPromo: promoResult.appliedPromo,
      finalPrice: unitPrice,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Failed to create order" });
  }
};

// 2. Verify and store subscription
// export const verifyPayment = async (req, res) => {
//   try {
//     const {
//       razorpay_order_id,
//       razorpay_payment_id,
//       razorpay_signature,
//       planId,
//       userId,
//       startDate
//     } = req.body;

//     // ✅ Step 1: Verify Razorpay Signature
//     const generatedSignature = crypto
//       .createHmac("sha256", process.env.KEY_SECRET)
//       .update(razorpay_order_id + "|" + razorpay_payment_id)
//       .digest("hex");

//     if (generatedSignature !== razorpay_signature) {
//       return res.status(400).json({ message: "Payment verification failed" });
//     }

//     // ✅ Step 2: Get Plan Details
//     const plan = await prisma.plan.findUnique({ where: { id: planId } });
//     if (!plan) {
//       return res.status(404).json({ message: "Plan not found" });
//     }

//     // const startDate = new Date();
//     const subsStartDate = new Date(startDate);
//     const baseDuration = plan.duration; // assumed to be in days
//     let expiresAt;
//     if(plan.durationType === "MONTH"){
//       expiresAt = new Date(subsStartDate.getTime() + baseDuration * 30 * 24 * 60 * 60 * 1000);
//     }else{
//        expiresAt = new Date(subsStartDate.getTime() + baseDuration * 24 * 60 * 60 * 1000);
//     }

//     // ✅ Step 3: Check if user already has a subscription
//     const existingSubscription = await prisma.subscription.findUnique({
//       where: { userId },
//     });

//     let subscription;

//     if (existingSubscription) {
//       // 🛠️ Update existing subscription
//       subscription = await prisma.subscription.update({
//         where: { userId },
//         data: {
//           planId,
//           startDate: subsStartDate,
//           baseDuration,
//           expiresAt,
//           status: "active", // optionally reset status
//         },
//       });
//     } else {
//       // 🆕 Create new subscription
//       subscription = await prisma.subscription.create({
//         data: {
//           userId,
//           planId,
//           startDate: subsStartDate,
//           baseDuration,
//           expiresAt,
//         },
//       });
//     }

//     return res.json({ success: true, subscription });

//   } catch (error) {
//     console.error("Verification failed:", error);
//     res.status(500).json({ message: "Internal server error" });
//   }
// };


export const fulfillSubscription = async (razorpay_order_id, razorpay_payment_id, razorpay_signature) => {
  // 1. Check if the payment is already completed
  const existingPayment = await prisma.payment.findUnique({
    where: { razorpay_order_id },
    include: {
      subscription: true,
    }
  });

  if (!existingPayment) {
    throw new Error("Payment record not found");
  }

  if (existingPayment.status === "COMPLETED") {
    console.log(`Payment for order ${razorpay_order_id} is already completed.`);
    return {
      subscription: existingPayment.subscription,
      alreadyCompleted: true
    };
  }

  // 2. Extract needed parameters from the existing payment record
  const { planId, userId, startDate } = existingPayment;

  // 3. Get Plan & User Details
  const plan = await prisma.plan.findUnique({ where: { id: planId } });
  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!plan || !user) {
    throw new Error("Plan or User not found");
  }

  const subsStartDate = new Date(startDate);
  subsStartDate.setHours(1, 0, 0, 0);
  const baseDuration = plan.duration;
  let expiresAt;

  const refferalDays = (user.referralPoints * 10) * 24 * 60 * 60 * 1000;

  if (plan.durationType === "MONTH") {
    expiresAt = new Date(subsStartDate);
    expiresAt.setMonth(expiresAt.getMonth() + baseDuration); // add months correctly
    expiresAt = new Date(expiresAt.getTime() + refferalDays); // add referral bonus
  } else {
    expiresAt = new Date(
      subsStartDate.getTime() + baseDuration * 24 * 60 * 60 * 1000 + refferalDays
    );
  }

  // Ensure subscription expires at 9:00 PM regardless of duration type or join time
  expiresAt.setHours(21, 0, 0, 0);
  

  // 4. Update/Create Subscription
  // 4. Create New Subscription for the purchased plan
  // We always create a new subscription record so that any active or past free trial
  // remains intact and continues uninterrupted until its natural expiry date.
  const subscription = await prisma.subscription.create({
    data: {
      userId: user.id,
      planId,
      startDate: subsStartDate,
      baseDuration,
      extraDays: (user.referralPoints * 10),
      expiresAt,
      status: "active",
    },
  });

  // 5. Calculate Referral End Date
  const referralDays = user.referralPoints * 10;
  const finalEndDate = new Date(expiresAt.getTime());

  const isIndian = isIndianNumber(user.phoneNumber);

  const shortId = subscription.id.split("-")[0]; // take first segment of UUID
  const year = new Date().getFullYear().toString().slice(-2); // "25"
  const invoiceNo = `YS${year}${shortId.toUpperCase()}`;

  // 6. Generate Invoice
  const matchedPromoKey = Object.keys(PROMO_CODES_CONFIG).find((code) =>
    existingPayment.verificationNote?.toUpperCase().includes(code)
  );
  const promoCheck = matchedPromoKey
    ? resolvePromoPricing(matchedPromoKey, plan, isIndian)
    : { appliedPromo: null, finalUnitPrice: null };
  const invoiceAmount = promoCheck.finalUnitPrice ?? (isIndian ? plan.inrPrice : plan.usdPrice);
  const invoiceDescription = promoCheck.appliedPromo
    ? `${plan.name} – Online Yoga (Promo Code: ${promoCheck.appliedPromo})`
    : `${plan.name} – Online Yoga`;

  const invoicePath = await generateYogaInvoice({
    invoiceNo: invoiceNo,
    dateOfIssue: new Date().toLocaleDateString(),
    companyEmail: "healthy.horizons111@gmail.com",
    website: "www.yogsaathi.com",
    customerName: user.name,
    customerEmail: user.email,
    programStart: subsStartDate.toLocaleDateString(),
    programEnd: expiresAt.toLocaleDateString(),
    referralDays,
    finalEndDate: finalEndDate.toLocaleDateString(),
    description: invoiceDescription,
    amount: invoiceAmount,
    amountType: isIndian ? "INR" : "USD"
  });

  await prisma.user.update({
    where: { id: user.id },
    data: {
      referralPoints: 0
    },
  });

  invoice_subscription_plan(user.phoneNumber, user.name, invoicePath.fileName);

  const updatedSubscription = await prisma.subscription.update({
    where: { id: subscription.id },
    data: {
      invoice: invoicePath.fileName,
      paymentId: existingPayment.id
    },
  });

  // Update Payment record
  await prisma.payment.update({
    where: { razorpay_order_id },
    data: {
      razorpay_payment_id,
      razorpay_signature,
      subscriptionId: updatedSubscription.id,
      status: "COMPLETED",
      verified: true,
    },
  });

  return {
    subscription: updatedSubscription,
    invoicePath,
    alreadyCompleted: false
  };
};


export const verifyPayment = async (req, res) => {
  try {
    console.log(req.body)
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    // Check if already completed
    const existingPayment = await prisma.payment.findUnique({
      where: { razorpay_order_id },
      include: { subscription: true }
    });

    if (existingPayment && existingPayment.status === "COMPLETED") {
      return res.json({
        success: true,
        subscription: existingPayment.subscription,
        message: "Payment already verified"
      });
    }

    // Update signature and payment ID first to match original flow
    await prisma.payment.update({
      where: { razorpay_order_id },
      data: {
        razorpay_payment_id,
        razorpay_signature
      }
    });

    // Step 1: Verify Razorpay Signature
    const generatedSignature = crypto
      .createHmac("sha256", process.env.KEY_SECRET)
      .update(razorpay_order_id + "|" + razorpay_payment_id)
      .digest("hex");

    console.log("here1", generatedSignature)
    if (generatedSignature !== razorpay_signature) {
      return res.status(400).json({ message: "Payment verification failed" });
    }

    // Call fulfill helper
    const result = await fulfillSubscription(razorpay_order_id, razorpay_payment_id, razorpay_signature);

    return res.json({
      success: true,
      subscription: result.subscription,
      invoicePath: result.invoicePath
    });

  } catch (error) {
    console.error("Verification failed:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};


export const downloadInvoice = async (req, res) => {
  try {
    const fileName = req.params.fileName;
    const filePath = path.join(process.cwd(), "invoices", fileName);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    res.download(filePath, fileName, (err) => {
      if (err) {
        console.error("Error sending file:", err);
        res.status(500).json({ message: "Error downloading invoice" });
      }
    });
  } catch (error) {
    console.error("Download failed:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};