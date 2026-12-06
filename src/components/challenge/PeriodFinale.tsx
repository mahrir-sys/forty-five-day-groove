import { useEffect, useRef, useState } from "react";
import { format } from "date-fns";
import { Award, RotateCcw, Trophy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useLanguage } from "@/hooks/use-language";
import { isPeriodDone, parseISODate, periodSummary, startNewPeriod, TOTAL_DAYS, type AppState } from "@/lib/challenge";
import { celebrateFinale, victoryFeedback } from "@/lib/check-feedback";
import { buildDiplomaPdf, saveFile } from "@/lib/diploma";
import { finaleCopy } from "@/lib/finale-copy";

/** Builds and saves the diploma for the current period, in the app language. */
function useDiploma(state: AppState, today: string) {
  const { language, dateLocale, challengeName } = useLanguage();
  const c = finaleCopy[language];
  return () => {
    const summary = periodSummary(state, today);
    if (!summary) return;
    const date = (iso: string) => format(parseISODate(iso), "d MMM yyyy", { locale: dateLocale });
    try {
      const blob = buildDiplomaPdf({
        brand: "45 days",
        title: c.diplomaTitle,
        subtitle: c.diplomaSubtitle,
        awarded: c.awarded,
        name: state.firstName?.trim() || null,
        period: `${date(summary.start)} – ${date(summary.end)}`,
        stats: [
          { label: c.fullDays, value: `${summary.completedDays}/${TOTAL_DAYS}` },
          { label: c.done, value: `${summary.percent}%` },
          { label: c.bestStreak, value: String(summary.bestStreak) },
          { label: c.checks, value: String(summary.totalChecks) },
        ],
        challengesTitle: c.challenges,
        challenges: summary.challenges.map((item) => ({
          name: challengeName(item.name),
          detail: `${item.checkedDays}/${item.elapsedDays} ${c.days} · ${item.percent}%`,
        })),
        more: c.more,
        issued: `${c.issued} ${date(today)}`,
      });
      void saveFile(blob, `${c.fileName}-${summary.end}.pdf`);
    } catch {
      toast.error(c.diplomaError);
    }
  };
}

/** Shown under the day's list once the period is done: export the diploma or start the next period. */
export function FinishActions({ state, today, update }: { state: AppState; today: string; update: (fn: (s: AppState) => AppState) => void }) {
  const { language } = useLanguage();
  const c = finaleCopy[language];
  const exportDiploma = useDiploma(state, today);
  return (
    <div className="mt-4 flex flex-col gap-2">
      <Button variant="outline" className="h-12 rounded-xl bg-card" onClick={exportDiploma}><Award />{c.exportDiploma}</Button>
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="outline" className="h-12 rounded-xl bg-card"><RotateCcw />{c.newPeriod}</Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{c.newPeriodTitle}</AlertDialogTitle>
            <AlertDialogDescription>{c.newPeriodText}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{c.cancel}</AlertDialogCancel>
            <AlertDialogAction onClick={() => update((s) => startNewPeriod(s, today))}>{c.start}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

/** One-time finish celebration per period: fanfare, vibration, confetti and a summary of the whole journey. */
export function VictoryScreen({ state, today, sound, vibration, ready }: { state: AppState; today: string; sound: boolean; vibration: boolean; ready: boolean }) {
  const { language } = useLanguage();
  const c = finaleCopy[language];
  const [open, setOpen] = useState(false);
  const shown = useRef("");
  const done = isPeriodDone(state, today);
  const exportDiploma = useDiploma(state, today);
  useEffect(() => {
    if (!ready || !done || !state.startDate) return;
    const key = `45days:victory:${state.startDate}`;
    if (shown.current === key) return;
    shown.current = key;
    try { if (localStorage.getItem(key)) return; localStorage.setItem(key, "1"); } catch {}
    setOpen(true);
    victoryFeedback(sound, vibration);
    void celebrateFinale();
  }, [ready, done, state.startDate]); // eslint-disable-line react-hooks/exhaustive-deps
  const summary = open ? periodSummary(state, today) : null;
  const name = state.firstName?.trim();
  const stats = summary ? [
    { label: c.fullDays, value: `${summary.completedDays}/${TOTAL_DAYS}` },
    { label: c.done, value: `${summary.percent}%` },
    { label: c.bestStreak, value: String(summary.bestStreak) },
    { label: c.checks, value: String(summary.totalChecks) },
  ] : [];
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-h-[92dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-3xl border-primary/40 text-center">
        <div className="bg-flame shadow-glow animate-pop mx-auto mt-2 flex size-24 items-center justify-center rounded-full text-primary-foreground">
          <Trophy className="size-12" strokeWidth={1.75} />
        </div>
        <DialogTitle className="font-display text-3xl font-extrabold leading-tight tracking-tight">
          {name ? `${name}, ${c.victoryTitle.charAt(0).toLocaleLowerCase()}${c.victoryTitle.slice(1)}` : c.victoryTitle}
        </DialogTitle>
        <DialogDescription className="text-base leading-relaxed text-foreground">{c.victoryLead}</DialogDescription>
        <dl className="mt-2 grid grid-cols-2 gap-2">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-2xl border bg-card px-3 py-3">
              <dd className="font-display text-3xl font-extrabold tabular-nums text-primary">{stat.value}</dd>
              <dt className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{stat.label}</dt>
            </div>
          ))}
        </dl>
        <div className="mt-3 flex flex-col gap-2">
          <Button variant="flame" className="h-12 rounded-xl" onClick={exportDiploma}><Award />{c.exportDiploma}</Button>
          <Button variant="ghost" className="h-12 rounded-xl" onClick={() => setOpen(false)}>{c.close}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
