import { prisma } from '../db/db.js';
import { CronJob } from "cron";
import sendEmail from '../utils/sendMail.js';
import { format } from 'date-fns';
import { parsePhoneNumberFromString } from 'libphonenumber-js';

/**
 * Classifies a phone number based on its national digit length (excluding country code).
 * Returns: {
 *   raw: string,
 *   nationalNumber: string,
 *   countryCode: string,
 *   digitCount: number,
 *   category: 'valid10' | 'lessThan10' | 'greaterThan10',
 *   reason: string
 * }
 */
export function classifyPhoneNumber(rawPhone) {
  if (!rawPhone) {
    return {
      raw: "—",
      nationalNumber: "",
      countryCode: "",
      digitCount: 0,
      category: "lessThan10",
      reason: "Missing / No phone number provided",
    };
  }

  const str = String(rawPhone).trim();
  if (!str) {
    return {
      raw: "—",
      nationalNumber: "",
      countryCode: "",
      digitCount: 0,
      category: "lessThan10",
      reason: "Empty phone number",
    };
  }

  let nationalNumber = "";
  let detectedCountryCode = "";

  // 1. If starts with '+', parse internationally
  if (str.startsWith("+")) {
    const parsed = parsePhoneNumberFromString(str);
    if (parsed) {
      nationalNumber = parsed.nationalNumber || "";
      detectedCountryCode = parsed.countryCallingCode || "";
    }
  }

  // 2. If not parsed yet, extract all digits and detect common country prefixes
  if (!nationalNumber) {
    let digits = str.replace(/\D/g, "");

    // Check for IDD or trunk prefixes with country code (e.g. 0091..., 091...)
    if (digits.startsWith("0091") && digits.length > 12) {
      digits = digits.slice(4);
      detectedCountryCode = "91";
    } else if (digits.startsWith("091") && digits.length > 11) {
      digits = digits.slice(3);
      detectedCountryCode = "91";
    } else if (digits.startsWith("91") && digits.length >= 11) {
      // 91 followed by 10+ digits (e.g. 919876543210)
      digits = digits.slice(2);
      detectedCountryCode = "91";
    } else if (digits.startsWith("0") && digits.length >= 11) {
      // 0 followed by 10+ digits (domestic trunk prefix)
      digits = digits.slice(1);
    }

    const parsedIn = parsePhoneNumberFromString(digits, "IN");
    if (parsedIn && parsedIn.nationalNumber) {
      nationalNumber = parsedIn.nationalNumber;
      if (!detectedCountryCode) detectedCountryCode = parsedIn.countryCallingCode || "";
    } else {
      nationalNumber = digits;
    }
  }

  // Strip any remaining domestic trunk zero if number length exceeds 10
  if (nationalNumber.startsWith("0") && nationalNumber.length > 10) {
    nationalNumber = nationalNumber.replace(/^0+/, "");
  }

  const digitCount = nationalNumber.length;
  let category = "valid10";
  let reason = "";

  if (digitCount === 10) {
    category = "valid10";
    reason = "Valid 10 digits";
  } else if (digitCount < 10) {
    category = "lessThan10";
    reason = digitCount === 0 ? "No valid digits found" : `${digitCount} digits (less than 10 digits)`;
  } else {
    category = "greaterThan10";
    reason = `${digitCount} digits (greater than 10 digits)`;
  }

  return {
    raw: str,
    nationalNumber,
    countryCode: detectedCountryCode,
    digitCount,
    category,
    reason,
  };
}

