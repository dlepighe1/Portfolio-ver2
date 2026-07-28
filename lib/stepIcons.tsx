import React from 'react';
import {
  Activity, AlarmClock, ArrowRightLeft, Bell, Bot, Box, Boxes, Brain, BrushCleaning,
  Bug, Calendar, ChartColumn, ChartLine, CheckCheck, ClipboardList, Cloud,
  Code2, Combine, Container, CreditCard, Crop, Database, DatabaseZap, Download,
  Eye, FileSearch, FileSpreadsheet, FileText, Filter, FlaskConical, Focus,
  FileDown, Frame, Gauge, GitBranch, Globe, HardDriveDownload, HardDriveUpload, IdCard,
  Image, Inbox, Keyboard, KeyRound, Languages, LayoutDashboard, LayoutGrid,
  Lightbulb, Link2,
  ListChecks, LogIn, Lock, Mail, MessageSquare, Mic, Monitor, MousePointerClick,
  Move, Network, Package, Palette, Pencil, PenTool, Play, Radar, Rocket,
  Ruler, Scale, Scan, Search, Send, Server, Settings2, Share2, Shield, ShoppingCart,
  Shuffle, SlidersHorizontal, Smartphone, Sparkles, SplitSquareHorizontal,
  Table2, Tags, Target, Terminal, TestTube2, Timer, TrendingUp, Type, Upload,
  UserCheck, Users, Video, Waypoints, Webhook, Workflow, Wrench, Zap,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

// ── Semantic step icons ───────────────────────────────────────────────────────
// Pipeline, workflow, user-flow and design-process steps arrive from the CMS as
// free text. This maps that text to an icon depicting the *thing the step
// actually is* — an OCR step gets a document scanner, an email step an envelope,
// a Slack notification a message bubble — rather than falling back to the same
// three generic glyphs for every stage.
//
// Why the table earns its length: in a flow diagram the icon does the reading
// for the user. Six identical `Layers` glyphs in a row carry no information, so
// the eye skips them and the diagram degrades into a decorated list. One
// distinguishable icon per step lets someone parse the shape of a pipeline
// before reading a single word of it.
//
// Matching is ordered and first-match-wins, so specific patterns must precede
// the generics that would otherwise swallow them: "validate the dataset" has to
// reach the validation rule before the `database` rule sees the word "dataset".

interface Rule {
  icon: LucideIcon;
  /** Tested against the lower-cased step text. */
  match: RegExp;
}

const RULES: Rule[] = [
  // ── Named tools & services ── most specific of all; a branded term is
  // unambiguous in a way that no generic verb is. Within this block, order by
  // how specific the *product* is: "Google Calendar" beats "n8n" in a step that
  // mentions both, because the calendar is what the step is actually about and
  // n8n is merely the thing running it.
  { icon: Calendar, match: /google calendar|calendar api|calendar|booking|appointment/ },
  { icon: MessageSquare, match: /slack|discord|\bteams\b|chat message/ },
  { icon: Mail, match: /e-?mail|gmail|outlook|smtp|mailbox|newsletter/ },
  { icon: Table2, match: /sheets?\b|excel|spreadsheet|\bcsv\b|airtable/ },
  { icon: FileSpreadsheet, match: /notion|coda|confluence/ },
  { icon: Webhook, match: /webhook|zapier|\bn8n\b|make\.com|ifttt/ },
  { icon: Container, match: /docker|kubernetes|\bk8s\b|container/ },
  { icon: Cloud, match: /\baws\b|\bs3\b|\bgcp\b|azure|lambda|cloud (function|run|storage)/ },
  { icon: GitBranch, match: /\bgit\b|github|gitlab|version control|\bbranch|commit|pull request/ },
  { icon: CreditCard, match: /stripe|payment|checkout|invoice|billing|paypal/ },
  { icon: ShoppingCart, match: /\bcart\b|\border|purchase|shopify|e-?commerce/ },

  // ── User input ── above triggers: a step describing what the *person* does is
  // about the person, even when the thing they ask for is a scheduled action.
  { icon: Keyboard, match: /user (input|type|enter|submit)|types? in|enters? a|natural language (command|input|query)|voice command|prompt(s)? the/ },

  // ── Triggers & scheduling ──
  { icon: AlarmClock, match: /\bcron\b|schedul|daily|hourly|nightly|recurring|interval/ },
  { icon: Zap, match: /trigger|on (new|create|update)|fires?\b|kick ?off|initiate/ },
  { icon: Timer, match: /\bdelay|\bwait\b|timeout|throttle|debounce|\bpoll/ },
  { icon: Play, match: /\bstart\b|\bbegin|launch|invoke/ },

  // ── Acquisition & ingest ──
  { icon: Download, match: /download|\bpull\b|retriev|fetch/ },
  { icon: Radar, match: /scrap|crawl|spider|harvest/ },
  { icon: Mic, match: /audio|speech|voice|transcri|whisper|recording/ },
  { icon: Video, match: /video|footage|frame extract/ },
  { icon: Image, match: /image|photo|picture|thumbnail|screenshot/ },
  { icon: FileSearch, match: /\bocr\b|document (scan|pars)|pdf (pars|extract|read)/ },
  { icon: Scan, match: /\bscan|detect|recognit/ },
  { icon: Upload, match: /upload|submit file/ },
  { icon: Inbox, match: /receiv|intake|collect|gather|capture|ingest/ },

  // ── Research activities ── above verification on purpose. "Usability testing"
  // is a research activity, and its specific term has to be seen before the
  // generic word "testing" claims it for QA.
  { icon: Focus, match: /usability|user test|a\/b test|heatmap|session replay/ },

  // ── Verification ── deliberately above storage and cleaning. In a flow step
  // the verb is the subject and the noun is just what it acts on: "validate the
  // dataset" is a validation stage, not a database stage.
  { icon: CheckCheck, match: /validat|verif|\bcheck|assert|confirm/ },
  { icon: TestTube2, match: /\btest(ing|s)?\b|\bqa\b|unit test|integration|e2e/ },
  { icon: Bug, match: /debug|error handl|exception|\bretry|fail(ure|over)/ },
  { icon: UserCheck, match: /approv|human (in the loop|review)|sign-?off|moderat/ },
  { icon: Eye, match: /review|inspect|audit|monitor|observ|\bwatch/ },
  { icon: Lock, match: /encrypt|\bhash|secret|credential/ },
  { icon: KeyRound, match: /\bauth|login|oauth|permission/ },
  { icon: IdCard, match: /identity|verify user|\bkyc\b/ },
  { icon: Shield, match: /secur|guard|polic(y|ies)|compliance|rate limit/ },

  // ── Storage ──
  { icon: DatabaseZap, match: /\bcache|redis|memoi[sz]|in-?memory/ },
  { icon: HardDriveUpload, match: /\b(write|save|store|persist|insert|upsert)\b/ },
  { icon: HardDriveDownload, match: /\b(read|load|query|select) from\b/ },
  { icon: Database, match: /database|postgres|mysql|mongo|\bsql\b|dataset|data ?(lake|warehouse|store|base)/ },
  { icon: Package, match: /bundle|package|archive|\bzip\b|artifact/ },

  // ── Cleaning & shaping ──
  { icon: BrushCleaning, match: /\bclean|scrub|dedup|de-?duplicat|remove (noise|duplicate)|sanit/ },
  { icon: Filter, match: /filter|exclude|prune|drop (rows|nulls)|subset/ },
  { icon: Crop, match: /\bcrop|resize|augment/ },
  { icon: Shuffle, match: /shuffl|randomi[sz]|train[- ]test|\bsplit (train|test)/ },
  { icon: Combine, match: /merge|\bjoin\b|combine|concat|aggregat|consolidat/ },
  { icon: SplitSquareHorizontal, match: /\bsplit|chunk|segment|partition|\bbatch/ },
  { icon: Ruler, match: /normali[sz]|standardi[sz]|feature scal/ },
  { icon: ArrowRightLeft, match: /transform|convert|mapping|reshape|pivot|serial/ },
  { icon: Tags, match: /\blabel|annotat|tagging/ },

  // ── Language & vectors ──
  // `stem(ming)?\b` without a *leading* boundary also matched the "stem" inside
  // "System", so "Design System creation" was labelled as text tokenisation.
  // Any pattern that stems a short, common word needs boundaries on both sides.
  { icon: Type, match: /token[i1]?[sz]|lemmat|\bstem(ming|s)?\b|stop ?words?/ },
  { icon: Waypoints, match: /embed(ding)?|vector|faiss|pinecone|semantic (search|index)/ },
  { icon: Languages, match: /translat|multilingual|language detect/ },
  { icon: FileText, match: /summari[sz]|extract (text|summary)/ },

  // ── Modelling ──
  { icon: Brain, match: /train(ing)?\b|fine-?tun|fit (the )?model|backprop|epoch/ },
  { icon: Bot, match: /\bllm\b|\bgpt|claude|openai|\bagent|prompt|chatbot|\brag\b/ },
  { icon: Network, match: /neural|\bcnn\b|\brnn\b|lstm|transformer|bert|resnet|architecture/ },
  { icon: SlidersHorizontal, match: /hyper-?param|\btun(e|ing)\b|grid search|optimi[sz]er/ },
  { icon: FlaskConical, match: /experiment|ablation|\btrial|hypothes/ },
  { icon: Scale, match: /evaluat|benchmark|baseline|cross-?valid|compar(e|ison)/ },
  { icon: ChartLine, match: /loss curve|training curve|convergence|learning rate/ },
  { icon: ChartColumn, match: /metric|accuracy|precision|recall|\bf1\b|\bauc\b|confusion/ },
  { icon: Target, match: /predict|infer(ence)?\b|forecast|\bscore|classif/ },

  // ── Delivery & output ──
  { icon: Bell, match: /notif|alert|remind|\bping\b/ },
  { icon: Send, match: /\bsend|dispatch|deliver|push (to|notification)|post to/ },
  { icon: Share2, match: /\bshare|distribut|broadcast|syndicat|publish/ },
  { icon: Rocket, match: /deploy|releas|\bship\b|go live|rollout|production/ },
  { icon: LayoutDashboard, match: /dashboard|report(ing)?\b|visuali[sz]|\bpanel/ },
  { icon: Smartphone, match: /mobile|\bios\b|android|app (screen|view)/ },
  { icon: Monitor, match: /\bui\b|interface|render|display|front-?end|\bscreen/ },
  { icon: Globe, match: /\bweb\b|website|browser|\bclient\b|\bhttp/ },

  // ── Direct manipulation & product UI ──
  // User-flow steps are written as things a person does — "browse", "drag",
  // "adjust" — and none of the engineering vocabulary above covers them. Without
  // this block a typical five-step product journey collapsed to three identical
  // fallback glyphs in a row, which is exactly the failure this module exists to
  // prevent. Placed after the domain blocks so "select from the database" still
  // reads as a query rather than as a click.
  { icon: LayoutGrid, match: /browse|catalog|gallery|listing|explore|feed\b/ },
  { icon: MousePointerClick, match: /\bselect|choose|\bpick\b|\btap\b|\bclick|toggle/ },
  { icon: Move, match: /\bdrag|\bdrop\b|\bplace\b|position|reposition|rearrange|\bmove\b/ },
  { icon: Box, match: /3d model|mesh\b|geometry|\bobject\b|\bar\b|augmented/ },
  { icon: Settings2, match: /adjust|customi[sz]|tweak|settings|preferences/ },
  { icon: Palette, match: /material|colou?r|palette|\btheme|texture|styling/ },
  { icon: Pencil, match: /\bedit\b|compose|write a|draft|annotate/ },
  { icon: Search, match: /search|\bfind\b|look ?up|filter results/ },
  { icon: FileDown, match: /export|download as|save as|\bpdf\b|generate report/ },
  { icon: LogIn, match: /sign ?(in|up)|onboard|register|create account/ },

  // ── Design process ──
  // Ordered narrowest-first. A single rule covering wireframe/mockup/prototype/
  // design collapsed an entire five-stage design process onto one pen icon,
  // because `\bdesign\b` alone matches "Design System creation" and the generic
  // half of the alternation swallowed the specific half. Each distinct stage of
  // the craft gets its own rule, and the catch-all `\bdesign\b` goes last.
  { icon: Users, match: /user (research|interview)|persona|audience|stakeholder/ },
  { icon: ClipboardList, match: /requirement|\bbrief\b|\bscope|spec(ification)?\b|discovery/ },
  { icon: Lightbulb, match: /ideat|brainstorm|concept(ing|ualis|ualiz)?\b|explorat/ },
  { icon: Boxes, match: /design system|component librar|style ?guide|design token/ },
  { icon: Frame, match: /prototyp|hi-?fi\b|high[- ]fidelity|interactive mock/ },
  // `wireframe` as a literal never matched "wireframing" — stem the pattern
  // rather than spelling the noun, the same way `prototyp` is truncated above.
  { icon: PenTool, match: /wirefram|sketch|mockup|lo-?fi\b|low[- ]fidelity|\bdesign\b/ },
  { icon: Sparkles, match: /polish|refine|iterat|handoff|\bfinal/ },

  // ── Engineering generics ── last, because they match broadly.
  { icon: Terminal, match: /script|\bcli\b|command|shell|automat/ },
  { icon: Server, match: /\bapi\b|endpoint|backend|server|microservice|graphql|\brest\b/ },
  { icon: Link2, match: /integrat|connect|\bsync|bridge/ },
  { icon: Settings2, match: /configur|setup|initiali[sz]|bootstrap|provision/ },
  { icon: Wrench, match: /\bbuild\b|compile|assemble|generat/ },
  { icon: Gauge, match: /performance|latency|throughput|profil|optimi[sz]/ },
  { icon: TrendingUp, match: /improv|increase|growth|impact|\bresult/ },
  { icon: Code2, match: /\bcode|parse|implement|develop|program|refactor/ },
  { icon: Activity, match: /pre-?process|post-?process|pipeline|stream|\bprocess/ },
  { icon: ListChecks, match: /\bstep|\btask|checklist|\bqueue/ },
];

/**
 * Strips illustrative asides before matching.
 *
 * Case studies routinely write steps like:
 *   `User inputs a natural language command (e.g. "Schedule a sync with team")`
 *
 * The parenthetical is an *example of the input*, not the subject of the step —
 * but it contains "schedule", so a naive match labelled that step with a clock.
 * Removing bracketed and quoted asides leaves the clause that describes what the
 * step actually does.
 *
 * A parenthetical that is the whole meaning, like `Tokenization (BERT)`, still
 * resolves correctly because the surviving text carries it.
 */
function subjectOf(step: string): string {
  return step
    .toLowerCase()
    .replace(/\((?:e\.?g\.?|i\.?e\.?|for example)[^)]*\)/g, ' ')
    .replace(/["“][^"”]*["”]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Picks the icon whose subject matches the step text. Falls back to a neutral
 * flow glyph so an unmatched step still reads as a stage rather than as an error.
 */
export function getStepIcon(step: string): LucideIcon {
  const subject = subjectOf(step);
  for (const rule of RULES) {
    if (rule.match.test(subject)) return rule.icon;
  }
  // Nothing matched the trimmed subject; fall back to the raw text before
  // giving up, so a step whose only signal lives inside an aside still gets
  // something better than the generic glyph.
  const raw = step.toLowerCase();
  for (const rule of RULES) {
    if (rule.match.test(raw)) return rule.icon;
  }
  return Workflow;
}

interface StepIconProps {
  step: string;
  size?: number;
  className?: string;
}

/** Renders the semantic icon for a step. Decorative — the adjacent label carries the meaning. */
export const StepIcon: React.FC<StepIconProps> = ({ step, size = 16, className }) => {
  const Icon = getStepIcon(step);
  return <Icon size={size} className={className} aria-hidden="true" />;
};
