/**
 * JAGMAAN Portfolio — Secure Google Sheets CRM Backend (Google Apps Script)
 *
 * ZERO SECRETS IN GITHUB:
 * Configure these Script Properties in Apps Script:
 *   Project Settings -> Script Properties:
 *     SPREADSHEET_ID       = Your private Google Sheet ID
 *     ADMIN_EMAIL          = Email for notifications (e.g. alljagmaan@gmail.com)
 *     ADMIN_DASHBOARD_URL  = https://jagmaan-singh.github.io/portfolio/admin/
 *     ADMIN_PASSWORD_SALT  = (auto-created by setAdminPassword)
 *     ADMIN_PASSWORD_HASH  = (auto-created by setAdminPassword)
 *
 * One-time setup in Apps Script Editor:
 *   1. Paste this file into Code.gs and save.
 *   2. Add SPREADSHEET_ID, ADMIN_EMAIL, ADMIN_DASHBOARD_URL in Script Properties.
 *   3. Run setAdminPassword("your-strong-password-here") once — then remove the password string.
 *   4. Run setupCRM() once to create/format the "Inquiries" tab and status dropdown.
 *   5. Deploy -> New deployment -> Web app:
 *        Execute as: Me
 *        Who has access: Anyone
 *   6. Copy the generated .../exec URL into js/config.js -> crmApiUrl.
 */

const SHEET_NAME = "Inquiries";

const HEADERS = [
  "Inquiry ID",
  "Submission Date",
  "Client Name",
  "Email Address",
  "WhatsApp Number",
  "Business Name",
  "Business Type",
  "Service Required",
  "Project Description",
  "Budget",
  "Preferred Contact Method",
  "Inquiry Status",
  "Follow-up Notes"
];

const ALLOWED_BUSINESS_TYPES = [
  "Restaurant",
  "Café",
  "Gym",
  "Coaching Centre",
  "Retail Shop",
  "Personal Brand",
  "Other"
];

const ALLOWED_SERVICES = [
  "Website Development",
  "AI Agent Automation",
  "WhatsApp Automation",
  "Google Sheets Integration",
  "Complete Business Automation",
  "Other"
];

const ALLOWED_CONTACT_METHODS = ["WhatsApp", "Email", "Either"];

const ALLOWED_STATUSES = [
  "New",
  "Contacted",
  "Discussion Scheduled",
  "Proposal Sent",
  "In Progress",
  "Completed",
  "Not Interested"
];

const SESSION_TTL_SECONDS = 21600; // 6 hours
const IDEMPOTENCY_TTL_SECONDS = 600; // 10 minutes
const MAX_SUBMISSIONS_PER_CONTACT_PER_HOUR = 3;
const MAX_GLOBAL_SUBMISSIONS_PER_10_MIN = 30;
const MAX_LOGIN_FAILURES_PER_15_MIN = 5;

/* =========================================================================
   HTTP Entry Points
   ========================================================================= */

function doGet() {
  return jsonOut({
    ok: true,
    service: "JAGMAAN CRM API",
    timestamp: new Date().toISOString()
  });
}

function doPost(e) {
  try {
    const raw = e && e.postData && e.postData.contents ? e.postData.contents : "";
    if (!raw || raw.length > 20000) {
      return jsonOut({ ok: false, error: "Invalid request payload." });
    }

    let body;
    try {
      body = JSON.parse(raw);
    } catch (err) {
      return jsonOut({ ok: false, error: "Malformed JSON body." });
    }

    const action = String(body.action || "").trim();
    switch (action) {
      case "inquiry.create":
        return handleCreateInquiry(body);
      case "admin.login":
        return handleAdminLogin(body);
      case "admin.logout":
        return handleAdminLogout(body);
      case "admin.list":
        return handleAdminList(body);
      case "admin.update":
        return handleAdminUpdate(body);
      default:
        return jsonOut({ ok: false, error: "Unknown action." });
    }
  } catch (err) {
    console.error("doPost error:", err);
    return jsonOut({ ok: false, error: "Server error. Please try again later." });
  }
}

/* =========================================================================
   Public Inquiry Creation (Form -> Private Sheet -> Email Notification)
   ========================================================================= */

