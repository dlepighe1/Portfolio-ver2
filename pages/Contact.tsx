import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Mail, MapPin, Clock, Github, Linkedin, Twitter, Send } from 'lucide-react';
import { submitContactForm } from '../lib/contact';
import { PROFILE_LINKS } from '../constants';

// Public contact email (display + mailto fallback). The Web3Forms key used
// for actual delivery lives in VITE_WEB3FORMS_KEY — see .env.example.
const CONTACT_EMAIL = (import.meta.env.VITE_CONTACT_EMAIL as string | undefined) ?? '';

const Contact: React.FC = () => {
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  const [botcheck, setBotcheck] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('submitting');
    const result = await submitContactForm({ ...formState, botcheck });
    if (result.ok) {
      setStatus('success');
      setFormState({ name: '', email: '', subject: '', message: '' });
    } else if (result.error === 'not-configured' && CONTACT_EMAIL) {
      // No delivery key configured yet: open the visitor's mail app prefilled
      // so the message is never silently lost.
      const body = `${formState.message}\n\n— ${formState.name} (${formState.email})`;
      window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(formState.subject)}&body=${encodeURIComponent(body)}`;
      setStatus('idle');
    } else {
      setStatus('error');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormState({ ...formState, [e.target.name]: e.target.value });
  };

  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 relative">
      
      {/* Clean Background - Removed Artifacts/Blobs */}

      <div className="max-w-5xl mx-auto relative z-10">
        
        {/* Header Section */}
        <div className="text-center mb-16 space-y-4 max-w-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-block"
          >
             <h1 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white tracking-tight pb-1">
              Get In Touch
            </h1>
          </motion.div>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-slate-600 dark:text-slate-400 text-base md:text-lg leading-relaxed"
          >
            Have a project in mind, or just want to chat? I'd love to hear from you.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-12">
          
          {/* Left Column: Form (Spans 3 cols) */}
          <motion.div
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ delay: 0.15, duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
             className="lg:col-span-3"
          >
             <div className="glass-card p-8 md:p-10 rounded-3xl h-full relative overflow-hidden">
                
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-8">Send a Message</h2>
                
                {status === 'success' ? (
                   <div className="h-full flex flex-col items-center justify-center text-center space-y-6 min-h-[400px]">
                     <motion.div 
                       initial={{ scale: 0 }} 
                       animate={{ scale: 1 }} 
                       className="w-20 h-20 bg-primary-500/20 rounded-full flex items-center justify-center text-primary-400 border border-primary-500/30 shadow-[0_0_30px_rgba(59,130,246,0.2)]"
                     >
                       <CheckCircle size={40} />
                     </motion.div>
                     <div className="space-y-2">
                       <h3 className="text-2xl font-bold text-slate-900 dark:text-white">Message Sent!</h3>
                       <p className="text-slate-600 dark:text-slate-400 max-w-xs text-sm mx-auto">Thank you for reaching out. I'll get back to you within 24-48 hours.</p>
                     </div>
                     <button 
                       onClick={() => setStatus('idle')}
                       className="mt-6 px-6 py-2.5 glass-pill text-slate-900 dark:text-white font-medium hover:scale-105 transition-transform text-sm"
                     >
                       Send another message
                     </button>
                   </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                     {/* Honeypot — visually hidden, tabbed past, only bots fill it */}
                     <input
                       type="text"
                       name="botcheck"
                       value={botcheck}
                       onChange={(e) => setBotcheck(e.target.value)}
                       tabIndex={-1}
                       autoComplete="off"
                       aria-hidden="true"
                       className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden"
                     />
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       <div className="space-y-2">
                         <label className="text-xs font-bold text-slate-600 dark:text-slate-400 ml-1 uppercase tracking-wider">Name</label>
                         <input 
                           required
                           name="name"
                           value={formState.name}
                           onChange={handleChange}
                           type="text"
                           autoComplete="name"
                           className="w-full glass-inset rounded-xl p-3.5 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-primary-500/50 transition-all text-sm"
                           placeholder="John Doe"
                         />
                       </div>
                       
                       <div className="space-y-2">
                         <label className="text-xs font-bold text-slate-600 dark:text-slate-400 ml-1 uppercase tracking-wider">Email</label>
                         <input 
                           required
                           name="email"
                           value={formState.email}
                           onChange={handleChange}
                           type="email"
                           autoComplete="email"
                           className="w-full glass-inset rounded-xl p-3.5 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-primary-500/50 transition-all text-sm"
                           placeholder="john@example.com"
                         />
                       </div>
                     </div>

                     <div className="space-y-2">
                       <label className="text-xs font-bold text-slate-600 dark:text-slate-400 ml-1 uppercase tracking-wider">Subject</label>
                       <input 
                         required
                         name="subject"
                         value={formState.subject}
                         onChange={handleChange}
                         type="text" 
                         className="w-full glass-inset rounded-xl p-3.5 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-primary-500/50 transition-all text-sm"
                         placeholder="Project Inquiry"
                       />
                     </div>

                     <div className="space-y-2">
                       <label className="text-xs font-bold text-slate-600 dark:text-slate-400 ml-1 uppercase tracking-wider">Message</label>
                       <textarea 
                         required
                         name="message"
                         value={formState.message}
                         onChange={handleChange}
                         maxLength={500}
                         rows={5}
                         className="w-full glass-inset rounded-xl p-3.5 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-primary-500/50 transition-all resize-none text-sm leading-relaxed"
                         placeholder="Tell me about your project..."
                       />
                       <div className="text-right text-[10px] text-slate-500 font-medium">
                         {formState.message.length}/500
                       </div>
                     </div>

                     {status === 'error' && (
                       <div role="alert" className="glass-inset rounded-xl p-4 text-sm leading-relaxed text-red-600 dark:text-red-400 !border-red-500/30">
                         Something went wrong sending your message. Please try again
                         {CONTACT_EMAIL && (
                           <> or email me directly at{' '}
                             <a className="underline font-semibold" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
                           </>
                         )}.
                       </div>
                     )}

                     <button
                       type="submit"
                       disabled={status === 'submitting'}
                       className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-bold py-4 rounded-full transition-all duration-300 hover:shadow-[0_0_25px_rgba(37,99,235,0.4)] hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-4 text-sm tracking-wide"
                     >
                       {status === 'submitting' ? (
                         <span className="flex items-center gap-2">Processing...</span>
                       ) : (
                         <>
                           <span>Send Message</span>
                           <Send size={16} />
                         </>
                       )}
                     </button>
                  </form>
                )}
             </div>
          </motion.div>

          {/* Right Column: Info & Socials (Spans 2 cols) */}
          <div className="lg:col-span-2 flex flex-col gap-6">
              {/* Contact Info Card */}
              <motion.div
                 initial={{ opacity: 0, y: 20 }}
                 animate={{ opacity: 1, y: 0 }}
                 transition={{ delay: 0.25, duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
                 className="glass-card p-8 rounded-3xl flex-grow relative overflow-hidden"
              >
                 <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-8">Contact Info</h2>
                 <div className="space-y-8">
                    {/* Email */}
                    <div className="flex items-center gap-4 group">
                      <div className="w-12 h-12 rounded-2xl glass-card flex items-center justify-center shrink-0 text-primary-600 dark:text-primary-400 group-hover:bg-primary-600 group-hover:text-white transition-all duration-300 shadow-sm">
                        <Mail size={22} />
                      </div>
                      <div>
                        <h3 className="text-slate-800 dark:text-slate-200 font-bold text-base mb-1">Email</h3>
                        {CONTACT_EMAIL ? (
                          <a href={`mailto:${CONTACT_EMAIL}`} className="text-slate-600 dark:text-slate-400 text-sm hover:text-slate-900 dark:hover:text-white transition-colors break-all">{CONTACT_EMAIL}</a>
                        ) : (
                          <p className="text-slate-600 dark:text-slate-400 text-sm">Reach me via the form</p>
                        )}
                      </div>
                    </div>

                    {/* Location */}
                    <div className="flex items-center gap-4 group">
                      <div className="w-12 h-12 rounded-2xl glass-card flex items-center justify-center shrink-0 text-primary-600 dark:text-primary-400 group-hover:bg-primary-600 group-hover:text-white transition-all duration-300 shadow-sm">
                        <MapPin size={22} />
                      </div>
                      <div>
                        <h3 className="text-slate-800 dark:text-slate-200 font-bold text-base mb-1">Location</h3>
                        <p className="text-slate-600 dark:text-slate-400 text-sm">United States</p>
                      </div>
                    </div>

                    {/* Availability */}
                    <div className="flex items-center gap-4 group">
                      <div className="w-12 h-12 rounded-2xl glass-card flex items-center justify-center shrink-0 text-primary-600 dark:text-primary-400 group-hover:bg-primary-600 group-hover:text-white transition-all duration-300 shadow-sm">
                        <Clock size={22} />
                      </div>
                      <div>
                        <h3 className="text-slate-800 dark:text-slate-200 font-bold text-base mb-1">Status</h3>
                        <p className="text-emerald-400 text-sm font-medium drop-shadow-[0_0_8px_rgba(52,211,153,0.3)]">Open to opportunities</p>
                      </div>
                    </div>
                 </div>
              </motion.div>

              {/* Socials Card */}
              <motion.div
                 initial={{ opacity: 0, y: 20 }}
                 animate={{ opacity: 1, y: 0 }}
                 transition={{ delay: 0.35, duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
                 className="glass-card p-8 rounded-3xl"
              >
                 <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Socials</h2>
                 <div className="flex gap-4 flex-wrap">
                    <a href={PROFILE_LINKS.github} target="_blank" rel="noreferrer" className="glass-card w-12 h-12 rounded-2xl flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-[#24292e] dark:hover:bg-[#24292e] hover:text-white dark:hover:text-white transition-all duration-300 hover:-translate-y-1 shadow-sm" aria-label="GitHub">
                      <Github size={22} />
                    </a>
                    <a href={PROFILE_LINKS.linkedin} target="_blank" rel="noreferrer" className="glass-card w-12 h-12 rounded-2xl flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-[#0077b5] dark:hover:bg-[#0077b5] hover:text-white dark:hover:text-white transition-all duration-300 hover:-translate-y-1 shadow-sm" aria-label="LinkedIn">
                      <Linkedin size={22} />
                    </a>
                    <a href={PROFILE_LINKS.twitter} target="_blank" rel="noreferrer" className="glass-card w-12 h-12 rounded-2xl flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-[#1DA1F2] dark:hover:bg-[#1DA1F2] hover:text-white dark:hover:text-white transition-all duration-300 hover:-translate-y-1 shadow-sm" aria-label="Twitter">
                      <Twitter size={22} />
                    </a>
                 </div>
              </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;