export const orientationJob = new CronJob(
  '0 0 * * *', // every day at midnight (reports on previous day)
  async () => {
    try {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      const startOfDay = new Date(yesterday);
      startOfDay.setHours(0, 0, 0, 0);

      const endOfDay = new Date(yesterday);
      endOfDay.setHours(23, 59, 59, 999);

      const formattedDate = format(startOfDay, "dd MMM yyyy");

      // 1. Users who registered for Free Trial on the reporting day
      const freeTrialSubscriptions = await prisma.subscription.findMany({
        where: {
          plan: {
            isFreeTrial: true,
          },
          OR: [
            {
              createdAt: {
                gte: startOfDay,
                lte: endOfDay,
              },
            },
            {
              user: {
                createdAt: {
                  gte: startOfDay,
                  lte: endOfDay,
                },
              },
            },
          ],
        },
        include: {
          user: true,
          plan: true,
        },
        orderBy: {
          createdAt: "asc",
        },
      });

      // Deduplicate free trial users by user ID
      const uniqueFreeTrialUsers = [];
      const seenTrialUserIds = new Set();
      for (const sub of freeTrialSubscriptions) {
        if (sub.user && !seenTrialUserIds.has(sub.user.id)) {
          seenTrialUserIds.add(sub.user.id);
          uniqueFreeTrialUsers.push(sub);
        }
      }

      // 2. Users who purchased a subscription plan on the reporting day
      const paidSubscriptions = await prisma.subscription.findMany({
        where: {
          plan: {
            isFreeTrial: false,
          },
          OR: [
            {
              createdAt: {
                gte: startOfDay,
                lte: endOfDay,
              },
            },
            {
              payment: {
                status: "COMPLETED",
                updatedAt: {
                  gte: startOfDay,
                  lte: endOfDay,
                },
              },
            },
          ],
        },
        include: {
          user: true,
          plan: true,
          payment: true,
        },
        orderBy: {
          createdAt: "asc",
        },
      });

      // Deduplicate paid subscriptions by subscription ID
      const uniquePaidSubs = [];
      const seenPaidSubIds = new Set();
      for (const sub of paidSubscriptions) {
        if (!seenPaidSubIds.has(sub.id)) {
          seenPaidSubIds.add(sub.id);
          uniquePaidSubs.push(sub);
        }
      }

      if (uniqueFreeTrialUsers.length === 0 && uniquePaidSubs.length === 0) {
        console.log(`[orientationJob] No new free trials or paid plan purchases on ${formattedDate}.`);
        return;
      }

      const formatSubDate = (d) => {
        if (!d) return "—";
        try {
          return format(new Date(d), "dd MMM yyyy");
        } catch {
          return "—";
        }
      };

      const getFormattedAmount = (sub) => {
        if (sub.payment && typeof sub.payment.amount === "number") {
          const symbol = sub.payment.currency === "USD" ? "$" : "₹";
          return `${symbol}${sub.payment.amount}`;
        }
        if (sub.plan?.inrPrice) {
          return `₹${sub.plan.inrPrice}`;
        }
        return "—";
      };

      // Classify free trial users by mobile length without country code
      const validFreeTrialUsers = [];
      const lessThan10TrialUsers = [];
      const greaterThan10TrialUsers = [];

      for (const sub of uniqueFreeTrialUsers) {
        const phoneInfo = classifyPhoneNumber(sub.user?.phoneNumber);
        sub.phoneInfo = phoneInfo;
        if (phoneInfo.category === "valid10") {
          validFreeTrialUsers.push(sub);
        } else if (phoneInfo.category === "lessThan10") {
          lessThan10TrialUsers.push(sub);
        } else {
          greaterThan10TrialUsers.push(sub);
        }
      }

      // Classify paid subscription users by mobile length without country code
      const validPaidSubs = [];
      const lessThan10PaidUsers = [];
      const greaterThan10PaidUsers = [];

      for (const sub of uniquePaidSubs) {
        const phoneInfo = classifyPhoneNumber(sub.user?.phoneNumber);
        sub.phoneInfo = phoneInfo;
        if (phoneInfo.category === "valid10") {
          validPaidSubs.push(sub);
        } else if (phoneInfo.category === "lessThan10") {
          lessThan10PaidUsers.push(sub);
        } else {
          greaterThan10PaidUsers.push(sub);
        }
      }

      // Consolidated lists for irregular / invalid mobile numbers across both Free Trial and Plan Purchases
      const lessThan10List = [
        ...lessThan10TrialUsers.map((sub) => ({ sub, regType: "Free Trial" })),
        ...lessThan10PaidUsers.map((sub) => ({ sub, regType: "Plan Purchase" })),
      ];

      const greaterThan10List = [
        ...greaterThan10TrialUsers.map((sub) => ({ sub, regType: "Free Trial" })),
        ...greaterThan10PaidUsers.map((sub) => ({ sub, regType: "Plan Purchase" })),
      ];

      // Table Rows: 1. Free Trial Registrations (Valid 10 Digits)
      const validFreeTrialRows = validFreeTrialUsers.length > 0
        ? validFreeTrialUsers
            .map(
              (sub, i) => `
                <tr>
                  <td style="padding:8px;border:1px solid #e6eaf2;text-align:center;">${i + 1}</td>
                  <td style="padding:8px;border:1px solid #e6eaf2;font-weight:bold;">${sub.user?.name || "—"}</td>
                  <td style="padding:8px;border:1px solid #e6eaf2;">${sub.user?.phoneNumber || "—"}</td>
                  <td style="padding:8px;border:1px solid #e6eaf2;">
                    ${sub.user?.email ? `<a href="mailto:${sub.user.email}" style="color:#0f62fe;text-decoration:none;">${sub.user.email}</a>` : "—"}
                  </td>
                  <td style="padding:8px;border:1px solid #e6eaf2;">${sub.plan?.name || "Free Trial"}</td>
                  <td style="padding:8px;border:1px solid #e6eaf2;">${formatSubDate(sub.startDate)}</td>
                </tr>`
            )
            .join("")
        : `<tr><td colspan="6" style="padding:12px;border:1px solid #e6eaf2;text-align:center;color:#6b7280;font-style:italic;">No valid 10-digit free trial registrations on this day.</td></tr>`;

      // Table Rows: 2. Plan Purchases (Valid 10 Digits)
      const validPaidPlanRows = validPaidSubs.length > 0
        ? validPaidSubs
            .map(
              (sub, i) => `
                <tr>
                  <td style="padding:8px;border:1px solid #e6eaf2;text-align:center;">${i + 1}</td>
                  <td style="padding:8px;border:1px solid #e6eaf2;font-weight:bold;">${sub.user?.name || "—"}</td>
                  <td style="padding:8px;border:1px solid #e6eaf2;">${sub.user?.phoneNumber || "—"}</td>
                  <td style="padding:8px;border:1px solid #e6eaf2;">
                    ${sub.user?.email ? `<a href="mailto:${sub.user.email}" style="color:#0f62fe;text-decoration:none;">${sub.user.email}</a>` : "—"}
                  </td>
                  <td style="padding:8px;border:1px solid #e6eaf2;">${sub.plan?.name || "Membership"}</td>
                  <td style="padding:8px;border:1px solid #e6eaf2;font-weight:bold;color:#047857;">${getFormattedAmount(sub)}</td>
                  <td style="padding:8px;border:1px solid #e6eaf2;">${formatSubDate(sub.startDate)}</td>
                </tr>`
            )
            .join("")
        : `<tr><td colspan="7" style="padding:12px;border:1px solid #e6eaf2;text-align:center;color:#6b7280;font-style:italic;">No valid 10-digit plan purchases on this day.</td></tr>`;

      // Helper to render issue tables (Section 3 & 4)
      const renderIssueRows = (list, borderCol, highlightCol, emptyMsg) => {
        if (list.length === 0) {
          return `<tr><td colspan="8" style="padding:12px;border:1px solid ${borderCol};text-align:center;color:#6b7280;font-style:italic;">${emptyMsg}</td></tr>`;
        }
        return list
          .map(({ sub, regType }, i) => {
            const typeBadge = regType === "Free Trial"
              ? `<span style="background:#e0f2fe;color:#0369a1;padding:2px 8px;border-radius:12px;font-size:11px;font-weight:600;">Free Trial</span>`
              : `<span style="background:#dcfce7;color:#15803d;padding:2px 8px;border-radius:12px;font-size:11px;font-weight:600;">Paid Plan</span>`;
            const planAndAmount = regType === "Plan Purchase"
              ? `${sub.plan?.name || "Membership"} (${getFormattedAmount(sub)})`
              : (sub.plan?.name || "Free Trial");

            return `
              <tr>
                <td style="padding:8px;border:1px solid ${borderCol};text-align:center;">${i + 1}</td>
                <td style="padding:8px;border:1px solid ${borderCol};font-weight:bold;">${sub.user?.name || "—"}</td>
                <td style="padding:8px;border:1px solid ${borderCol};text-align:center;">${typeBadge}</td>
                <td style="padding:8px;border:1px solid ${borderCol};">${sub.user?.phoneNumber || "—"}</td>
                <td style="padding:8px;border:1px solid ${borderCol};">
                  <span style="font-family:monospace;font-weight:bold;color:${highlightCol};">${sub.phoneInfo?.nationalNumber || "—"}</span>
                  <span style="font-size:11px;color:#6b7280;margin-left:4px;">(${sub.phoneInfo?.digitCount || 0} digits)</span>
                </td>
                <td style="padding:8px;border:1px solid ${borderCol};">
                  ${sub.user?.email ? `<a href="mailto:${sub.user.email}" style="color:#0f62fe;text-decoration:none;">${sub.user.email}</a>` : "—"}
                </td>
                <td style="padding:8px;border:1px solid ${borderCol};">${planAndAmount}</td>
                <td style="padding:8px;border:1px solid ${borderCol};">${formatSubDate(sub.startDate)}</td>
              </tr>`;
          })
          .join("");
      };

      const lessThan10Rows = renderIssueRows(
        lessThan10List,
        "#fecaca",
        "#dc2626",
        "No registrations with mobile numbers less than 10 digits."
      );

      const greaterThan10Rows = renderIssueRows(
        greaterThan10List,
        "#fde68a",
        "#b45309",
        "No registrations with mobile numbers greater than 10 digits."
      );

      const totalCount = uniqueFreeTrialUsers.length + uniquePaidSubs.length;
      const issueCount = lessThan10List.length + greaterThan10List.length;

      const message = `
            <div style="font-family:Arial,Helvetica,sans-serif;background:#f5f7fb;padding:20px;">
              <table role="presentation" cellspacing="0" cellpadding="0" width="100%" style="max-width:850px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;border:1px solid #e6eaf2;">
                <tr>
                  <td style="background:#0f62fe;padding:22px 20px;color:#fff;">
                    <h2 style="margin:0 0 8px 0;font-size:20px;font-weight:bold;">✨ Daily Summary Report – ${formattedDate}</h2>
                    <div style="font-size:13px;line-height:1.6;opacity:0.95;">
                      Total Users: <strong>${totalCount}</strong> &nbsp;|&nbsp;
                      Free Trials: <strong>${uniqueFreeTrialUsers.length}</strong> (${validFreeTrialUsers.length} Valid 10-digit) &nbsp;|&nbsp;
                      Plan Purchases: <strong>${uniquePaidSubs.length}</strong> (${validPaidSubs.length} Valid 10-digit)
                      ${
                        issueCount > 0
                          ? `
                        <div style="margin-top:8px;">
                          <span style="display:inline-block;background:rgba(255,255,255,0.22);padding:4px 10px;border-radius:6px;font-size:12px;">
                            ⚠️ Phone Issues: <strong style="color:#fee2e2;">${lessThan10List.length} &lt; 10 digits</strong> &nbsp;&bull;&nbsp; <strong style="color:#fef08a;">${greaterThan10List.length} &gt; 10 digits</strong>
                          </span>
                        </div>`
                          : ""
                      }
                    </div>
                  </td>
                </tr>
                <tr>
                  <td style="padding:22px 20px;">
                    <!-- 1. Free Trial List (Valid 10 Digits) -->
                    <div style="margin-bottom:28px;">
                      <h3 style="margin:0 0 10px 0;font-size:15px;color:#1e293b;border-bottom:2px solid #0f62fe;padding-bottom:6px;">
                        🎁 1. Users Registered in Free Trial – Valid 10 Digits (${validFreeTrialUsers.length})
                      </h3>
                      <table cellspacing="0" cellpadding="0" width="100%" style="border-collapse:collapse;font-size:13px;">
                        <thead>
                          <tr style="background:#fafbff;">
                            <th style="padding:8px;border:1px solid #e6eaf2;width:35px;">#</th>
                            <th style="padding:8px;border:1px solid #e6eaf2;text-align:left;">Name</th>
                            <th style="padding:8px;border:1px solid #e6eaf2;text-align:left;">Phone</th>
                            <th style="padding:8px;border:1px solid #e6eaf2;text-align:left;">Email</th>
                            <th style="padding:8px;border:1px solid #e6eaf2;text-align:left;">Plan</th>
                            <th style="padding:8px;border:1px solid #e6eaf2;text-align:left;">Start Date</th>
                          </tr>
                        </thead>
                        <tbody>${validFreeTrialRows}</tbody>
                      </table>
                    </div>

                    <!-- 2. Plan Purchase List (Valid 10 Digits) -->
                    <div style="margin-bottom:28px;">
                      <h3 style="margin:0 0 10px 0;font-size:15px;color:#1e293b;border-bottom:2px solid #047857;padding-bottom:6px;">
                        💳 2. Users Who Purchased a Plan – Valid 10 Digits (${validPaidSubs.length})
                      </h3>
                      <table cellspacing="0" cellpadding="0" width="100%" style="border-collapse:collapse;font-size:13px;">
                        <thead>
                          <tr style="background:#fafbff;">
                            <th style="padding:8px;border:1px solid #e6eaf2;width:35px;">#</th>
                            <th style="padding:8px;border:1px solid #e6eaf2;text-align:left;">Name</th>
                            <th style="padding:8px;border:1px solid #e6eaf2;text-align:left;">Phone</th>
                            <th style="padding:8px;border:1px solid #e6eaf2;text-align:left;">Email</th>
                            <th style="padding:8px;border:1px solid #e6eaf2;text-align:left;">Plan</th>
                            <th style="padding:8px;border:1px solid #e6eaf2;text-align:left;">Amount</th>
                            <th style="padding:8px;border:1px solid #e6eaf2;text-align:left;">Start Date</th>
                          </tr>
                        </thead>
                        <tbody>${validPaidPlanRows}</tbody>
                      </table>
                    </div>

                    <!-- 3. Mobile Number < 10 Digits (Without Country Code) -->
                    <div style="margin-bottom:28px;background:${lessThan10List.length > 0 ? '#fef2f2' : '#ffffff'};border:1px solid ${lessThan10List.length > 0 ? '#fecaca' : '#e6eaf2'};border-radius:8px;padding:14px;">
                      <h3 style="margin:0 0 6px 0;font-size:15px;color:#991b1b;border-bottom:2px solid #ef4444;padding-bottom:6px;">
                        ⚠️ 3. Mobile Number &lt; 10 Digits Without Country Code (${lessThan10List.length})
                      </h3>
                      <p style="margin:0 0 10px 0;font-size:12px;color:#7f1d1d;">
                        Users whose mobile number has less than 10 digits after removing country codes (incomplete, short, or missing).
                      </p>
                      <table cellspacing="0" cellpadding="0" width="100%" style="border-collapse:collapse;font-size:13px;background:#ffffff;">
                        <thead>
                          <tr style="background:#fff1f2;">
                            <th style="padding:8px;border:1px solid #fecaca;width:35px;">#</th>
                            <th style="padding:8px;border:1px solid #fecaca;text-align:left;">Name</th>
                            <th style="padding:8px;border:1px solid #fecaca;text-align:center;">Type</th>
                            <th style="padding:8px;border:1px solid #fecaca;text-align:left;">Entered Phone</th>
                            <th style="padding:8px;border:1px solid #fecaca;text-align:left;">Digits (No Code)</th>
                            <th style="padding:8px;border:1px solid #fecaca;text-align:left;">Email</th>
                            <th style="padding:8px;border:1px solid #fecaca;text-align:left;">Plan / Amount</th>
                            <th style="padding:8px;border:1px solid #fecaca;text-align:left;">Start Date</th>
                          </tr>
                        </thead>
                        <tbody>${lessThan10Rows}</tbody>
                      </table>
                    </div>

                    <!-- 4. Mobile Number > 10 Digits (Without Country Code) -->
                    <div style="margin-bottom:10px;background:${greaterThan10List.length > 0 ? '#fffbeb' : '#ffffff'};border:1px solid ${greaterThan10List.length > 0 ? '#fde68a' : '#e6eaf2'};border-radius:8px;padding:14px;">
                      <h3 style="margin:0 0 6px 0;font-size:15px;color:#92400e;border-bottom:2px solid #f59e0b;padding-bottom:6px;">
                        ⚠️ 4. Mobile Number &gt; 10 Digits Without Country Code (${greaterThan10List.length})
                      </h3>
                      <p style="margin:0 0 10px 0;font-size:12px;color:#78350f;">
                        Users whose mobile number has more than 10 digits after removing country codes (extra digits or non-standard format).
                      </p>
                      <table cellspacing="0" cellpadding="0" width="100%" style="border-collapse:collapse;font-size:13px;background:#ffffff;">
                        <thead>
                          <tr style="background:#fefce8;">
                            <th style="padding:8px;border:1px solid #fde68a;width:35px;">#</th>
                            <th style="padding:8px;border:1px solid #fde68a;text-align:left;">Name</th>
                            <th style="padding:8px;border:1px solid #fde68a;text-align:center;">Type</th>
                            <th style="padding:8px;border:1px solid #fde68a;text-align:left;">Entered Phone</th>
                            <th style="padding:8px;border:1px solid #fde68a;text-align:left;">Digits (No Code)</th>
                            <th style="padding:8px;border:1px solid #fde68a;text-align:left;">Email</th>
                            <th style="padding:8px;border:1px solid #fde68a;text-align:left;">Plan / Amount</th>
                            <th style="padding:8px;border:1px solid #fde68a;text-align:left;">Start Date</th>
                          </tr>
                        </thead>
                        <tbody>${greaterThan10Rows}</tbody>
                      </table>
                    </div>
                  </td>
                </tr>
              </table>
            </div>`;

      const subjectWarning = issueCount > 0 ? ` [⚠️ ${issueCount} Mobile Num Issue${issueCount > 1 ? "s" : ""}]` : "";
      const emailSubject = `Daily Report on ${formattedDate} (${totalCount} users: ${uniqueFreeTrialUsers.length} Trials, ${uniquePaidSubs.length} Purchases)${subjectWarning}`;

      await sendEmail("healthy.horizons111@gmail.com", emailSubject, message);
      console.log(
        `[orientationJob] Summary email sent for ${formattedDate} with ${uniqueFreeTrialUsers.length} free trials (${validFreeTrialUsers.length} valid 10-digit), ` +
        `${uniquePaidSubs.length} plan purchases (${validPaidSubs.length} valid 10-digit), ` +
        `${lessThan10List.length} numbers < 10 digits, and ${greaterThan10List.length} numbers > 10 digits.`
      );
    } catch (error) {
      console.error("[orientationJob] Error running orientation job:", error);
    }
  },
  {
    scheduled: true,
    timezone: "Asia/Kolkata",
  }
);

