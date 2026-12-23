/*
 * Plain-language wording for project results (approved December 2026). Keyed by project id, then by
 * the result's label in Sanity. `key` is the one-line text on the cards under the cover, `name` and
 * `plain` are the slider card. The original label and description stay behind the info button.
 * Projects and results that are not listed here simply use their Sanity text.
 */
export type ResultCopy = { key?: string; name?: string; plain?: string };

export const PROJECT_COPY: Record<string, Record<string, ResultCopy>> = {
  datagen: {
    'Of real-data macro-F1 (UCI Adult)': { key: 'As good as real data' },
    'Rows per second (statistical core)': { key: 'Rows per second' },
    'Cheaper than LLM-emits-rows at 10K': { key: 'Cheaper than an LLM' },
    'Mixed-type transfer (UCI Adult)': { name: 'Stands in for real data', plain: "Models trained only on DataGen's data scored almost as well as models trained on real data." },
    'Digits, RandomForest': { name: 'Digit recognition', plain: 'The score rose from 36.6% to 88.6% once the typical values and spread could be described.' },
    'NLP transfer (real reviews)': { name: 'Works on real reviews', plain: 'Trained on generated text, it scored 67.5% on 3,000 real reviews. Guessing would score 50%.' },
    'Range adherence': { name: 'Follows the rules', plain: 'All 40,000 values stayed inside the limits that were set.' },
    'Distribution fidelity': { name: 'Matches the requested shape', plain: 'The numbers follow the pattern that was asked for, with no detectable difference.' },
    Throughput: { name: 'Speed', plain: 'It builds 10,000 rows in under a tenth of a second, not counting the AI text step.' },
    'Cost vs. naive LLM rows': { name: 'Cost savings', plain: '10,000 rows cost about $0.002, against $0.15 when an AI model writes every row.' },
  },
  'gies-retention-graduation': {
    '4-year graduation gap': { key: '4-year graduation lead', name: '4-year graduation lead', plain: '88.1% of Gies students graduate in four years, against 74.2% across campus.' },
    'First-year retention': { plain: '766 of 787 new Gies students came back for their second year.' },
    'Retention gap (z-test)': { key: 'Retention lead', name: 'Retention lead', plain: 'Gies keeps more first-year students than the rest of campus, and the gap is very unlikely to be chance.' },
    'Variance explained (R²)': { name: 'Explained by retention', plain: 'Across 106 universities, first-year retention explains most of the difference in graduation rates.' },
    'Slope on retention': { name: 'Retention and graduation', plain: 'Each extra point of first-year retention goes with about 1.7 more points of graduation.' },
    'Graduate enrollment growth': { name: 'Graduate student growth', plain: 'Graduate students grew from 1,093 in 2016 to 6,443 in 2026.' },
  },
  'sentiment-insights': {
    'Random Forest test accuracy': { key: 'Best model accuracy', name: 'Best model accuracy', plain: 'The best classic model labeled about two in three unseen texts correctly.' },
    'Logistic Regression test accuracy': { key: 'Simpler model accuracy', name: 'Simpler model accuracy', plain: 'A faster model that is easy to explain came within two points of the best one.' },
    'AUC, positive class': { key: 'Spotting positive text', name: 'Spotting positive text', plain: 'Where 0.5 is guessing and 1 is perfect, it separates positive text well.' },
    'AUC, neutral class': { name: 'Spotting neutral text', plain: 'Neutral text is the hardest to recognise, because it carries few emotional clues.' },
    'Labeled texts': { plain: 'The examples used to train, tune and test the models.' },
    'Models in one app': { plain: 'Switch between two fast models and an AI language model on every request.' },
  },
  'mask-detection': {
    'Test accuracy': { plain: 'It was right on about 99 of every 100 photos it had never seen.' },
    'Final validation accuracy': { key: 'Validation accuracy', name: 'Validation accuracy', plain: 'It also did well on photos held back during training, a sign it learned rather than memorised.' },
    'Training images': { plain: 'Balanced between faces with and without masks.' },
    'Detection modes': { name: 'Ways to use it', plain: 'Check faces live on a webcam or upload a photo, all in the browser.' },
  },
  'resume-jd-matcher': {
    'Precision@1, unseen postings': { key: 'Best match ranked first', name: 'Best match ranked first', plain: 'It put the strongest of four candidates first for 45 of 53 new jobs. Guessing gets 25%.' },
    'Held-out postings': { key: 'Unseen job postings', name: 'Unseen job postings', plain: 'None of these jobs was used in training, so the test is fair.' },
    Parameters: { key: 'Model parameters', name: 'Model parameters', plain: 'Small enough to run on a free server, and still ahead of a leading AI model on this task.' },
    'Scoring methods compared': { name: 'Methods compared', plain: 'From simple word matching to a leading AI model, all scored on the same 106 pairs.' },
    'Spearman, held-out postings': { name: 'Ranking quality', plain: 'How closely its ranking matches the correct order, where 1 is perfect.' },
    'Mean absolute error': { name: 'Average error', plain: 'On a scale from 0 to 1, its scores are off by about 0.12 on average.' },
    'Spearman gained over Claude Opus 4.5': { name: 'Lead over Claude Opus 4.5', plain: 'It ranked the same resumes better than a leading AI model that had no extra training.' },
    'Behavioural tests passed': { name: 'Behaviour tests passed', plain: 'A known limit: extra keywords and filler can still raise the score.' },
    'Comparisons surviving correction': { name: 'Findings that held up', plain: 'After a stricter check, one of three early improvements was still significant.' },
    'Name-substitution spread': { name: 'Effect of changing names', plain: 'Swapping candidate names moved the score far less than its normal error.' },
  },
};

