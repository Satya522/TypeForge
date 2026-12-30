# Privacy Policy

**Last Updated:** December 31, 2026 &nbsp;·&nbsp; `typeforge://legal/privacy`  
Plain English. No tracking gimmicks. Just the facts about how TypeForge protects your typing data.

---

> *"We build typing tools for precision and speed—never surveillance. We collect only what is strictly required to run your workspace, compute analytics, and keep your account secure."*

---

## 1. The Bottom Line

At TypeForge, we treat your keystroke telemetry and account details with strict confidentiality. We never sell, rent, or trade your personal information to advertisers or third-party data brokers.

---

## 2. What We Collect

We keep our stored footprint minimal:

| Data Type | Purpose | Retention |
| :--- | :--- | :--- |
| **Account Data** | Email, handle, and avatar via Email, Google, or GitHub OAuth (`NextAuth`). | Until account deletion |
| **Typing Metrics** | WPM, accuracy, weak-key heatmaps, curriculum stars, Evolution badges, and game scores. | Until account deletion |
| **Runtime Logs** | Request metadata (IP, browser hint, error traces) for security, anti-cheat, and uptime. | Rolling operational window |

Credential passwords are stored exclusively using cryptographic hashing—never in plain text.

---

## 3. What We Never Collect

- **Third-Party Ad Profiles:** We do not build behavioral advertising segments or sell user traits.
- **Hidden Keylogging Outside Sessions:** Keystrokes are recorded only inside active practice drills, lessons, races, or arcade modes.
- **Arbitrary Clipboard / Private Files:** Code practice snippets and custom practice text run solely inside the active typing buffer.

---

## 4. How We Use & Protect Your Data

1. **Performance Engine & Analytics:** Generating weak-key drills, speed curves, and mastery progression across your dashboard.
2. **Encrypted Storage:** Persistent data is stored in encrypted PostgreSQL databases hosted on **Supabase** over TLS, with authenticated **NextAuth** HTTP-only session tokens.
3. **Multiplayer & Leaderboards:** Maintaining accurate global rankings, verified high scores, and sprint synchronization.

---

## 5. Your Rights & Control

You own your data and can act on it anytime:

- **Export Analytics:** Download your recorded typing metrics directly from [Analytics](/analytics).
- **Delete Account:** Permanently wipe your profile and all associated typing history from [Settings](/settings). Deletion is irreversible.

---

## 6. Changes & Contact

We may update this Privacy Policy as new training modes or platform capabilities launch. Significant updates will change the revision date at the top of this document.

Questions or formal deletion requests: **[support@typeforge.com](mailto:support@typeforge.com)**

[Terms of Service](/terms) · [Cookie Policy](/cookies)
