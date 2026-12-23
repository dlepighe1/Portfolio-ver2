import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Layers } from 'lucide-react';
import { useSanityProjects } from '../hooks/useSanityProjects';
import { Project } from '../types';
import { sanityImg } from '../lib/sanity';
import HeroOrb from '../components/HeroOrb';
import { RevealWords, Rise } from '../components/Reveal';
import { afterHeadline, ease, headlineStart, motion as mt, travel } from '../lib/motion';

// The glass card and glass pill animate themselves (they hold no other glass), so they may fade.
const MotionLink = motion.create(Link);

// Headline: two lines that rise word by word, then a phrase that cross-fades through the side skills.
const LINE_1 = 'I build web applications,';
const LINE_2 = 'with experience in';
const SIDE_SKILLS = ['data analysis.', 'UI/UX design.', 'automation.'];
const HEADLINE_LABEL = `${LINE_1} ${LINE_2} data analysis, UI/UX design and automation.`;
const LINE_1_WORDS = LINE_1.split(' ').length;
const LEAD_WORDS = LINE_1_WORDS + LINE_2.split(' ').length;
const PHRASE_START = headlineStart + LEAD_WORDS * mt.stagger;
// Order of arrival: kicker, headline words, lead, buttons, then the work cards.
const AFTER = afterHeadline(LEAD_WORDS + 3);

/**
 * Phrases stacked in one grid cell and cross-faded (text only, so fading is glass-safe).
 * The cell takes the widest phrase's size, so the headline never reflows.
 */
const FadingPhrase: React.FC<{ phrases: string[]; start: number; interval?: number }> = ({ phrases, start, interval = 2800 }) => {
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (reduceMotion) return;
    let id: number | undefined;
    // Hold the first phrase until the headline has settled, then start cycling.
    const wait = window.setTimeout(() => {
      id = window.setInterval(() => setActive(i => (i + 1) % phrases.length), interval);
    }, (start + mt.duration) * 1000);
    return () => { window.clearTimeout(wait); if (id) window.clearInterval(id); };
  }, [reduceMotion, phrases.length, interval, start]);

  return (
    <span aria-hidden="true" className="block overflow-hidden pb-[0.12em] -mb-[0.12em]">
      <motion.span
        className="grid text-blue-600 dark:text-blue-400"
        initial={{ y: '105%' }}
        animate={{ y: 0, transition: { duration: mt.duration, delay: start, ease } }}
      >
        {phrases.map((phrase, i) => (
          <span
            key={phrase}
            className={`[grid-area:1/1] transition-[opacity,filter] duration-700 ease-out ${
              i === active ? 'opacity-100 blur-0' : 'opacity-0 blur-md'
            }`}
          >
            {phrase}
          </span>
        ))}
      </motion.span>
    </span>
  );
};

const WorkCard: React.FC<{ project: Project; index: number; wide?: boolean; start: number }> = ({ project, index, wide, start }) => {
  return (
    <MotionLink
      to={project.hasDetails ? `/projects/${project.id}` : '/projects'}
      initial={{ opacity: 0, y: travel() }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: mt.duration, delay: start + index * mt.stagger * 1.5, ease }}
      className="group glass-card rounded-2xl border border-white/10 overflow-hidden flex h-full transition-[border-color,box-shadow] duration-300 hover:border-blue-500/30 hover:shadow-[0_20px_40px_-16px_rgba(59,130,246,0.35)]"
      whileHover={{ y: -4, transition: { duration: 0.3, ease } }}
    >
        <div className={`relative shrink-0 overflow-hidden ${wide ? 'w-[46%]' : 'w-[38%]'}`}>
          {project.image && <img
            src={sanityImg(project.image, 640)}
            alt=""
            loading="eager"
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />}
        </div>
        <div className="flex flex-col justify-center gap-1.5 p-4 md:p-5 min-w-0">
          <span className="font-mono text-[10px] tracking-widest uppercase text-blue-500 dark:text-blue-400 flex items-center gap-1.5">
            <Layers size={11} />
            {project.category}
          </span>
          <h3 className="font-bold text-slate-900 dark:text-white leading-tight text-base md:text-lg line-clamp-1 group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors">
            {project.title}
          </h3>
          <p className="text-slate-600 dark:text-slate-400 text-xs md:text-sm leading-snug line-clamp-2">
            {project.description}
          </p>
        </div>
    </MotionLink>
  );
};