export const dieticianSessionJob = new CronJob(
  '0 0 * * *', // every day at midnight (reports on previous day)
  async () => {
    try {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      const startOfDay = new Date(yesterday);
      startOfDay.setHours(0, 0, 0, 0);

      const endOfDay = new Date(yesterday);
      endOfDay.setHours(23, 59, 59, 999);

      const formattedDate = format(startOfDay, "dd MMM yyyy");

      const registrations = await prisma.dieticianSessionRegistration.findMany({
        where: {
          createdAt: {
            gte: startOfDay,
            lte: endOfDay,
          },
          status: "PAID",
        },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          promocode: true,
          challenge: true,
          amount: true,
        },
      });

      if (registrations.length === 0) {
        console.log(`[dieticianSessionJob] No new dietician registrations on ${formattedDate}.`);
        return;
      }

      const rows = registrations
        .map(
          (r, i) => `
                <tr>
                  <td style="padding:8px;border:1px solid #e6eaf2;text-align:center;">${i + 1}</td>
                  <td style="padding:8px;border:1px solid #e6eaf2;font-weight:bold;">${r.name}</td>
                  <td style="padding:8px;border:1px solid #e6eaf2;">
                    <a href="mailto:${r.email}" style="color:#0f62fe;text-decoration:none;">${r.email}</a>
                  </td>
                  <td style="padding:8px;border:1px solid #e6eaf2;">${r.phone}</td>
                  <td style="padding:8px;border:1px solid #e6eaf2;">${r.challenge || '—'}</td>
                  <td style="padding:8px;border:1px solid #e6eaf2;">₹${r.amount}</td>
                </tr>`
        )
        .join("");

      const message = `
            <div style="font-family:Arial,Helvetica,sans-serif;background:#f5f7fb;padding:20px;">
              <table role="presentation" cellspacing="0" cellpadding="0" width="100%" style="max-width:600px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;border:1px solid #e6eaf2;">
                <tr>
                  <td style="background:#10b981;padding:20px;color:#fff;font-size:18px;font-weight:bold;">
                    🌿 New Dietician Session Registrations on ${formattedDate} (${registrations.length})
                  </td>
                </tr>
                <tr>
                  <td style="padding:20px;">
                    <table cellspacing="0" cellpadding="0" width="100%" style="border-collapse:collapse;">
                      <thead>
                        <tr style="background:#fafbff;">
                          <th style="padding:8px;border:1px solid #e6eaf2;">#</th>
                          <th style="padding:8px;border:1px solid #e6eaf2;text-align:left;">Name</th>
                          <th style="padding:8px;border:1px solid #e6eaf2;text-align:left;">Email</th>
                          <th style="padding:8px;border:1px solid #e6eaf2;text-align:left;">Phone</th>
                          <th style="padding:8px;border:1px solid #e6eaf2;text-align:left;">Challenge</th>
                          <th style="padding:8px;border:1px solid #e6eaf2;text-align:left;">Amount</th>
                        </tr>
                      </thead>
                      <tbody>${rows}</tbody>
                    </table>
                  </td>
                </tr>
              </table>
            </div>`;

      await sendEmail("healthy.horizons111@gmail.com", `New dietician registrations on ${formattedDate} (${registrations.length})`, message);
      console.log(`[dieticianSessionJob] Summary email sent for ${formattedDate} with ${registrations.length} registrations.`);
    } catch (error) {
      console.error("[dieticianSessionJob] Error running dietician session job:", error);
    }
  },
  {
    scheduled: true,
    timezone: "Asia/Kolkata",
  }
);