/**
 * Short facts for the "Data & model" cards, keyed by project id, then by the row's label in
 * Sanity. `fact` is the line on the card. `list` replaces the Sanity sentence in the pop-up where it
 * holds three or more separate things; without it the pop-up shows the Sanity text unchanged.
 */
export type SpecCopy = { fact: string; list?: string[] };

export const SPEC_COPY: Record<string, Record<string, SpecCopy>> = {
  datagen: {
    Source: { fact: 'No data needed, just describe the columns' },
    Size: { fact: '1 to 10,000 rows per run' },
    Coverage: { fact: '7 templates, 7 column types, 4 text tasks', list: ['**Templates:** e-commerce, healthcare, finance, education, sports, gaming, marketing', '**Column types:** text, number, email, date, boolean, categorical, formula', '**Text tasks:** classification, retrieval, QA, paraphrase pairs'] },
    'Dirty data': { fact: 'Adds missing values, noise and outliers' },
    Model: { fact: 'A chain of 7 AI models, for text only', list: ['**First choice:** Gemma 4 31B, through OpenRouter', '**Paid last resorts:** GPT-4o-mini and GPT-3.5 Turbo', '**Offline:** a full local engine'] },
    Approach: { fact: 'AI writes the text, NumPy makes the numbers' },
    Constraints: { fact: 'Formulas hold exactly in every row' },
    Evaluation: { fact: '5 reproducible benchmarks', list: ['**Repeats:** 5 seeds', '**Model families:** LogisticRegression, RandomForest, HistGradientBoosting', '**Compared with:** a Gaussian copula fit on real data, and Faker'] },
  },
  'gies-retention-graduation': {
    Sources: { fact: 'UIUC DAIR and NCES IPEDS' },
    Coverage: { fact: 'Fall 2016 to fall 2026', list: ['**Retention:** fall 2021–2025 cohorts', '**Graduation:** fall 2016–2020 cohorts', '**Enrollment:** fall 2016–2026', '**IPEDS:** 2019–2023'] },
    Size: { fact: '11 UIUC units, 106 public universities' },
    Preprocessing: { fact: 'Graduation totals rebuilt and checked' },
    Models: { fact: 'Two-proportion z-test and OLS regression' },
    Approach: { fact: 'Gies vs. campus, then Illinois vs. peers' },
    Validation: { fact: 'Checked three ways', list: ['**By year:** slope re-estimated for each year, 2019–2023', '**Influence:** slope re-estimated without high-influence schools', '**Fit:** UIUC residual checked against the residual spread'] },
    Tooling: { fact: 'Python, Tableau Public and ReportLab', list: ['**Analysis:** pandas, SciPy and statsmodels in Jupyter', '**Dashboard:** Tableau Public', '**Memo PDF:** ReportLab'] },
  },
  'sentiment-insights': {
    Source: { fact: 'Short social and review-style posts' },
    Size: { fact: '41,643 labeled texts', list: ['**Training:** 31,232', '**Validation:** 5,205', '**Test:** 5,206'] },
    Classes: { fact: 'Negative, neutral and positive' },
    Preprocessing: { fact: 'Text cleaned, classes balanced' },
    Models: { fact: '2 classic models and Llama 3.3 70B', list: ['**Logistic Regression**', '**Random Forest:** 500 trees', '**Meta Llama 3.3 70B:** through the Together API'] },
    Features: { fact: 'Words and short phrases (TF-IDF)' },
    Explainability: { fact: 'Shows how much each word counted', list: ['**Logistic Regression:** coefficient × TF-IDF for each word', '**Random Forest:** feature importance × TF-IDF for each word', '**LLM:** a written explanation'] },
    Evaluation: { fact: 'Scored on validation and test sets', list: ['**Scores:** accuracy, per-class precision, recall and F1', '**Curves:** one-vs-rest ROC and learning curves', '**Errors:** confusion matrices'] },
  },
  'mask-detection': {
    Source: { fact: 'Face Mask Dataset on Kaggle' },
    Size: { fact: '3,833 images, about half with a mask' },
    Split: { fact: '80% training, 20% testing' },
    Augmentation: { fact: 'Random turns, shifts, zooms and flips' },
    'Face detector': { fact: 'OpenCV SSD (ResNet-10)' },
    Classifier: { fact: 'MobileNetV2 with a new head' },
    Training: { fact: '20 epochs on 224×224 images', list: ['**Optimizer:** Adam', '**Loss:** binary cross-entropy', '**Batch size:** 32'] },
    Serving: { fact: 'Live webcam or uploaded photos' },
  },
  'resume-jd-matcher': {
    Source: { fact: 'Real job postings, synthetic resumes', list: ['**Postings:** about 1,150 scraped from LinkedIn, curated to 255 for training plus 53 held out', '**Range:** 14 industries and 4 seniority levels', '**Resumes and scores:** synthetic, generated against those real postings and hand-curated'] },
    Size: { fact: '1,027 labelled pairs', list: ['**Training:** 815 pairs from 255 postings', '**Calibration:** 106 pairs', '**Final test:** 106 pairs', '**No overlap:** calibration and test pairs come from 53 separate postings'] },
    Classes: { fact: '5 match types' },
    Preprocessing: { fact: 'Keeps requirements, drops boilerplate', list: ['**Trimming:** requirements first, with EEO, benefits and salary boilerplate stripped, at 350 words', '**Augmentation:** 3×, by section shuffling, sentence dropping and keyword noise', '**Leak check:** zero training-to-external posting overlap, asserted in code'] },
    Model: { fact: 'Fine-tuned MPNet, 109M parameters' },
    'Why this one': { fact: 'The alternative failed on unseen postings' },
    Training: { fact: 'About 24 minutes per seed on a Colab T4', list: ['**Loss:** CoSENT plus CosineSimilarity', '**Settings:** 4 epochs, batch 16, mixed precision', '**Seeds:** 42, 43 and 44'] },
    Evaluation: { fact: 'Tested on postings it had never seen', list: ['**Scores:** Spearman and MAE on the external final test, plus precision@1', '**Intervals:** cluster bootstrap that resamples postings rather than pairs', '**Calibration:** a reliability diagram', '**Bias:** a name-substitution audit', '**Behaviour:** four interventions', '**Baselines:** all scored on the identical pairs'] },
  },
};

