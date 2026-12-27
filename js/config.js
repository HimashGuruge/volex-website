/**
 * VOLEX — site configuration.
 * All mutable brand/contact/domain/form values live here.
 * Empty strings are pre-launch placeholders — fill before launch.
 */
const CONFIG = {
  brand: {
    name: "VOLEX", // settled brand (2026-12-27) — keep configurable (SPEC.md §1)
    tagline: "We Don't Just Market. We Engineer Growth."
  },

  contact: {
    email: "",      // TODO pre-launch: business email (also the form fallback)
    whatsapp: "",   // TODO pre-launch: optional, shown on Contact page
    social: {
      facebook: "", // TODO pre-launch
      instagram: "",
      linkedin: "",
      tiktok: ""
    }
  },

  form: {
    service: "web3forms",
    endpoint: "https://api.web3forms.com/submit",
    accessKey: ""   // TODO pre-launch: Web3Forms access key (free account).
                    // While empty, the contact form shows an honest
                    // email/mailto fallback — never a fake "sent".
  },

  domain: "",       // TODO pre-launch: base URL (https://...) for canonical/OG/sitemap

  analytics: null   // placeholder — GA4 or privacy-friendly counter added later (one line)
};