function handleCreateInquiry(body) {
  const cache = CacheService.getScriptCache();

  // 1. Honeypot check (hidden input bots fill)
  if (cleanText(body.website, 200) !== "") {
    return jsonOut({ ok: false, error: "Submission rejected by spam filter." });
  }

  // 2. Minimum form fill time check (bots submit in < 1.5s)
  const elapsedMs = Number(body.elapsedMs);
  if (isFinite(elapsedMs) && elapsedMs >= 0 && elapsedMs < 1500) {
    return jsonOut({ ok: false, error: "Please take a moment to review your inquiry before submitting." });
  }

  // 3. Idempotency check (prevents double-saves on retry / double-click)
  const submissionId = cleanText(body.submissionId, 80);
  if (submissionId) {
    const existingJson = cache.get("idem_" + submissionId);
    if (existingJson) {
      return jsonOut(JSON.parse(existingJson));
    }
  }

  // 4. Validate & normalize fields
  const clientName = cleanText(body.clientName, 120);
  const email = cleanText(body.email, 160).toLowerCase();
  const whatsapp = cleanText(body.whatsapp, 32);
  const businessName = cleanText(body.businessName, 140);
  const businessType = cleanText(body.businessType, 60);
  const serviceRequired = cleanText(body.serviceRequired, 80);
  const description = cleanText(body.projectDescription, 2500);
  const budget = cleanText(body.budget, 80);
  const preferredContact = cleanText(body.preferredContactMethod, 30) || "Either";

  if (clientName.length < 2) {
    return jsonOut({ ok: false, error: "Please enter your full name." });
  }
  if (!email && !whatsapp) {
    return jsonOut({ ok: false, error: "Please provide either an email address or a WhatsApp number." });
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return jsonOut({ ok: false, error: "Please enter a valid email address." });
  }
  const phoneDigits = whatsapp.replace(/\D/g, "");
  if (whatsapp && (phoneDigits.length < 7 || phoneDigits.length > 15)) {
    return jsonOut({ ok: false, error: "Please enter a valid WhatsApp number (7-15 digits)." });
  }
  if (ALLOWED_BUSINESS_TYPES.indexOf(businessType) === -1) {
    return jsonOut({ ok: false, error: "Please select a valid business type." });
  }
  if (ALLOWED_SERVICES.indexOf(serviceRequired) === -1) {
    return jsonOut({ ok: false, error: "Please select a valid service." });
  }
  if (description.length < 10) {
    return jsonOut({ ok: false, error: "Please describe your project (at least 10 characters)." });
  }
  if (ALLOWED_CONTACT_METHODS.indexOf(preferredContact) === -1) {
    return jsonOut({ ok: false, error: "Please choose a valid preferred contact method." });
  }

  // 5. Rate limiting
  const globalKey = "rl_global_10m";
  const globalCount = Number(cache.get(globalKey) || "0");
  if (globalCount >= MAX_GLOBAL_SUBMISSIONS_PER_10_MIN) {
    return jsonOut({ ok: false, error: "Too many inquiries right now. Please try again in a few minutes." });
  }

  const contactIdentity = email || phoneDigits;
  const contactKey = "rl_c_" + sha256Hex(contactIdentity).slice(0, 24);
  const contactCount = Number(cache.get(contactKey) || "0");
  if (contactCount >= MAX_SUBMISSIONS_PER_CONTACT_PER_HOUR) {
    return jsonOut({
      ok: false,
      error: "We already received multiple inquiries from this contact recently. Please wait an hour or message directly on WhatsApp."
    });
  }

  // 6. Save to Google Sheets under script lock
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);

  let inquiryId;
  let submittedAt;

  try {
    const sheet = getOrCreateSheet_();
    const tz = Session.getScriptTimeZone() || "Asia/Kolkata";
    const now = new Date();
    submittedAt = Utilities.formatDate(now, tz, "yyyy-MM-dd HH:mm:ss");
    const dayStamp = Utilities.formatDate(now, tz, "yyyyMMdd");
    const rand = Utilities.getUuid().replace(/-/g, "").slice(0, 4).toUpperCase();
    inquiryId = "JGM-" + dayStamp + "-" + rand;

    const rowValues = [
      inquiryId,
      submittedAt,
      sanitizeCell_(clientName),
      sanitizeCell_(email),
      sanitizeCell_(whatsapp),
      sanitizeCell_(businessName),
      sanitizeCell_(businessType),
      sanitizeCell_(serviceRequired),
      sanitizeCell_(description),
      sanitizeCell_(budget),
      sanitizeCell_(preferredContact),
      "New",
      ""
    ];

    sheet.appendRow(rowValues);
    SpreadsheetApp.flush();

    cache.put(globalKey, String(globalCount + 1), 600);
    cache.put(contactKey, String(contactCount + 1), 3600);
  } finally {
    lock.releaseLock();
  }

  // 7. Cache idempotency result immediately after row is safely saved
  const savedPayload = {
    ok: true,
    inquiryId: inquiryId,
    submittedAt: submittedAt,
    status: "New"
  };
  if (submissionId) {
    cache.put("idem_" + submissionId, JSON.stringify(savedPayload), IDEMPOTENCY_TTL_SECONDS);
  }

  // 8. Send owner email notification in a separate try/catch so failure never duplicates or breaks saving
  let notificationSent = false;
  try {
    notificationSent = sendOwnerNotification_({
      inquiryId,
      submittedAt,
      clientName,
      email,
      whatsapp,
      businessName,
      businessType,
      serviceRequired,
      description,
      budget,
      preferredContact
    });
  } catch (mailErr) {
    console.error("Notification email failed (inquiry already saved):", inquiryId, mailErr);
  }

  savedPayload.notificationSent = notificationSent;
  return jsonOut(savedPayload);
}