const Home: React.FC = () => {
  const { projects, isLoading, failed } = useSanityProjects();
  // Cards join the landing on cue; if Sanity answers later than that, they rise as soon as they arrive.
  const mountedAt = useRef(performance.now());
  const cardStart = () => Math.max(0, AFTER + mt.stagger * 4 - (performance.now() - mountedAt.current) / 1000);
  const featured = projects.filter(p => p.featured || p.hasDetails);
  const recent = (featured.length >= 3 ? featured : [...featured, ...projects.filter(p => !featured.includes(p))]).slice(0, 3);

  return (
    <div className="flex flex-col w-full h-full max-w-7xl mx-auto px-4 sm:px-6 gap-6 lg:gap-8 justify-between py-2 lg:py-4">
      {/* Hero */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center flex-1 min-h-0">
        <div className="lg:col-span-7 flex flex-col gap-5 lg:gap-6 text-center items-center lg:text-left lg:items-start">
          <Rise fade distance={0.34} delay={mt.delay + 0.08} duration={mt.duration * 0.7}
            className="flex flex-wrap justify-center lg:justify-start gap-x-2 gap-y-1 font-mono text-xs tracking-[0.14em] uppercase text-blue-600 dark:text-blue-400">
            <span>David Lepighe · Software engineer</span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="text-emerald-600 dark:text-emerald-400">Available for work</span>
          </Rise>

          <h1
            aria-label={HEADLINE_LABEL}
            className="text-4xl sm:text-5xl xl:text-6xl font-bold leading-[1.04] tracking-tight text-slate-900 dark:text-white"
          >
            <RevealWords as="span" text={LINE_1} delay={headlineStart} className="block" />
            <RevealWords as="span" text={LINE_2} delay={headlineStart + LINE_1_WORDS * mt.stagger} className="block" />
            <FadingPhrase phrases={SIDE_SKILLS} start={PHRASE_START} />
          </h1>

          <Rise fade distance={0.5} delay={AFTER}>
            <p className="text-slate-600 dark:text-slate-400 text-base md:text-lg leading-relaxed max-w-xl">
              Building full-stack products with React, TypeScript, Python, and PostgreSQL, from the database to the interface. Machine learning, AI integration, data pipelines, and research round out the work.
            </p>
          </Rise>

          {/* Buttons animate themselves (hover too, so framer and CSS never fight over transform). */}
          <div className="flex flex-wrap items-center gap-3 justify-center lg:justify-start pt-1">
            <MotionLink
              to="/projects"
              initial={{ opacity: 0, y: travel(0.5), scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: mt.duration * 0.8, delay: AFTER + mt.stagger * 2, ease } }}
              whileHover={{ y: -2, transition: { duration: 0.25, ease } }}
              whileTap={{ scale: 0.97 }}
              className="px-5 sm:px-7 py-3.5 border border-transparent bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white rounded-full text-sm font-semibold transition-[background-color,box-shadow] duration-300 hover:shadow-[0_0_25px_rgba(37,99,235,0.4)] flex items-center gap-2 group"
            >
              View projects
              <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
            </MotionLink>
            <MotionLink
              to="/contact"
              initial={{ opacity: 0, y: travel(0.5), scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: mt.duration * 0.8, delay: AFTER + mt.stagger * 3, ease } }}
              whileHover={{ scale: 1.04, transition: { duration: 0.25, ease } }}
              whileTap={{ scale: 0.97 }}
              className="px-5 sm:px-7 py-3.5 glass-pill text-slate-900 dark:text-white rounded-full text-sm font-semibold"
            >
              Get in touch
            </MotionLink>
          </div>
        </div>

        {/* The orb creature: drawn on a page-wide canvas, centred on this slot (desktop only) */}
        <HeroOrb className="hidden lg:block lg:col-span-5 h-full max-h-[440px] min-h-[300px]" />
      </div>

      {/* Recent work */}
      <div className="flex flex-col gap-3 shrink-0">
        <Rise fade distance={0} delay={AFTER + mt.stagger * 3} duration={mt.duration * 0.7} className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white tracking-tight">Recent work</h2>
          {/* min-h-11: a 44px tap target without changing the row's look */}
          <Link to="/projects" className="min-h-11 -my-3 px-1 text-xs font-medium text-slate-500 hover:text-blue-500 dark:hover:text-blue-400 transition-colors inline-flex items-center gap-1">
            All projects <ArrowRight size={12} />
          </Link>
        </Rise>
        <div className="grid grid-cols-1 md:grid-cols-[1.35fr_1fr_1fr] gap-4 h-auto md:h-[clamp(120px,17vh,168px)]">
          {failed && <p className="md:col-span-3 text-sm text-slate-600 dark:text-slate-400">Projects couldn't be loaded. Please refresh the page.</p>}
          {isLoading
            ? [0, 1, 2].map(i => <div key={i} className="glass-card rounded-2xl border border-white/10 h-[120px] md:h-full animate-pulse" />)
            : recent.map((p, i) => <WorkCard key={p.id} project={p} index={i} wide={i === 0} start={cardStart()} />)}
        </div>
      </div>
    </div>
  );
};

export default Home;
