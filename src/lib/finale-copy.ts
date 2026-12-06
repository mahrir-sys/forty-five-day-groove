import type { Language } from "./i18n";

/** Texts for the period finish: victory screen, finish buttons and the diploma. */
export const finaleCopy: Record<Language, {
  victoryTitle: string; victoryLead: string; fullDays: string; done: string; bestStreak: string; checks: string;
  exportDiploma: string; newPeriod: string; newPeriodTitle: string; newPeriodText: string; start: string; cancel: string; close: string;
  diplomaError: string; diplomaTitle: string; diplomaSubtitle: string; awarded: string; period: string; challenges: string; days: string; issued: string; more: string; fileName: string;
}> = {
  en: {
    victoryTitle: "45 days complete!", victoryLead: "You made it all the way to the finish. Every check was a promise you kept to yourself.",
    fullDays: "Complete days", done: "Completed", bestStreak: "Longest streak", checks: "Checks",
    exportDiploma: "Export diploma", newPeriod: "Start new period", newPeriodTitle: "Start a new 45-day period?",
    newPeriodText: "Your challenges are kept. All checks from this period are cleared and day 1 starts today, with new daily quotes. Export your diploma first if you want to keep the result.",
    start: "Start", cancel: "Cancel", close: "Close", diplomaError: "Could not create the diploma. Please try again.",
    diplomaTitle: "DIPLOMA", diplomaSubtitle: "for a completed 45-day challenge", awarded: "Awarded to", period: "Period", challenges: "Challenges", days: "days", issued: "Issued", more: "more", fileName: "45-days-diploma",
  },
  sv: {
    victoryTitle: "45 dagar i mål!", victoryLead: "Du tog dig hela vägen till målgången. Varje bock var ett löfte du höll till dig själv.",
    fullDays: "Hela dagar", done: "Avklarat", bestStreak: "Längsta svit", checks: "Avbockningar",
    exportDiploma: "Exportera diplom", newPeriod: "Starta ny period", newPeriodTitle: "Starta en ny 45-dagarsperiod?",
    newPeriodText: "Dina utmaningar behålls. Alla avbockningar från den här perioden raderas och dag 1 startar idag, med nya dagliga citat. Exportera diplomet först om du vill spara resultatet.",
    start: "Starta", cancel: "Avbryt", close: "Stäng", diplomaError: "Det gick inte att skapa diplomet. Försök igen.",
    diplomaTitle: "DIPLOM", diplomaSubtitle: "för fullföljd 45-dagarsutmaning", awarded: "Tilldelas", period: "Period", challenges: "Utmaningar", days: "dagar", issued: "Utfärdat", more: "till", fileName: "45-days-diplom",
  },
  fr: {
    victoryTitle: "45 jours accomplis !", victoryLead: "Vous êtes allé jusqu’au bout. Chaque défi validé était une promesse tenue envers vous-même.",
    fullDays: "Jours complets", done: "Accompli", bestStreak: "Plus longue série", checks: "Défis validés",
    exportDiploma: "Exporter le diplôme", newPeriod: "Commencer une nouvelle période", newPeriodTitle: "Commencer une nouvelle période de 45 jours ?",
    newPeriodText: "Vos défis sont conservés. Toutes les validations de cette période sont effacées et le jour 1 commence aujourd’hui, avec de nouvelles citations. Exportez d’abord votre diplôme si vous voulez garder le résultat.",
    start: "Commencer", cancel: "Annuler", close: "Fermer", diplomaError: "Impossible de créer le diplôme. Réessayez.",
    diplomaTitle: "DIPLÔME", diplomaSubtitle: "pour un défi de 45 jours accompli", awarded: "Décerné à", period: "Période", challenges: "Défis", days: "jours", issued: "Délivré le", more: "de plus", fileName: "45-days-diplome",
  },
};
