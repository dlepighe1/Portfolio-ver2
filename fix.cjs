const fs = require('fs');
let content = fs.readFileSync('pages/ProjectDetails.tsx', 'utf8');

const targetStr = `                  </FadeInSection>
                )}
            </div>`;

const newStr = `                  </FadeInSection>
                )}

               {/* Research Card */}
               {project.research && (
                 <FadeInSection delay={0.4}>
                   <div className="glass-card p-6 rounded-2xl bg-blue-500/5">
                     <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                       <ZoomIn size={20} className="text-blue-500 dark:text-blue-400" /> 
                       Research
                     </h3>
                     <ul className="space-y-4">
                       {project.research.map((item, idx) => (
                         <li key={idx} className="flex gap-3 text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
                           <span className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-2 shrink-0 shadow-[0_0_5px_rgba(59,130,246,0.5)]" />
                           {item}
                         </li>
                       ))}
                     </ul>
                   </div>
                 </FadeInSection>
               )}

               {/* Impact Card */}
               {project.impact && (
                 <FadeInSection delay={0.5}>
                   <div className="glass-card p-6 rounded-2xl bg-purple-500/5">
                     <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                       <Globe size={20} className="text-purple-500 dark:text-purple-400" /> 
                       Impact
                     </h3>
                     <ul className="space-y-4">
                       {project.impact.map((item, idx) => (
                         <li key={idx} className="flex gap-3 text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
                           <span className="w-1.5 h-1.5 rounded-full bg-purple-400 mt-2 shrink-0 shadow-[0_0_5px_rgba(168,85,247,0.5)]" />
                           {item}
                         </li>
                       ))}
                     </ul>
                   </div>
                 </FadeInSection>
               )}

               {/* Result Card */}
               {project.result && (
                 <FadeInSection delay={0.6}>
                   <div className="glass-card p-6 rounded-2xl bg-indigo-500/5">
                     <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                       <CheckCircle2 size={20} className="text-indigo-500 dark:text-indigo-400" /> 
                       Result
                     </h3>
                     <ul className="space-y-4">
                       {project.result.map((item, idx) => (
                         <li key={idx} className="flex gap-3 text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
                           <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-2 shrink-0 shadow-[0_0_5px_rgba(99,102,241,0.5)]" />
                           {item}
                         </li>
                       ))}
                     </ul>
                   </div>
                 </FadeInSection>
               )}
            </div>`;

// Normalize endings for replace
content = content.replace(/\r\n/g, '\n');
content = content.replace(targetStr, newStr);

fs.writeFileSync('pages/ProjectDetails.tsx', content);
console.log("Done");
