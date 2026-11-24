/** Prepared translations, not a live translation service. Each index is one call turn. */
export const DEMO_LANGUAGES = [
  { code: "en", name: "English" },
  { code: "es", name: "Spanish" },
  { code: "it", name: "Italian" },
  { code: "pt", name: "Portuguese" },
  { code: "fr", name: "French" },
] as const;
export type DemoLanguage = typeof DEMO_LANGUAGES[number]["code"];
export const DEMO_DIALOGUE: Record<DemoLanguage, readonly string[]> = {
  en: [
    "Hello, I need help with my reservation.",
    "Of course. Can you provide your reservation number?",
    "Yes, it is 48271.",
    "Thank you. Let me check the details.",
    "Your reservation is confirmed for tomorrow.",
    "Perfect, thank you very much!",
  ],
  es: [
    "Hola, necesito ayuda con mi reserva.",
    "Claro. ¿Me puede dar su número de reserva?",
    "Sí, es 48271.",
    "Gracias. Permítame revisar los detalles.",
    "Su reserva está confirmada para mañana.",
    "¡Perfecto, muchas gracias!",
  ],
  it: [
    "Buongiorno, ho bisogno di aiuto con la mia prenotazione.",
    "Certamente. Può fornirmi il numero della prenotazione?",
    "Sì, è 48271.",
    "Grazie. Mi lasci controllare i dettagli.",
    "La sua prenotazione è confermata per domani.",
    "Perfetto, grazie mille!",
  ],
  pt: [
    "Olá, preciso de ajuda com a minha reserva.",
    "Claro. Pode me informar o número da sua reserva?",
    "Sim, é 48271.",
    "Obrigado. Vou verificar os detalhes.",
    "Sua reserva está confirmada para amanhã.",
    "Perfeito, muito obrigado!",
  ],
  fr: [
    "Bonjour, j’ai besoin d’aide avec ma réservation.",
    "Bien sûr. Pouvez-vous me donner votre numéro de réservation ?",
    "Oui, c’est le 48271.",
    "Merci. Je vais vérifier les détails.",
    "Votre réservation est confirmée pour demain.",
    "Parfait, merci beaucoup !",
  ],
};
export const demoLanguageName = (code: DemoLanguage) => DEMO_LANGUAGES.find(item => item.code === code)!.name;

export function translationTurn(step: number, who: string, customer: DemoLanguage, agent: DemoLanguage) {
  const source = who === "Customer" ? customer : agent;
  const target = who === "Customer" ? agent : customer;
  return { source, target, original: DEMO_DIALOGUE[source][step], translated: DEMO_DIALOGUE[target][step] };
}
