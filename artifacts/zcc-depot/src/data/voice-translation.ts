export const TRANSLATION_PATH = "/features/real-time-voice-translation";
export const TRANSLATION_DOC = "https://support.zendesk.com/hc/en-us/articles/11202642705434-About-real-time-voice-translation-in-Contact-Center-EAP";
export const TRANSLATION_LANGUAGES = ["Arabic", "Chinese", "Dutch", "English", "French", "German", "Hindi", "Italian", "Japanese", "Korean", "Polish", "Portuguese", "Spanish", "Swedish", "Turkish"];
export const TRANSLATION_LINES = [
  { es: "Hola, necesito ayuda con mi reserva.", en: "Hello, I need help with my reservation.", who: "Customer", note: "The customer speaks Spanish; the agent receives translated English. Allow a brief pause between turns." },
  { es: "Claro. ¿Me puede dar su número de reserva?", en: "Of course. Can you provide your reservation number?", who: "Agent", note: "Now the direction reverses: the agent speaks English and the customer hears Spanish." },
  { es: "Sí, es 48271.", en: "Yes, it is 48271.", who: "Customer", note: "Repeat and confirm names and numbers. AI translation can make mistakes." },
  { es: "Gracias. Permítame revisar los detalles.", en: "Thank you. Let me check the details.", who: "Agent", note: "The agent stays in the call workflow. This simulation is not connected to a reservation system." },
  { es: "Su reserva está confirmada para mañana.", en: "Your reservation is confirmed for tomorrow.", who: "Agent", note: "Confirm the outcome clearly. This is fictional dialogue, not a real booking or lookup." },
  { es: "¡Perfecto, muchas gracias!", en: "Perfect, thank you very much!", who: "Customer", note: "Close by confirming understanding, then validate supported languages and EAP eligibility before proposing the feature." },
];
export const TRANSLATION_LIMITS = [
  ["Availability", "Early access for eligible native Contact Center accounts only; contact your Zendesk account executive or customer success manager. Access, usage limits and availability can change."],
  ["Permissions and setup", "Agents need permission to make Contact Center voice calls. After eligibility is confirmed, an admin enables the EAP. The agent’s language comes from their Zendesk profile; the customer’s language can be set in a contact flow or selected by the agent."],
  ["Call types", "Multi-party calls, transferred calls, monitoring/barge scenarios and video calls are not supported while translation is on. Hold, mute and wrap-up work as normal; transfer is unavailable while translating."],
  ["Language and quality", "The documentation lists 15 supported languages. Quality and latency vary with language, audio, accents and network conditions. Confirm names, addresses, numbers and specialist terms."],
  ["Recording and transcription", "The EAP Help Center says recordings and transcripts reflect audio heard by the customer, without the agent’s original speech alongside its translation. It does not create a separate bilingual transcript. The launch article describes broader recording options; validate actual account behavior with Zendesk rather than promising both originals."],
  ["Duration and connectivity", "Translation can end after approximately one hour, or stop under poor network conditions. Turn it back on manually when appropriate after the connection improves."],
  ["Compliance and disclosure", "The EAP documentation requires a Play prompt block in each Amazon Connect flow that can route calls to translation, informing callers of recording and AI transcription/translation. Follow your organization’s consent, privacy and retention policies."],
] as const;
export const TRANSLATION_SOURCES = [
  { label: "Zendesk Help Center — feature-specific EAP requirements", href: TRANSLATION_DOC },
  { label: "Zendesk launch announcement — September 10, 2026", href: "https://www.zendesk.com/newsroom/articles/zendesk-expands-contact-center-voice-support-across-languages/" },
  { label: "Zendesk Contact Center product page", href: "https://www.zendesk.com/service/contact-center/" },
  { label: "About Zendesk Contact Center", href: "https://support.zendesk.com/hc/en-us/articles/9459059241626-About-Zendesk-Contact-Center" },
  { label: "Zendesk language support by product", href: "https://support.zendesk.com/hc/en-us/articles/4408821324826-Zendesk-language-support-by-product" },
  { label: "Official demo linked from the launch announcement", href: "https://zendesk.wistia.com/s/y88dfq7tpjevmc6" },
];