export const yogaSessionJob = new CronJob(
  '0 0 * * *', // every day at midnight (reports on previous day)
  async () => {
    try {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      const startOfDay = new Date(yesterday);
      startOfDay.setHours(0, 0, 0, 0);

      const endOfDay = new Date(yesterday);
      endOfDay.setHours(23, 59, 59, 999);

      const formattedDate = format(startOfDay, "dd MMM yyyy");

      const registrations = await prisma.yogaSessionRegistration.findMany({
        where: {
          createdAt: {
            gte: startOfDay,
            lte: endOfDay,
          },
          status: "PAID",
        },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          promocode: true,
          challenge: true,
          amount: true,
        },
      });

      if (registrations.length === 0) {
        console.log(`[yogaSessionJob] No new yoga session registrations on ${formattedDate}.`);
        return;
      }

      const rows = registrations
        .map(
          (r, i) => `
                <tr>
                  <td style="padding:8px;border:1px solid #e6eaf2;text-align:center;">${i + 1}</td>
                  <td style="padding:8px;border:1px solid #e6eaf2;font-weight:bold;">${r.name}</td>
                  <td style="padding:8px;border:1px solid #e6eaf2;">
                    <a href="mailto:${r.email}" style="color:#0f62fe;text-decoration:none;">${r.email}</a>
                  </td>
                  <td style="padding:8px;border:1px solid #e6eaf2;">${r.phone}</td>
                  <td style="padding:8px;border:1px solid #e6eaf2;">${r.challenge || '—'}</td>
                  <td style="padding:8px;border:1px solid #e6eaf2;">₹${r.amount}</td>
                </tr>`
        )
        .join("");

      const message = `
            <div style="font-family:Arial,Helvetica,sans-serif;background:#f5f7fb;padding:20px;">
              <table role="presentation" cellspacing="0" cellpadding="0" width="100%" style="max-width:600px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;border:1px solid #e6eaf2;">
                <tr>
                  <td style="background:#10b981;padding:20px;color:#fff;font-size:18px;font-weight:bold;">
                    🧘 New Yoga Session Registrations on ${formattedDate} (${registrations.length})
                  </td>
                </tr>
                <tr>
                  <td style="padding:20px;">
                    <table cellspacing="0" cellpadding="0" width="100%" style="border-collapse:collapse;">
                      <thead>
                        <tr style="background:#fafbff;">
                          <th style="padding:8px;border:1px solid #e6eaf2;">#</th>
                          <th style="padding:8px;border:1px solid #e6eaf2;text-align:left;">Name</th>
                          <th style="padding:8px;border:1px solid #e6eaf2;text-align:left;">Email</th>
                          <th style="padding:8px;border:1px solid #e6eaf2;text-align:left;">Phone</th>
                          <th style="padding:8px;border:1px solid #e6eaf2;text-align:left;">Challenge</th>
                          <th style="padding:8px;border:1px solid #e6eaf2;text-align:left;">Amount</th>
                        </tr>
                      </thead>
                      <tbody>${rows}</tbody>
                    </table>
                  </td>
                </tr>
              </table>
            </div>`;

      await sendEmail("healthy.horizons111@gmail.com", `New yoga session registrations on ${formattedDate} (${registrations.length})`, message);
      console.log(`[yogaSessionJob] Summary email sent for ${formattedDate} with ${registrations.length} registrations.`);
    } catch (error) {
      console.error("[yogaSessionJob] Error running yoga session job:", error);
    }
  },
  {
    scheduled: true,
    timezone: "Asia/Kolkata",
  }
);

