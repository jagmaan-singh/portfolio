/**
 * JAGMAAN CRM — Private Admin Dashboard Controller
 * Authenticates solely against the configured Apps Script Web App backend.
 * Zero credentials or inquiry data exist in this file.
 */
(function () {
  "use strict";

  const CFG = window.JAGMAAN_CONFIG || {};
  const TOKEN_KEY = "jagmaan_crm_session_token";
  let allInquiries = [];
  let activeInquiry = null;

  const loginView = document.getElementById("loginView");
  const dashboardView = document.getElementById("dashboardView");
  const refreshBtn = document.getElementById("refreshBtn");
  const logoutBtn = document.getElementById("logoutBtn");
  const configWarning = document.getElementById("configWarning");
  const loginForm = document.getElementById("loginForm");
  const loginBtn = document.getElementById("loginBtn");
  const loginError = document.getElementById("loginError");
  const dashError = document.getElementById("dashError");
  const toastEl = document.getElementById("toast");
  const detailModal = document.getElementById("detailModal");

  const apiUrl = () => String(CFG.crmApiUrl || "").trim();
  const getToken = () => sessionStorage.getItem(TOKEN_KEY) || "";
  const setToken = (t) => (t ? sessionStorage.setItem(TOKEN_KEY, t) : sessionStorage.removeItem(TOKEN_KEY));

  let toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2500);
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function statusClass(s) {
    return "status-" + String(s || "New").replace(/[^a-zA-Z]/g, "");
  }

  async function apiPost(payload) {
    const url = apiUrl();
    if (!url) {
      throw new Error("CRM backend URL (crmApiUrl) is not configured in js/config.js.");
    }
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error((data && data.error) || "Request failed.");
    }
    return data;
  }

  function setAuthenticatedUI(authenticated) {
    loginView.hidden = authenticated;
    dashboardView.hidden = !authenticated;
    refreshBtn.hidden = !authenticated;
    logoutBtn.hidden = !authenticated;
  }

  async function loadInquiries() {
    dashError.hidden = true;
    refreshBtn.disabled = true;
    refreshBtn.textContent = "Refreshing...";
    try {
      const data = await apiPost({ action: "admin.list", token: getToken() });
      if (!data.ok) {
        if (data.code === "UNAUTHORIZED") {
          setToken("");
          setAuthenticatedUI(false);
          loginError.textContent = "Session expired. Please sign in again.";
          loginError.hidden = false;
          return;
        }
        throw new Error(data.error || "Failed to load inquiries.");
      }

      allInquiries = Array.isArray(data.inquiries) ? data.inquiries : [];
      const sum = data.summary || { total: 0, newCount: 0, inProgressCount: 0, completedCount: 0 };
      document.getElementById("kpiTotal").textContent = sum.total;
      document.getElementById("kpiNew").textContent = sum.newCount;
      document.getElementById("kpiActive").textContent = sum.inProgressCount;
      document.getElementById("kpiDone").textContent = sum.completedCount;

      renderTable();
    } catch (err) {
      dashError.textContent = err.message || "Could not load inquiries.";
      dashError.hidden = false;
    } finally {
      refreshBtn.disabled = false;
      refreshBtn.textContent = "Refresh";
    }
  }

  function getFiltered() {
    const q = document.getElementById("searchInput").value.trim().toLowerCase();
    const fSvc = document.getElementById("filterService").value;
    const fBiz = document.getElementById("filterBusiness").value;
    const fSt = document.getElementById("filterStatus").value;

    return allInquiries.filter((row) => {
      if (fSvc && row.serviceRequired !== fSvc) return false;
      if (fBiz && row.businessType !== fBiz) return false;
      if (fSt && row.inquiryStatus !== fSt) return false;
      if (q) {
        const hay = [
          row.inquiryId,
          row.clientName,
          row.businessName,
          row.email,
          row.whatsapp,
          row.serviceRequired
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderTable() {
    const list = getFiltered();
    const tbody = document.getElementById("inquiriesTbody");
    const empty = document.getElementById("emptyState");
    document.getElementById("resultsCount").textContent =
      `Showing ${list.length} of ${allInquiries.length} inquiries`;

    if (list.length === 0) {
      tbody.innerHTML = "";
      empty.hidden = false;
      return;
    }

    empty.hidden = true;
    tbody.innerHTML = list
      .map(
        (r) => `
      <tr>
        <td style="font-family:var(--font-mono);font-size:0.76rem;font-weight:700;white-space:nowrap;">${esc(r.inquiryId)}</td>
        <td style="font-family:var(--font-mono);font-size:0.74rem;color:var(--ink-soft);white-space:nowrap;">${esc(r.submissionDate)}</td>
        <td>
          <span class="client-primary">${esc(r.clientName)}</span>
          <span class="client-sub">${esc(r.businessName || r.businessType)}</span>
        </td>
        <td>
          <span class="client-primary">${esc(r.serviceRequired)}</span>
          <span class="client-sub">${esc(r.businessType)}${r.budget ? " • " + esc(r.budget) : ""}</span>
        </td>
        <td>
          <span class="client-sub" style="display:block;color:var(--ink);">${esc(r.whatsapp || "—")}</span>
          <span class="client-sub">${esc(r.email || "—")}</span>
        </td>
        <td><span class="status-badge ${statusClass(r.inquiryStatus)}">${esc(r.inquiryStatus)}</span></td>
        <td><button type="button" class="btn btn-yellow btn-sm" data-open-id="${esc(r.inquiryId)}">View / Manage</button></td>
      </tr>`
      )
      .join("");

    tbody.querySelectorAll("[data-open-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const rec = allInquiries.find((x) => x.inquiryId === btn.getAttribute("data-open-id"));
        if (rec) openDetail(rec);
      });
    });
  }

  function openDetail(rec) {
    activeInquiry = rec;
    document.getElementById("detailId").textContent = rec.inquiryId;
    document.getElementById("detailTitle").textContent = rec.clientName;
    document.getElementById("detailSub").textContent =
      `${rec.businessName || "No business name"} • ${rec.businessType}`;
    document.getElementById("detailDate").textContent = rec.submissionDate || "—";
    document.getElementById("detailBizType").textContent = rec.businessType || "—";
    document.getElementById("detailService").textContent = rec.serviceRequired || "—";
    document.getElementById("detailBudget").textContent = rec.budget || "Not specified";
    document.getElementById("detailEmail").textContent = rec.email || "—";
    document.getElementById("detailWhatsapp").textContent = rec.whatsapp || "—";
    document.getElementById("detailPref").textContent = rec.preferredContactMethod || "Either";
    document.getElementById("detailBizName").textContent = rec.businessName || "—";
    document.getElementById("detailDesc").textContent = rec.projectDescription || "—";
    document.getElementById("detailStatusSelect").value = rec.inquiryStatus || "New";
    document.getElementById("detailNotes").value = rec.followUpNotes || "";
    document.getElementById("updateStatusMsg").textContent = "";

    const waBtn = document.getElementById("detailWaBtn");
    const digits = String(rec.whatsapp || "").replace(/\D/g, "");
    if (digits.length >= 7) {
      const normalized = digits.length === 10 ? "91" + digits : digits;
      const msg = encodeURIComponent(
        `Hi ${rec.clientName}! This is Jagmaan following up on your ${rec.serviceRequired} inquiry (Ref: ${rec.inquiryId}).`
      );
      waBtn.href = `https://wa.me/${normalized}?text=${msg}`;
      waBtn.style.display = "inline-flex";
    } else {
      waBtn.style.display = "none";
    }

    const mailBtn = document.getElementById("detailMailBtn");
    if (rec.email) {
      const subj = encodeURIComponent(`Following up on your inquiry [${rec.inquiryId}] — Jagmaan`);
      const body = encodeURIComponent(
        `Hi ${rec.clientName},\n\nThanks for reaching out about ${rec.serviceRequired} (Ref: ${rec.inquiryId}).\n\nBest,\nJagmaan`
      );
      mailBtn.href = `mailto:${rec.email}?subject=${subj}&body=${body}`;
      mailBtn.style.display = "inline-flex";
    } else {
      mailBtn.style.display = "none";
    }

    detailModal.hidden = false;
    document.body.classList.add("modal-open");
  }

  function closeDetail() {
    detailModal.hidden = true;
    document.body.classList.remove("modal-open");
    activeInquiry = null;
  }

  function csvCell(v) {
    let s = String(v || "");
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return `"${s.replace(/"/g, '""')}"`;
  }

  function exportCsv() {
    const list = getFiltered();
    if (!list.length) {
      toast("No rows to export.");
      return;
    }
    const headers = [
      "Inquiry ID", "Submission Date", "Client Name", "Email Address",
      "WhatsApp Number", "Business Name", "Business Type", "Service Required",
      "Project Description", "Budget", "Preferred Contact Method",
      "Inquiry Status", "Follow-up Notes"
    ];
    const rows = [
      headers.map(csvCell).join(","),
      ...list.map((r) =>
        [
          r.inquiryId, r.submissionDate, r.clientName, r.email,
          r.whatsapp, r.businessName, r.businessType, r.serviceRequired,
          r.projectDescription, r.budget, r.preferredContactMethod,
          r.inquiryStatus, r.followUpNotes
        ]
          .map(csvCell)
          .join(",")
      )
    ];
    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `jagmaan-inquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast("Exported CSV.");
  }

  // Events
  if (!apiUrl()) {
    configWarning.hidden = false;
  }

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    loginError.hidden = true;
    const password = document.getElementById("adminPassword").value;
    if (!password) {
      loginError.textContent = "Please enter your admin password.";
      loginError.hidden = false;
      return;
    }
    loginBtn.disabled = true;
    loginBtn.textContent = "Verifying...";
    try {
      const data = await apiPost({ action: "admin.login", password });
      if (!data.ok || !data.token) {
        throw new Error((data && data.error) || "Sign in failed.");
      }
      setToken(data.token);
      document.getElementById("adminPassword").value = "";
      setAuthenticatedUI(true);
      await loadInquiries();
      toast("Signed in to CRM.");
    } catch (err) {
      loginError.textContent = err.message || "Could not sign in.";
      loginError.hidden = false;
    } finally {
      loginBtn.disabled = false;
      loginBtn.textContent = "Sign In to CRM →";
    }
  });

  logoutBtn.addEventListener("click", async () => {
    const t = getToken();
    setToken("");
    setAuthenticatedUI(false);
    allInquiries = [];
    if (t && apiUrl()) {
      apiPost({ action: "admin.logout", token: t }).catch(() => {});
    }
    toast("Signed out.");
  });

  refreshBtn.addEventListener("click", loadInquiries);
  ["searchInput", "filterService", "filterBusiness", "filterStatus"].forEach((id) => {
    document.getElementById(id).addEventListener("input", renderTable);
    document.getElementById(id).addEventListener("change", renderTable);
  });

  document.getElementById("clearFiltersBtn").addEventListener("click", () => {
    document.getElementById("searchInput").value = "";
    document.getElementById("filterService").value = "";
    document.getElementById("filterBusiness").value = "";
    document.getElementById("filterStatus").value = "";
    renderTable();
  });
  document.getElementById("exportCsvBtn").addEventListener("click", exportCsv);

  document.getElementById("closeDetailBtn").addEventListener("click", closeDetail);
  detailModal.addEventListener("click", (e) => {
    if (e.target === detailModal) closeDetail();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !detailModal.hidden) closeDetail();
  });

  document.getElementById("updateForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!activeInquiry) return;
    const btn = document.getElementById("saveUpdateBtn");
    const msg = document.getElementById("updateStatusMsg");
    const newStatus = document.getElementById("detailStatusSelect").value;
    const notes = document.getElementById("detailNotes").value.trim();

    btn.disabled = true;
    btn.textContent = "Saving...";
    msg.textContent = "";
    try {
      const data = await apiPost({
        action: "admin.update",
        token: getToken(),
        inquiryId: activeInquiry.inquiryId,
        inquiryStatus: newStatus,
        followUpNotes: notes
      });
      if (!data.ok) {
        if (data.code === "UNAUTHORIZED") {
          closeDetail();
          setToken("");
          setAuthenticatedUI(false);
          loginError.textContent = "Session expired. Please sign in again.";
          loginError.hidden = false;
          return;
        }
        throw new Error(data.error || "Update failed.");
      }

      activeInquiry.inquiryStatus = newStatus;
      activeInquiry.followUpNotes = notes;
      // Recompute KPIs locally and re-render table immediately
      let newCount = 0;
      let activeCount = 0;
      let doneCount = 0;
      allInquiries.forEach((r) => {
        if (r.inquiryStatus === "New") newCount++;
        if (["In Progress", "Discussion Scheduled", "Proposal Sent"].includes(r.inquiryStatus)) activeCount++;
        if (r.inquiryStatus === "Completed") doneCount++;
      });
      document.getElementById("kpiNew").textContent = newCount;
      document.getElementById("kpiActive").textContent = activeCount;
      document.getElementById("kpiDone").textContent = doneCount;

      renderTable();
      msg.textContent = "Saved to Google Sheets ✓";
      toast("Inquiry updated.");
    } catch (err) {
      msg.textContent = "Error: " + (err.message || "Could not update.");
    } finally {
      btn.disabled = false;
      btn.textContent = "Save Changes to Sheet";
    }
  });

  // Auto-restore session if token still valid
  if (getToken() && apiUrl()) {
    setAuthenticatedUI(true);
    loadInquiries();
  }
})();