/* =========================================================================
   Admin Authentication & CRM API
   ========================================================================= */

function handleAdminLogin(body) {
  const cache = CacheService.getScriptCache();
  const failKey = "admin_login_failures";
  const fails = Number(cache.get(failKey) || "0");

  if (fails >= MAX_LOGIN_FAILURES_PER_15_MIN) {
    return jsonOut({
      ok: false,
      error: "Too many failed login attempts. Please wait 15 minutes and try again."
    });
  }

  const password = String(body.password || "");
  if (!password) {
    return jsonOut({ ok: false, error: "Please enter the admin password." });
  }

  const props = PropertiesService.getScriptProperties();
  const salt = props.getProperty("ADMIN_PASSWORD_SALT");
  const expectedHash = props.getProperty("ADMIN_PASSWORD_HASH");
  if (!salt || !expectedHash) {
    return jsonOut({
      ok: false,
      error: "Admin password is not configured yet. Run setAdminPassword() in Apps Script."
    });
  }

  const actualHash = sha256Hex(salt + ":" + password);
  if (!constantTimeEqual_(actualHash, expectedHash)) {
    cache.put(failKey, String(fails + 1), 900);
    return jsonOut({ ok: false, error: "Incorrect admin password." });
  }

  cache.remove(failKey);
  const token = Utilities.getUuid().replace(/-/g, "") + Utilities.getUuid().replace(/-/g, "");
  cache.put("sess_" + token, "1", SESSION_TTL_SECONDS);

  return jsonOut({
    ok: true,
    token: token,
    expiresInMinutes: Math.floor(SESSION_TTL_SECONDS / 60)
  });
}

function handleAdminLogout(body) {
  const token = cleanText(body.token, 128);
  if (token) {
    CacheService.getScriptCache().remove("sess_" + token);
  }
  return jsonOut({ ok: true });
}

function handleAdminList(body) {
  if (!isAuthorized_(body.token)) {
    return jsonOut({ ok: false, error: "Unauthorized. Please sign in again.", code: "UNAUTHORIZED" });
  }

  const sheet = getOrCreateSheet_();
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) {
    return jsonOut({
      ok: true,
      inquiries: [],
      summary: { total: 0, newCount: 0, inProgressCount: 0, completedCount: 0 }
    });
  }

  const values = sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getDisplayValues();
  const inquiries = [];
  const summary = { total: 0, newCount: 0, inProgressCount: 0, completedCount: 0 };

  for (let i = values.length - 1; i >= 0; i--) {
    const r = values[i];
    if (!r[0]) continue;
    const status = r[11] || "New";
    summary.total++;
    if (status === "New") summary.newCount++;
    if (status === "In Progress" || status === "Discussion Scheduled" || status === "Proposal Sent") {
      summary.inProgressCount++;
    }
    if (status === "Completed") summary.completedCount++;

    inquiries.push({
      inquiryId: r[0],
      submissionDate: r[1],
      clientName: r[2],
      email: r[3],
      whatsapp: r[4],
      businessName: r[5],
      businessType: r[6],
      serviceRequired: r[7],
      projectDescription: r[8],
      budget: r[9],
      preferredContactMethod: r[10],
      inquiryStatus: status,
      followUpNotes: r[12]
    });
  }

  return jsonOut({ ok: true, inquiries: inquiries, summary: summary });
}

