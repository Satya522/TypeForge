<div align="center" class="not-prose mb-8 flex flex-col items-center text-center">
  <div class="mb-6 inline-flex items-center overflow-hidden rounded-md border border-white/15 text-[11px] font-bold uppercase tracking-[0.16em] shadow-[0_0_28px_rgba(0,212,184,0.2)]">
    <span class="bg-[#121926] px-3.5 py-1.5 text-slate-200">Privacy Policy</span>
    <span class="bg-[#00d4b8] px-3.5 py-1.5 text-[#031210]">TypeForge Security</span>
  </div>
  <h1 class="bg-gradient-to-r from-white via-white to-white/60 bg-clip-text text-4xl font-bold tracking-tight text-transparent md:text-6xl">
    Privacy Policy
  </h1>
  <p class="mt-4 max-w-2xl text-base font-medium leading-relaxed text-white/75 md:text-lg">
    Your typing data belongs to you. Zero tracking gimmicks—just transparent security for your workspace.
  </p>
  <p class="mt-3 font-mono text-xs uppercase tracking-[0.14em] text-white/45">
    Effective December 31, 2026 &nbsp;·&nbsp; NextAuth + Supabase Encrypted
  </p>
</div>

---

## 🔒 Our Privacy Commitment

At TypeForge, transparency is built into the product. A typing platform should sharpen your muscle memory—never act as ad-tech spyware. This policy explains what we collect, why it exists, and how we protect it.

> We build tools for precision and speed—never surveillance. We collect only the bare minimum required to power your typing analytics, curriculum progression, and account security.

---

## 📦 What We Collect

We keep our stored data footprint strictly focused on core product features:

| Data Type | Purpose | Retention |
| :--- | :--- | :--- |
| **Account Information** | Email, username/handle, and avatar via Email, Google, or GitHub OAuth (`NextAuth`). | Until account deletion |
| **Typing Telemetry** | Speed (WPM), accuracy, weak-key error heatmaps, lesson stars, and Evolution badges. | Until account deletion |
| **Operational Logs** | Request metadata (IP hint, browser type, error traces) for anti-cheat and uptime. | Rolling operational window |

Credential passwords are always hashed cryptographically—never stored in plain text.

---

## 🚫 What We NEVER Collect

- **❌ Ad-Tech Profiles:** We do not sell behavioral profiles or personal details to third-party advertisers.
- **❌ Off-Session Keylogging:** Keystrokes are captured solely inside active typing drills, tests, races, and games.
- **❌ Private Clipboard / Repo Scans:** Code practice snippets and custom text stay inside your typing session.

---

## 🛡️ How We Protect Your Data

TypeForge follows modern security defaults across authentication and storage:

1. **Encrypted PostgreSQL Storage:** User records and performance metrics reside on **Supabase** with TLS encryption in transit and encryption at rest.
2. **Scoped Session Security:** Authentication runs via **NextAuth** using signed HTTP-only session cookies and OAuth tokens.
3. **Server-Side Ownership Checks:** Profile updates, analytics exports, and curriculum completions validate authenticated user ownership on the server.

---

## 🎛️ Your Rights & Control

You retain complete control over everything stored under your account:

- **Export Analytics:** Download your typing history and metrics directly from [Analytics](/analytics).
- **Instant Account Wipe:** Update your profile or permanently delete your account and metrics anytime in [Settings](/settings).

---

## 📬 Contact Us About Privacy

If you have questions regarding this policy or want to request manual data deletion, reach out directly.

<div align="center" class="not-prose mt-10 flex flex-col items-center gap-5">
  <a href="mailto:support@typeforge.com" class="inline-flex items-center overflow-hidden rounded-md border border-[#00d4b8]/40 text-xs font-bold uppercase tracking-[0.15em] shadow-[0_0_24px_rgba(0,212,184,0.18)] transition hover:scale-[1.02]">
    <span class="bg-[#121926] px-3.5 py-2 text-slate-200">Contact Privacy Team</span>
    <span class="bg-[#00d4b8] px-3.5 py-2 text-[#031210]">support@typeforge.com</span>
  </a>
  <div class="flex flex-wrap items-center justify-center gap-4 text-sm text-white/50">
    <a href="/terms" class="transition hover:text-[#00d4b8]">Terms of Service</a>
    <span>·</span>
    <a href="/cookies" class="transition hover:text-[#00d4b8]">Cookie Policy</a>
  </div>
</div>
