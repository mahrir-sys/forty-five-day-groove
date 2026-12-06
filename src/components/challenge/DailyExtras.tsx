import { useEffect, useRef, useState } from 'react';
import { Target, Volume2, Vibrate, X, Check, NotebookPen, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Sheet, SheetContent, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { useLanguage } from '@/hooks/use-language';
import { type AppState, dayNumber, isNotApplicable, toggleNotApplicable } from '@/lib/challenge';
import { canOpenDailyCoaching, coachingChallenge, milestone, saveReflection } from '@/lib/engagement';
import { coachingText } from '@/lib/coaching';
import { engagementCopy } from '@/lib/engagement-copy';
import { celebrate, checkFeedback, SOUND_PROFILES, type SoundProfile } from '@/lib/check-feedback';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { personalText } from '@/lib/personalization';
export function Reflection({state,date,update}:{state:AppState;date:string;update:(fn:(s:AppState)=>AppState)=>void}){
 const {language}=useLanguage();const c=engagementCopy[language];const [text,setText]=useState(state.reflections?.[date]??'');const [saved,setSaved]=useState(false);
 useEffect(()=>{setText(state.reflections?.[date]??'');setSaved(false);},[date,state.reflections]);
 return <section className="mt-9 border-t pt-6"><h2 className="flex items-center gap-2 text-sm font-semibold"><NotebookPen className="size-4 text-primary"/>{c.reflection}</h2><Textarea aria-label={c.reflection} placeholder={c.placeholder} maxLength={1000} className="mt-3 min-h-24 resize-y" value={text} onChange={e=>{setText(e.target.value);setSaved(false);}}/><div className="mt-2 flex items-center justify-between"><span className="text-xs text-muted-foreground">{text.length}/1000</span><Button variant="ghost" onClick={()=>{update(s=>saveReflection(s,date,text));setSaved(true);}}><Check/>{saved?c.saved:c.save}</Button></div></section>;
}
const profileCopy={
 en:{label:'Sound profile',check:'Play check',final:'Play last check',names:{harmonic:'Harmonic',click:'Classic click',zen:'Zen chimes',arcade:'8-bit arcade'}},
 sv:{label:'Ljudprofil',check:'Provlyssna bock',final:'Provlyssna sista bock',names:{harmonic:'Harmonisk',click:'Klassiskt klick',zen:'Zen/klockspel',arcade:'8-bit/arkad'}},
 fr:{label:'Profil sonore',check:'Écouter la coche',final:'Écouter la dernière coche',names:{harmonic:'Harmonique',click:'Clic classique',zen:'Carillon zen',arcade:'Arcade 8 bits'}},
} as const;
export function FeedbackControls({sound,vibration,setSound,setVibration,profile,setProfile}:{sound:boolean;vibration:boolean;setSound:(v:boolean)=>void;setVibration:(v:boolean)=>void;profile:SoundProfile;setProfile:(v:SoundProfile)=>void}){
 const {language}=useLanguage();const c=engagementCopy[language];const p=profileCopy[language];return <div className="mt-5"><div className="flex flex-wrap gap-5 text-xs text-muted-foreground"><label className="flex items-center gap-2"><Volume2 className="size-4"/>{c.sound}<Switch aria-label={c.sound} checked={sound} onCheckedChange={setSound}/></label><label className="flex items-center gap-2"><Vibrate className="size-4"/>{c.vibration}<Switch aria-label={c.vibration} checked={vibration} onCheckedChange={setVibration}/></label></div>
 <div className="mt-4"><span className="text-xs text-muted-foreground">{p.label}</span><Select value={profile} onValueChange={v=>setProfile(v as SoundProfile)}><SelectTrigger aria-label={p.label} className="mt-2"><SelectValue/></SelectTrigger><SelectContent>{SOUND_PROFILES.map(id=><SelectItem key={id} value={id}>{p.names[id]}</SelectItem>)}</SelectContent></Select>
 <div className="mt-2 flex flex-wrap gap-2"><Button type="button" size="sm" variant="outline" onClick={()=>checkFeedback(true,false,false,profile)}><Volume2/>{p.check}</Button><Button type="button" size="sm" variant="outline" onClick={()=>checkFeedback(true,false,true,profile)}><Sparkles/>{p.final}</Button></div></div></div>;
}
const skipCopy={en:'Skip reflection',sv:'Hoppa över reflektion',fr:'Passer la réflexion'} as const;
export function FocusList({state,today,onCheck,onExit,update}:{state:AppState;today:string;onCheck:(id:string)=>void;onExit:()=>void;update:(fn:(s:AppState)=>AppState)=>void}){
 const {language,challengeName}=useLanguage();const c=engagementCopy[language];const remaining=state.challenges.filter(item=>!(state.log[today]??[]).includes(item.id)&&!isNotApplicable(state,today,item.id));
 const [text,setText]=useState(state.reflections?.[today]??'');
 const [open,setOpen]=useState(true);
 const close=()=>{setOpen(false);window.setTimeout(onExit,250);};
 const saveAndExit=()=>{if(text.trim())update(s=>saveReflection(s,today,text));close();};
 const skip={en:'Skip today',sv:'Hoppa över',fr:'Passer'}[language];
 return <Sheet open={open} onOpenChange={o=>{if(!o)close();}}><SheetContent side="bottom" className="mx-auto h-[100dvh] max-h-[100dvh] max-w-md overflow-y-auto rounded-t-3xl border-t bg-background px-5"><SheetTitle className="flex items-center gap-2 text-base font-normal text-primary"><Target className="size-4"/>45 days</SheetTitle><SheetDescription className="sr-only">{c.remaining}</SheetDescription><h1 className="mt-8 text-3xl font-bold">{c.remaining}</h1><p className="mt-2 text-muted-foreground">{remaining.length} / {state.challenges.length}</p><ul className="mt-8 space-y-4">{remaining.map(item=><li key={item.id} className="relative"><Button variant="outline" className="h-auto min-h-24 w-full justify-start whitespace-normal gap-4 px-5 pb-8 pt-6 text-left text-2xl leading-snug" onClick={()=>onCheck(item.id)}><span className="size-8 shrink-0 rounded-full border-2 border-primary"/><span className="min-w-0 break-words">{challengeName(item.name)}</span></Button><button type="button" onClick={()=>update(s=>toggleNotApplicable(s,today,item.id))} aria-label={`${skip}: ${challengeName(item.name)}`} className="absolute bottom-2 right-4 rounded-full px-2 py-0.5 text-xs text-muted-foreground/70 hover:text-foreground">{skip}</button></li>)}</ul>{!remaining.length&&<div role="status" className="mt-12 animate-in fade-in slide-in-from-bottom-4 duration-500"><Check className="size-12 text-primary"/><p className="mt-5 text-2xl font-display">{c.complete}</p>
 <section className="mt-8"><h2 className="flex items-center gap-2 text-sm font-semibold"><NotebookPen className="size-4 text-primary"/>{c.reflection}</h2><Textarea aria-label={c.reflection} placeholder={c.placeholder} maxLength={1000} className="mt-3 min-h-28 resize-y" value={text} onChange={e=>setText(e.target.value)}/><div className="mt-4 flex flex-col gap-2"><Button onClick={saveAndExit} disabled={!text.trim()}><Check/>{c.save}</Button><Button variant="ghost" onClick={close}>{skipCopy[language]}</Button></div></section></div>}</SheetContent></Sheet>;
}
export function CoachingAndMilestones({state,today}:{state:AppState;today:string}){
 const {language,challengeName}=useLanguage();const c=engagementCopy[language];const checkedOpen=useRef('');const [challengeId,setChallengeId]=useState<string|null>(null);const [milestoneDay,setMilestoneDay]=useState<number|null>(null);
 useEffect(()=>{
  if(!canOpenDailyCoaching(new Date().getHours()))return;
  const key=`45days:opened:${state.startDate}:${today}`;
  if(checkedOpen.current===key)return;checkedOpen.current=key;
  try{if(localStorage.getItem(key))return;localStorage.setItem(key,'1');}catch{}
  setChallengeId(coachingChallenge(state,today)?.id??null);
 },[state,today]);
 const reached=milestone(state,today);
 useEffect(()=>{
  if(!reached||reached===45)return; // day 45 has its own finish celebration (PeriodFinale)
  const key=`45days:milestone:${state.startDate}:${reached}`;
  try{if(localStorage.getItem(key))return;localStorage.setItem(key,'1');}catch{}
  setMilestoneDay(reached);void celebrate(true);
 },[reached,state.startDate]);
 const challenge=state.challenges.find(item=>item.id===challengeId);
 const advice=coachingText(challenge?.name??'',dayNumber(state.startDate??today,today),language);
 const dismiss=()=>{setChallengeId(null);document.getElementById('today-list')?.scrollIntoView({block:'start'});};
 const words=milestoneDay===7||milestoneDay===23||milestoneDay===40||milestoneDay===45?c.milestones[milestoneDay]:'';
 return <><Sheet open={Boolean(challenge)} onOpenChange={open=>{if(!open)dismiss();}}><SheetContent side="bottom" className="mx-auto max-w-md max-h-[90dvh] overflow-y-auto"><Target className="mb-4 size-6 text-primary"/><SheetTitle>{c.coach}</SheetTitle><SheetDescription className="mt-3">{personalText(advice.opening,state.firstName)}</SheetDescription><h3 className="mt-5 break-words text-xl">{challenge?challengeName(challenge.name):''}</h3>{(['benefit','tip','visualize'] as const).map(key=><div key={key} className="mt-5"><h4 className="text-xs font-semibold uppercase text-primary">{c[key]}</h4><p className="mt-2 text-sm leading-relaxed">{advice[key]}</p></div>)}<Button className="mt-6 w-full" onClick={dismiss}>{c.next}</Button></SheetContent></Sheet>
 <Sheet open={milestoneDay!==null && !challenge} onOpenChange={open=>{if(!open)setMilestoneDay(null);}}><SheetContent side="bottom" className="mx-auto max-w-md"><Sparkles className="mb-5 size-8 text-primary"/><SheetTitle>{c.milestone} · {milestoneDay}/45</SheetTitle><SheetDescription className="mt-5 text-lg leading-relaxed text-foreground">{words}</SheetDescription><Button className="mt-6 w-full" onClick={()=>setMilestoneDay(null)}>{c.next}</Button></SheetContent></Sheet></>;
}
