import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RevealWords, Rise } from '../components/Reveal';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, ChevronUp, Download, ExternalLink, Layers, Server, Database, Cloud, Wrench } from 'lucide-react';
import { HOBBIES, SERVICE_AREAS, EXPERIENCE, CREDENTIALS, SKILLS, AT_A_GLANCE, PRINCIPLES } from '../constants';
import { SectionId, Skill, Credential, ExperienceItem } from '../types';
import { useScrollContext } from '../components/Layout';
import { RippleIcon } from '../components/RippleIcon';
import { SITE } from '../lib/site';

const CodeTextIcon = ({ className }: { className?: string }) => (
  <span className={`${className} flex items-center justify-center font-mono font-bold tracking-tighter text-[10px]`}>
    {'</>'}
  </span>
);

const CATEGORY_ICONS: Record<string, React.ComponentType<any>> = {
  'Languages': CodeTextIcon,
  'Frontend': Layers,
  'Backend': Server,
  'Database': Database,
  'Cloud': Cloud,
  'Tools': Wrench,
};

const SectionWrapper: React.FC<{ id: SectionId; children: React.ReactNode; title: string }> = ({ id, children, title }) => {
  return (
    <section id={id} className="min-h-[50vh] py-16 md:py-20 scroll-mt-24 relative flex flex-col justify-center">
      {/* Sections hold glass cards, so the wrapper only rises; the title's words rise from a mask. */}
      <Rise inView className="relative z-10">
        <div className="mb-10 lg:mb-12">
          <RevealWords as="h2" inView text={title} className="text-3xl md:text-5xl font-bold text-slate-900 dark:text-white tracking-tight" />
          <div className="flex items-center gap-2 mt-4 ml-1">
            <div className="h-1.5 w-16 bg-blue-500 rounded-full" />
            <div className="h-1.5 w-3 bg-blue-500/30 rounded-full" />
          </div>
        </div>
        {children}
      </Rise>
    </section>
  );
};

const CredentialCard: React.FC<{ credential: Credential }> = ({ credential }) => {
  const [logoFailed, setLogoFailed] = useState(false);
  return (
    <div className="glass-card p-4 rounded-xl border border-white/5 transition-all duration-300 group flex items-center gap-4">
      <div className="w-12 h-12 md:w-14 md:h-14 rounded-lg glass-card border border-transparent flex items-center justify-center shrink-0 group-hover:scale-105 transition-all duration-500 shadow-lg overflow-hidden relative">
        {credential.imageUrl && !logoFailed ? (
          <img
            src={credential.imageUrl}
            alt=""
            loading="lazy"
            onError={() => setLogoFailed(true)}
            className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
          />
        ) : (
          credential.icon && (
            <div className="text-blue-400/70 group-hover:text-blue-400 transition-colors">
              <credential.icon size={24} />
            </div>
          )
        )}
      </div>

      <div className="flex-grow flex flex-col justify-center min-h-[48px] md:min-h-[56px]">
        <div className="flex justify-between items-baseline gap-2">
          <h4 className="font-bold text-slate-900 dark:text-white text-[13px] md:text-sm leading-snug group-hover:text-blue-400 transition-colors tracking-tight line-clamp-1">
            {credential.title}
          </h4>
          <span className="text-[10px] md:text-[11px] font-mono text-slate-500 group-hover:text-slate-700 dark:group-hover:text-slate-300 transition-colors shrink-0">
            {credential.date}
          </span>
        </div>

        <p className="text-[11px] md:text-[12px] text-blue-500/80 font-medium mt-0.5 leading-snug">
          {credential.issuer}
        </p>

        {credential.url && credential.type === 'Certificate' && (
          <a
            href={credential.url}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute bottom-3 right-3 p-1.5 rounded-lg bg-black/5 dark:bg-white/5 hover:bg-blue-600/20 border border-gray-200 dark:border-white/10 hover:border-blue-500/50 text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-white transition-all duration-300 shadow-sm opacity-0 group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100 translate-y-1 group-hover:translate-y-0"
            title="View credential"
            aria-label={`View credential: ${credential.title}`}
          >
            <ExternalLink size={14} />
          </a>
        )}
      </div>
    </div>
  );
};