function handleAdminUpdate(body) {
  if (!isAuthorized_(body.token)) {
    return jsonOut({ ok: false, error: "Unauthorized. Please sign in again.", code: "UNAUTHORIZED" });
  }

  const inquiryId = cleanText(body.inquiryId, 60);
  const newStatus = cleanText(body.inquiryStatus, 40);
  const notes = cleanText(body.followUpNotes, 2500);

  if (!inquiryId) {
    return jsonOut({ ok: false, error: "Missing inquiry ID." });
  }
  if (ALLOWED_STATUSES.indexOf(newStatus) === -1) {
    return jsonOut({ ok: false, error: "Invalid inquiry status." });
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);

  try {
    const sheet = getOrCreateSheet_();
    const lastRow = sheet.getLastRow();
    if (lastRow <= 1) {
      return jsonOut({ ok: false, error: "Inquiry not found." });
    }

    const ids = sheet.getRange(2, 1, lastRow - 1, 1).getDisplayValues();
    let targetRow = -1;
    for (let i = 0; i < ids.length; i++) {
      if (ids[i][0] === inquiryId) {
        targetRow = i + 2;
        break;
      }
    }

    if (targetRow === -1) {
      return jsonOut({ ok: false, error: "Inquiry not found." });
    }

    sheet.getRange(targetRow, 12).setValue(newStatus);
    sheet.getRange(targetRow, 13).setValue(sanitizeCell_(notes));
    SpreadsheetApp.flush();

    return jsonOut({
      ok: true,
      inquiryId: inquiryId,
      inquiryStatus: newStatus,
      followUpNotes: notes
    });
  } finally {
    lock.releaseLock();
  }
}

/* =========================================================================
   Setup Helpers (Run manually inside Apps Script Editor only)
   ========================================================================= */

/**
 * Run once inside the Apps Script editor with your chosen password.
 * Stores only a salted SHA-256 hash in Script Properties.
 * Clear the password argument from the editor immediately after running!
 */
function setAdminPassword(plainPassword) {
  if (!plainPassword || String(plainPassword).length < 8) {
    throw new Error("Admin password must be at least 8 characters long.");
  }
  const salt = Utilities.getUuid();
  const hash = sha256Hex(salt + ":" + String(plainPassword));
  PropertiesService.getScriptProperties().setProperties({
    ADMIN_PASSWORD_SALT: salt,
    ADMIN_PASSWORD_HASH: hash
  });
  Logger.log("Admin password hash saved securely in Script Properties.");
}

/**
 * Creates/validates the "Inquiries" tab, headers, formatting & status dropdown.
 */
function setupCRM() {
  const sheet = getOrCreateSheet_();
  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  sheet.setFrozenRows(1);

  const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
  headerRange
    .setFontWeight("bold")
    .setBackground("#F0B52B")
    .setFontColor("#171614")
    .setHorizontalAlignment("left");

  const rule = SpreadsheetApp.newDataValidation()
    .requireValueInList(ALLOWED_STATUSES, true)
    .setAllowInvalid(false)
    .build();
  sheet.getRange(2, 12, 500, 1).setDataValidation(rule);

  Logger.log("CRM sheet setup complete on tab: " + SHEET_NAME);
}

/* =========================================================================
   Internal Utilities
   ========================================================================= */

function getSpreadsheet_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty("SPREADSHEET_ID");
  if (!id) {
    throw new Error("Missing SPREADSHEET_ID in Script Properties.");
  }
  return SpreadsheetApp.openById(id);
}

