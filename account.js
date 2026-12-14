"use strict";

/* =========================================================
   account.js – Διαχείριση λογαριασμού, σύνδεσης και εγγραφής
   Φορτώνεται ΠΡΙΝ από το app.js σε όλες τις σελίδες.
   Ό,τι έρχεται από τον server μπαίνει με textContent.
   ========================================================= */

// Επιστρέφει σχετικό URL για login με επιστροφή στην τρέχουσα σελίδα
function loginLink() {
  const page = location.pathname.split("/").pop() || "index.html";
  const current = page + location.search;
  return "login.html?next=" + encodeURIComponent(current);
}

// Ελέγχει αν η παράμετρος next είναι ασφαλής εσωτερική σελίδα του site
function getSafeNextUrl() {
  const params = new URLSearchParams(location.search);
  const next = params.get("next");
  if (!next) return "index.html";
  // Απορρίπτουμε εξωτερικά URLs, protocol-relative (//) ή javascript:
  if (/^(https?:)?\/\//i.test(next) || /^[a-z]+:/i.test(next)) {
    return "index.html";
  }
  // Επιτρέπουμε μόνο σχετικά ονόματα αρχείων .html του site (με τυχόν query string)
  if (/^[a-zA-Z0-9_-]+\.html(\?[^#]*)?$/.test(next)) {
    return next;
  }
  return "index.html";
}

// Καλεί μία φορά το GET /api/me και κρατά Promise με τον χρήστη (object) ή null
const currentUser = (async function fetchCurrentUser() {
  try {
    const res = await fetch("api/me");
    const contentType = res.headers.get("Content-Type") || "";
    if (!res.ok || !contentType.includes("application/json")) {
      return null;
    }
    const data = await res.json();
    // Υποστηρίζει είτε { id, name, email } απευθείας είτε { user: { ... } }
    if (data && typeof data === "object") {
      return data.user !== undefined ? data.user : (data.name || data.email ? data : null);
    }
    return null;
  } catch (e) {
    return null;
  }
})();

// Ενημέρωση του <li id="account"> στο μενού κάθε σελίδας
async function enimerosiMenouLogariasmou() {
  const accountLi = document.getElementById("account");
  if (!accountLi) return;

  const user = await currentUser;
  accountLi.textContent = "";

  if (!user) {
    const link = document.createElement("a");
    link.href = loginLink();
    link.textContent = "Σύνδεση";
    if (document.body.dataset.page === "login") {
      link.setAttribute("aria-current", "page");
    }
    accountLi.appendChild(link);
  } else {
    const span = document.createElement("span");
    span.textContent = user.name || user.email || "Χρήστης";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "koumpi koumpi-mikro";
    btn.textContent = "Αποσύνδεση";
    btn.style.marginLeft = "0.5rem";

    btn.addEventListener("click", async () => {
      try {
        await fetch("api/logout", { method: "POST" });
      } catch (e) {
        // Αγνοούμε σφάλμα δικτύου και ανακατευθύνουμε
      }
      location.href = "index.html";
    });

    accountLi.append(span, " ", btn);
  }
}

// Λογική σελίδας Σύνδεσης (login.html)
function selidaLogin() {
  const forma = document.getElementById("forma-login");
  if (!forma) return;

  const minimaServer = document.getElementById("minima-server");

  forma.addEventListener("submit", async (e) => {
    e.preventDefault();
    minimaServer.textContent = "";

    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;

    if (!email || !password) {
      minimaServer.textContent = "Συμπληρώστε email και κωδικό πρόσβασης.";
      return;
    }

    try {
      const res = await fetch("api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const contentType = res.headers.get("Content-Type") || "";
      const data = contentType.includes("application/json") ? await res.json() : {};

      if (res.ok) {
        location.href = getSafeNextUrl();
      } else {
        minimaServer.textContent = data.error || "Αποτυχία σύνδεσης. Ελέγξτε τα στοιχεία σας.";
      }
    } catch (err) {
      minimaServer.textContent = "Ο server δεν απαντά. Δοκιμάστε ξανά σε λίγο.";
    }
  });
}

// Λογική σελίδας Εγγραφής (register.html)
function selidaRegister() {
  const forma = document.getElementById("forma-register");
  if (!forma) return;

  const minimaServer = document.getElementById("minima-server");

  forma.addEventListener("submit", async (e) => {
    e.preventDefault();
    minimaServer.textContent = "";

    const name = document.getElementById("reg-name").value.trim();
    const email = document.getElementById("reg-email").value.trim();
    const password = document.getElementById("reg-password").value;

    if (!name || !email || !password) {
      minimaServer.textContent = "Συμπληρώστε όλα τα πεδία.";
      return;
    }

    try {
      const res = await fetch("api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password })
      });
      const contentType = res.headers.get("Content-Type") || "";
      const data = contentType.includes("application/json") ? await res.json() : {};

      if (res.ok) {
        location.href = getSafeNextUrl();
      } else {
        minimaServer.textContent = data.error || "Αποτυχία εγγραφής. Δοκιμάστε ξανά.";
      }
    } catch (err) {
      minimaServer.textContent = "Ο server δεν απαντά. Δοκιμάστε ξανά σε λίγο.";
    }
  });
}

// Εκκίνηση account.js
document.addEventListener("DOMContentLoaded", () => {
  enimerosiMenouLogariasmou();
  if (document.body.dataset.page === "login") selidaLogin();
  if (document.body.dataset.page === "register") selidaRegister();
});