const ExperienceCard: React.FC<{ job: ExperienceItem; isLast: boolean }> = ({ job, isLast }) => {
  const isPresent = job.date.toLowerCase().includes('present');

  return (
    <div className="relative group/item">
      <div className="absolute left-0 top-0 bottom-[-48px] w-12 md:w-16 flex flex-col items-center">
        {!isLast && (
          <div className="w-[2px] h-full bg-gradient-to-b from-blue-500/40 via-white/5 to-transparent mt-8" />
        )}

        <div className="absolute top-2 flex items-center justify-center">
          <div
            className={`
              absolute inset-[-6px] md:inset-[-8px] rounded-full blur-[8px] transition-all duration-500 opacity-0
              group-hover/item:opacity-40 group-hover/item:scale-125
              ${isPresent ? 'bg-blue-400 opacity-20' : 'bg-blue-400'}
            `}
          />

          <div
            className={`
              w-3 h-3 md:w-4 md:h-4 rounded-full border-2 transition-all duration-500 relative z-10
              ${isPresent
                ? 'bg-blue-500 border-white/40 shadow-[0_0_15px_rgba(59,130,246,0.8)] scale-110 group-hover/item:scale-125'
                : 'bg-slate-400 dark:bg-slate-800 border-gray-300 dark:border-white/10 group-hover/item:bg-blue-500 group-hover/item:border-white/30 group-hover/item:shadow-[0_0_15px_rgba(59,130,246,0.6)] group-hover/item:scale-125'
              }
            `}
          />
        </div>
      </div>

      <div className="pl-14 md:pl-20">
        <motion.div
          whileHover={{ x: 5 }}
          className="glass-card p-6 md:p-8 rounded-[2.5rem] border border-white/10 transition-all duration-500 relative overflow-hidden group/card shadow-xl"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-[60px] pointer-events-none group-hover/card:bg-blue-500/10 transition-colors" />

          <div className="relative z-10">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white group-hover/card:text-blue-400 transition-colors leading-tight">
                  {job.role}
                </h3>
                <p className="text-sm text-blue-400/80 font-bold mt-1.5 tracking-wider uppercase group-hover/card:text-blue-300 transition-colors">
                  {job.company}
                </p>
                {job.stack && (
                  <p className="text-sm italic text-slate-500 dark:text-slate-400 mt-1.5">
                    {job.stack.join(', ')}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-3">
                <div className={`
                  flex items-center gap-2.5 px-4 py-1.5 rounded-full border transition-all duration-500
                  ${isPresent
                    ? 'glass-pill !border-emerald-500/30 !bg-emerald-500/10'
                    : 'glass-pill'
                  }
                  group-hover/card:border-blue-500/30 group-hover/card:bg-blue-600/10
                `}>
                  {isPresent && (
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                  )}
                  <span className={`
                    text-[10px] md:text-[11px] font-mono font-bold tracking-widest uppercase
                    ${isPresent ? 'text-emerald-400' : 'text-slate-400 group-hover/card:text-blue-300'}
                  `}>
                    {job.date}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-3.5">
              {job.description.map((point, i) => (
                <div key={i} className="flex items-start gap-4">
                  <div className="mt-2.5 w-1 h-1 rounded-full bg-blue-500/40 group-hover/card:bg-blue-400 group-hover/card:scale-125 transition-all shrink-0" />
                  <p className="text-slate-600 dark:text-slate-400 text-sm md:text-base leading-relaxed group-hover/card:text-slate-900 dark:group-hover/card:text-slate-100 transition-all duration-300 font-light">
                    {point}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

const About: React.FC = () => {
  const [activeSection, setActiveSection] = useState<SectionId>('story');
  const [hoveredSection, setHoveredSection] = useState<SectionId | null>(null);
  const [isStoryExpanded, setIsStoryExpanded] = useState(false);
  const storyCardRef = useRef<HTMLDivElement>(null);

  const { scrollContainerRef } = useScrollContext();
  const isScrollingRef = useRef(false);
  const observerRef = useRef<IntersectionObserver | null>(null);

  // Highlight the dot of the section in the middle of the screen
  useEffect(() => {
    const options = {
      root: scrollContainerRef.current,
      rootMargin: "-30% 0px -30% 0px",
      threshold: 0
    };

    observerRef.current = new IntersectionObserver((entries) => {
      // Ignore the sections passed on the way to a clicked one
      if (isScrollingRef.current) return;

      const visibleEntry = entries.find(entry => entry.isIntersecting);
      if (visibleEntry) {
        setActiveSection(visibleEntry.target.id as SectionId);
      }
    }, options);

    const sections = document.querySelectorAll('section[id]');
    sections.forEach((section) => observerRef.current?.observe(section));

    return () => observerRef.current?.disconnect();
  }, [scrollContainerRef]);

  const scrollToSection = (id: SectionId) => {
    isScrollingRef.current = true;
    setActiveSection(id);

    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    setTimeout(() => {
      isScrollingRef.current = false;
    }, 1000);
  };

  const sectionsList: { id: SectionId; label: string }[] = [
    { id: 'story', label: 'My Story' },
    { id: 'services', label: 'What I work on' },
    { id: 'approach', label: 'How I work' },
    { id: 'hobbies', label: 'Hobbies' },
    { id: 'education', label: 'Education' },
    { id: 'experience', label: 'Experience' },
    { id: 'tech-stack', label: 'Tech Stack' },
  ];

  const handleToggleStory = () => {
    if (isStoryExpanded) {
      setIsStoryExpanded(false);
      // Bring focus back to the top of the card when collapsing
      storyCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      setIsStoryExpanded(true);
    }
  };

  const groupedSkills = SKILLS.reduce((acc, skill) => {
    (acc[skill.category] ??= []).push(skill);
    return acc;
  }, {} as Record<string, Skill[]>);

  const education = CREDENTIALS.filter(c => c.type === 'Education');
  const certifications = CREDENTIALS.filter(c => c.type === 'Certificate');

  const renderCategoryBlock = (category: string) => {
    const skills = groupedSkills[category];
    if (!skills) return null;

    const CategoryIcon = CATEGORY_ICONS[category] || CodeTextIcon;

    return (
      <div key={category}>
        <div className="flex items-center gap-4 mb-6 md:mb-8">
          <RippleIcon icon={CategoryIcon} color="#3b82f6" />
          <h3 className="text-lg md:text-xl font-bold text-slate-900 dark:text-white tracking-wide">{category}</h3>
        </div>
        <div className="flex flex-wrap gap-4">
          {skills.map((skill) => (
            <div key={skill.name} className="flex flex-col items-center gap-2 group relative">
              <div className="w-16 h-16 rounded-2xl glass-card border border-white/10 flex items-center justify-center text-slate-500 dark:text-slate-400 group-hover:text-blue-500 dark:group-hover:text-blue-400 group-hover:border-blue-500/30 transition-all duration-300 group-hover:-translate-y-1 shadow-lg relative overflow-hidden z-10">
                {typeof skill.icon === 'string' ? skill.icon : <skill.icon size={28} />}
              </div>
              <span className="text-xs font-medium text-blue-700 dark:text-blue-300 opacity-0 group-hover:opacity-100 transition-all duration-300 absolute -bottom-7 whitespace-nowrap z-20 pointer-events-none">
                {skill.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 relative">
      <h1 className="sr-only">About David Lepighe</h1>
      <div className="grid grid-cols-1 md:grid-cols-[140px_1fr] gap-0 md:gap-12">

        <div className="hidden md:block relative z-50">
          <div className="sticky top-0 h-[calc(100vh-5rem)] flex flex-col justify-center items-start pl-6">
            <nav aria-label="On this page" className="space-y-2 relative py-8">
              {sectionsList.map((section) => {
                const isActive = activeSection === section.id;
                const isHovered = hoveredSection === section.id;

                return (
                  <button
                    type="button"
                    key={section.id}
                    onClick={() => scrollToSection(section.id)}
                    onMouseEnter={() => setHoveredSection(section.id)}
                    onMouseLeave={() => setHoveredSection(null)}
                    onFocus={() => setHoveredSection(section.id)}
                    onBlur={() => setHoveredSection(null)}
                    aria-current={isActive ? 'true' : undefined}
                    className="group relative flex items-center justify-center cursor-pointer py-1"
                    aria-label={section.label}
                  >
                    <div className="relative flex justify-center items-center w-8 h-8">
                      <motion.div
                        animate={{
                          scale: isActive ? 1.4 : 1,
                          opacity: isActive ? 1 : 0.6
                        }}
                        className={`
                                    rounded-full transition-all duration-500 ease-out relative
                                    ${isActive ? 'w-3 h-3' : 'w-2 h-2 group-hover:w-2.5 group-hover:h-2.5 bg-slate-400 dark:bg-white/20'}
                                `}
                        style={{
                          background: isActive
                            ? '#3b82f6' // Blue-500
                            : undefined,
                          boxShadow: isActive
                            ? '0 0 15px rgba(59,130,246,0.6)'
                            : 'none'
                        }}
                      >
                      </motion.div>
                    </div>

                    <AnimatePresence>
                      {isHovered && (
                        <motion.div
                          initial={{ opacity: 0, x: 25 }}
                          animate={{ opacity: 1, x: 40 }}
                          exit={{ opacity: 0, x: 25, transition: { duration: 0.2, ease: "easeOut" } }}
                          transition={{ type: "spring", stiffness: 400, damping: 20 }}
                          className="absolute left-0 z-20 pointer-events-none whitespace-nowrap origin-left"
                        >
                          <span className="text-base font-bold text-slate-900 dark:text-white tracking-wide drop-shadow-lg">
                            {section.label}
                          </span>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="pb-10">

          <SectionWrapper id="story" title="My Story">
            <div className="glass-card p-6 md:p-8 rounded-2xl border border-white/10 transition-all duration-500 relative overflow-hidden group">

              <motion.div
                animate={{ height: isStoryExpanded ? '450px' : '280px' }}
                transition={{ type: "spring", stiffness: 70, damping: 20 }}
                className="overflow-y-auto custom-scrollbar pr-2 md:pr-4"
              >
                <div className="space-y-6 text-sm md:text-lg text-slate-700 dark:text-slate-300 leading-relaxed font-light relative z-10 group-hover:text-slate-900 dark:group-hover:text-slate-100 transition-colors">
                  <p>
                    I like work that is part <strong className="text-slate-900 dark:text-white font-medium">design</strong> and part <strong className="text-slate-900 dark:text-white font-medium">logic</strong>. As a child I enjoyed exploring how things worked and asking how instructions turned into actions. Computer classes felt less like school and more like discovery.
                  </p>

                  <AnimatePresence initial={false}>
                    {isStoryExpanded && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10, transition: { duration: 0.2 } }}
                        transition={{ duration: 0.5, ease: "easeOut" }}
                        className="space-y-6"
                      >
                        <p>
                          I started with <strong className="text-slate-900 dark:text-white font-medium">Scratch</strong> and <strong className="text-slate-900 dark:text-white font-medium">Sketchware</strong>, where visual blocks taught me structure, control flow and event handling. <strong className="text-slate-900 dark:text-white font-medium">Python</strong> is the language I really learned to code in: writing logic from scratch, solving problems step by step and turning ideas into working programs.
                        </p>
                        <p>
                          <strong className="text-slate-900 dark:text-white font-medium">C</strong> and <strong className="text-slate-900 dark:text-white font-medium">C++</strong> came later. Memory management, pointers and data structures showed me how closely software decisions affect hardware, and that still shapes how I think about performance and trade-offs in any language.
                        </p>
                        <p>
                          Software engineering became the base of my work. From there I moved into data science, using <strong className="text-slate-900 dark:text-white font-medium">PyTorch</strong>, <strong className="text-slate-900 dark:text-white font-medium">TensorFlow</strong> and <strong className="text-slate-900 dark:text-white font-medium">OpenCV</strong> to train and evaluate models for prediction, classification and computer vision. More recently I have built AI agents and automated workflows with n8n. I also learned UI/UX design, so that what I build is accessible and easy to use.
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <p>
                    Today I work across <strong className="text-slate-900 dark:text-white font-medium">software engineering</strong>, <strong className="text-slate-900 dark:text-white font-medium">data science</strong>, <strong className="text-slate-900 dark:text-white font-medium">AI automation</strong> and <strong className="text-slate-900 dark:text-white font-medium">UI/UX design</strong>. I build systems from the database to the interface, writing code by hand where depth and control matter and using AI-assisted tools to explore ideas faster.
                  </p>
                </div>
              </motion.div>

              <div className="pt-8 relative z-10 flex flex-col md:flex-row md:items-center md:justify-between lg:grid lg:grid-cols-3 gap-6">

                {/* Keeps the main buttons centred on wide screens */}
                <div className="hidden lg:block" />

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 md:flex-1 lg:flex-none">
                  <Link
                    to="/contact"
                    className="w-full sm:w-auto whitespace-nowrap inline-flex items-center justify-center gap-2 px-5 py-3 glass-pill text-slate-900 dark:text-white border-transparent text-xs font-semibold transition-all group hover:scale-105"
                  >
                    Get in touch
                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </Link>
                  <a
                    href={SITE.resumeUrl}
                    download
                    className="w-full sm:w-auto whitespace-nowrap inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white text-xs font-semibold transition-all duration-300 hover:shadow-[0_0_20px_rgba(37,99,235,0.3)] hover:-translate-y-0.5 border border-white/5 shadow-lg group"
                  >
                    <Download size={14} />
                    <span>Download Resume</span>
                  </a>
                </div>

                <div className="flex justify-center md:justify-end md:ml-4 lg:ml-0">
                  <button
                    onClick={handleToggleStory}
                    className="inline-flex items-center justify-center gap-2 p-3 md:px-4 lg:px-6 py-3 glass-pill text-slate-900 dark:text-white border-transparent text-xs font-semibold transition-all group hover:scale-105"
                    aria-expanded={isStoryExpanded}
                    aria-label={isStoryExpanded ? 'Collapse my story' : 'Expand my story'}
                  >
                    <span className="hidden lg:inline">
                      {isStoryExpanded ? 'Collapse' : 'Expand'}
                    </span>

                    {isStoryExpanded ? (
                      <ChevronUp size={14} className="text-blue-400" />
                    ) : (
                      <ChevronDown size={14} className="text-blue-400" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* At a glance */}
            <div className="glass-card mt-5 p-5 md:p-6 rounded-2xl border border-white/10 grid grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
              {AT_A_GLANCE.map((item) => (
                <div key={item.label} className="flex flex-col gap-1 min-w-0">
                  <span className="text-[10px] md:text-[11px] font-mono tracking-widest uppercase text-slate-500">{item.label}</span>
                  <span className={`text-sm md:text-base font-medium ${item.label === 'Status' ? 'text-emerald-500 dark:text-emerald-400' : 'text-slate-900 dark:text-white'}`}>{item.value}</span>
                </div>
              ))}
            </div>
          </SectionWrapper>

          <SectionWrapper id="services" title="What I Work On">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {SERVICE_AREAS.map((area, idx) => (
                <div key={idx} className="glass-card p-8 rounded-2xl border border-white/10 transition-all group duration-300 flex flex-col items-center text-center">
                  <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 text-blue-500 dark:text-blue-400 flex items-center justify-center mb-6 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300 shadow-lg">
                    <area.icon size={28} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 group-hover:text-blue-600 dark:group-hover:text-blue-300 transition-colors">{area.title}</h3>
                  <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed group-hover:text-slate-800 dark:group-hover:text-slate-200 transition-colors">{area.desc}</p>
                </div>
              ))}
            </div>
          </SectionWrapper>

          <SectionWrapper id="approach" title="How I Work">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {PRINCIPLES.map((item, i) => (
                <div key={item.title} className="glass-card p-6 rounded-2xl border border-white/10 flex items-start gap-5 transition-all duration-300 group">
                  <div className="w-14 h-14 rounded-xl bg-slate-100 dark:bg-slate-800 text-blue-500 dark:text-blue-400 border border-gray-200 dark:border-white/10 flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300 shadow-inner font-mono text-lg font-bold tabular-nums">
                    {String(i + 1).padStart(2, '0')}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-lg mb-1 group-hover:text-blue-600 dark:group-hover:text-blue-300 transition-colors">{item.title}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 group-hover:text-slate-800 dark:group-hover:text-slate-200 transition-colors">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </SectionWrapper>

          <SectionWrapper id="hobbies" title="Hobbies & Interests">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {HOBBIES.map((hobby) => (
                <div key={hobby.name} className="glass-card p-6 rounded-2xl border border-white/10 flex items-center gap-5 transition-all duration-300 group">
                  <div className="w-14 h-14 rounded-xl bg-slate-100 dark:bg-slate-800 text-blue-500 dark:text-blue-400 border border-gray-200 dark:border-white/10 flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300 shadow-inner">
                    {typeof hobby.icon === 'string' ? hobby.icon : <hobby.icon size={24} />}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-lg mb-1 group-hover:text-blue-600 dark:group-hover:text-blue-300 transition-colors">{hobby.name}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 group-hover:text-slate-800 dark:group-hover:text-slate-200 transition-colors">{hobby.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </SectionWrapper>

          <SectionWrapper id="education" title="Academic & Professional Credentials">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12">
              {/* Education Column */}
              <div className="space-y-6">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white border-b border-slate-300 dark:border-white/10 pb-4">Education</h3>
                <div className="space-y-4">
                  {education.map(c => <CredentialCard key={c.id} credential={c} />)}
                </div>
              </div>

              {/* Certifications Column */}
              <div className="space-y-6">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white border-b border-slate-300 dark:border-white/10 pb-4">Certifications</h3>
                <div className="space-y-4">
                  {certifications.map(c => <CredentialCard key={c.id} credential={c} />)}
                </div>
              </div>
            </div>
          </SectionWrapper>

          <SectionWrapper id="experience" title="Work Experience">
            <div className="space-y-12 py-4">
              {EXPERIENCE.map((job, index) => (
                <ExperienceCard
                  key={job.id}
                  job={job}
                  isLast={index === EXPERIENCE.length - 1}
                />
              ))}
            </div>
          </SectionWrapper>

          <SectionWrapper id="tech-stack" title="Tech Stack">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-20">
              {/* Left Column */}
              <div className="flex flex-col gap-10">
                {renderCategoryBlock('Languages')}
                {renderCategoryBlock('Cloud')}
                {renderCategoryBlock('Tools')}
              </div>

              {/* Right Column */}
              <div className="flex flex-col gap-10">
                {renderCategoryBlock('Frontend')}
                {renderCategoryBlock('Backend')}
                {renderCategoryBlock('Database')}
              </div>
            </div>
          </SectionWrapper>

        </div>
      </div>
    </div>
  );
};

export default About;