function getOrCreateSheet_() {
  const ss = getSpreadsheet_();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function sendOwnerNotification_(d) {
  const props = PropertiesService.getScriptProperties();
  const ownerEmail =
    props.getProperty("ADMIN_EMAIL") || Session.getEffectiveUser().getEmail();
  const dashboardUrl =
    props.getProperty("ADMIN_DASHBOARD_URL") ||
    "https://jagmaan-singh.github.io/portfolio/admin/";

  if (!ownerEmail) return false;

  const subject = `[New Inquiry ${d.inquiryId}] ${d.serviceRequired} — ${d.clientName}`;
  const plainBody =
    `New inquiry received on your portfolio website!\n\n` +
    `Inquiry ID: ${d.inquiryId}\n` +
    `Date: ${d.submittedAt}\n` +
    `Client Name: ${d.clientName}\n` +
    `Email: ${d.email || "—"}\n` +
    `WhatsApp: ${d.whatsapp || "—"}\n` +
    `Business Name: ${d.businessName || "—"}\n` +
    `Business Type: ${d.businessType}\n` +
    `Service Required: ${d.serviceRequired}\n` +
    `Estimated Budget: ${d.budget || "—"}\n` +
    `Preferred Contact: ${d.preferredContact}\n\n` +
    `Project Description:\n${d.description}\n\n` +
    `Open Admin Dashboard: ${dashboardUrl}\n`;

  const htmlBody = `
    <div style="font-family:Arial,sans-serif;max-width:580px;margin:0 auto;background:#f3eee4;padding:24px;border:2px solid #171614;border-radius:14px;">
      <div style="background:#f0b52b;padding:14px 18px;border:2px solid #171614;border-radius:10px;margin-bottom:18px;">
        <div style="font-size:12px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;">JAGMAAN CRM • New Inquiry</div>
        <h2 style="margin:6px 0 0;color:#171614;">${escHtml_(d.serviceRequired)}</h2>
      </div>
      <table style="width:100%;border-collapse:collapse;background:#fbf8f1;border:2px solid #171614;font-size:14px;">
        <tr><td style="padding:8px 12px;font-weight:bold;border-bottom:1px solid #d8d1c2;">Inquiry ID</td><td style="padding:8px 12px;border-bottom:1px solid #d8d1c2;">${escHtml_(d.inquiryId)}</td></tr>
        <tr><td style="padding:8px 12px;font-weight:bold;border-bottom:1px solid #d8d1c2;">Client Name</td><td style="padding:8px 12px;border-bottom:1px solid #d8d1c2;">${escHtml_(d.clientName)}</td></tr>
        <tr><td style="padding:8px 12px;font-weight:bold;border-bottom:1px solid #d8d1c2;">Email</td><td style="padding:8px 12px;border-bottom:1px solid #d8d1c2;">${escHtml_(d.email || "—")}</td></tr>
        <tr><td style="padding:8px 12px;font-weight:bold;border-bottom:1px solid #d8d1c2;">WhatsApp</td><td style="padding:8px 12px;border-bottom:1px solid #d8d1c2;">${escHtml_(d.whatsapp || "—")}</td></tr>
        <tr><td style="padding:8px 12px;font-weight:bold;border-bottom:1px solid #d8d1c2;">Business</td><td style="padding:8px 12px;border-bottom:1px solid #d8d1c2;">${escHtml_(d.businessName || "—")} (${escHtml_(d.businessType)})</td></tr>
        <tr><td style="padding:8px 12px;font-weight:bold;border-bottom:1px solid #d8d1c2;">Budget</td><td style="padding:8px 12px;border-bottom:1px solid #d8d1c2;">${escHtml_(d.budget || "Not specified")}</td></tr>
        <tr><td style="padding:8px 12px;font-weight:bold;">Preferred Contact</td><td style="padding:8px 12px;">${escHtml_(d.preferredContact)}</td></tr>
      </table>
      <div style="margin-top:16px;padding:12px 14px;background:#fbf8f1;border:2px solid #171614;border-radius:10px;">
        <div style="font-size:12px;font-weight:bold;text-transform:uppercase;color:#4e4b45;margin-bottom:6px;">Project Description</div>
        <div style="white-space:pre-wrap;color:#171614;font-size:14px;">${escHtml_(d.description)}</div>
      </div>
      <div style="margin-top:18px;text-align:center;">
        <a href="${escHtml_(dashboardUrl)}" style="display:inline-block;padding:12px 22px;background:#f0b52b;color:#171614;border:2px solid #171614;border-radius:10px;font-weight:bold;text-decoration:none;">Open Admin Dashboard &rarr;</a>
      </div>
    </div>
  `;

  MailApp.sendEmail({
    to: ownerEmail,
    subject: subject,
    body: plainBody,
    htmlBody: htmlBody,
    replyTo: d.email || ownerEmail
  });

  return true;
}

function isAuthorized_(token) {
  const t = cleanText(token, 128);
  if (!t) return false;
  return CacheService.getScriptCache().get("sess_" + t) === "1";
}

function cleanText(val, maxLen) {
  if (val === null || val === undefined) return "";
  const cleaned = String(val)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim();
  return cleaned.length > maxLen ? cleaned.slice(0, maxLen) : cleaned;
}

/**
 * Neutralize spreadsheet formula injection (=, +, -, @, tab, CR).
 * Prefixing with single quote keeps display text clean (e.g. +91 79733 32121).
 */
function sanitizeCell_(val) {
  const s = String(val || "");
  if (!s) return "";
  if (/^[=+\-@\t\r]/.test(s)) {
    return "'" + s;
  }
  return s;
}

function escHtml_(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sha256Hex(input) {
  const bytes = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    String(input),
    Utilities.Charset.UTF_8
  );
  return bytes
    .map(function (b) {
      const v = b < 0 ? b + 256 : b;
      return ("0" + v.toString(16)).slice(-2);
    })
    .join("");
}

function constantTimeEqual_(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