/**
 * Context line under each pipeline stage, keyed by project id, then by the stage's label in
 * Sanity. Written from each project's repository. A stage that has its own detail in Sanity shows that.
 */
export const STEP_COPY: Record<string, Record<string, string>> = {
  'gies-retention-graduation': {
    'Download DAIR crosstabs and IPEDS data files': "DAIR publishes UIUC's own figures for each college. IPEDS is the federal database of US colleges, used here to compare Illinois with its peers.",
    'Clean, reconcile and document three tidy datasets': "One file each for college rates, enrollment and peer universities. Graduation rates are rebuilt from DAIR's year groups and match its own totals.",
    'Trend analysis and two-proportion z-test': 'Follows Gies against campus over five entering classes, then tests whether its 2.68-point retention lead over the other colleges could be chance.',
    'OLS regression across 106 public research universities': 'Measures how closely first-year retention goes with six-year graduation, and whether Illinois graduates more or fewer students than its retention predicts.',
    'Build the interactive Tableau dashboard': 'Lets visitors compare any college with campus, explore enrollment since 2016, and switch the peer comparison by year and group.',
    'Write a one-page findings memo for a program director': "Sums up what the numbers show, what they can't prove, and the question to ask next.",
  },
  'resume-jd-matcher': {
    'Ingest resume & JD': 'Each example pairs a real job description (JD) with a synthetic resume and a match score. There are 815 pairs, built from 255 job descriptions.',
    'Clean & truncate': 'Cuts benefits, salary and legal boilerplate from the job description, puts its requirements first, and caps both texts at 350 words.',
    'Augment pairs': 'Makes three altered copies of each pair by reordering sections, dropping sentences or rewording terms, so the model learns what a match is instead of memorising text.',
    'Train bi-encoder': 'A bi-encoder turns each text into a list of numbers that can be compared. MPNet, a language model, is fine-tuned so that good matches land close together.',
    'Calibrate score': 'Raw scores bunch up between about 0.5 and 0.9, so weak matches look strong. Platt scaling, fitted on 106 separate pairs, turns them into a readable percentage.',
    'Evaluate on unseen JDs': 'Scores another 106 pairs from job descriptions never used in training, next to simpler methods and Claude Opus 4.5.',
  },
};
