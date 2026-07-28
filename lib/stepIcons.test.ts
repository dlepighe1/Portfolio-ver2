import { describe, it, expect } from 'vitest';
import { getStepIcon } from './stepIcons';

// The value of this module is that different steps get *different* icons, and
// that specific terms beat the generics that contain them. Both are asserted
// behaviourally rather than by pinning exact icon identities, so the table can
// be retuned without rewriting the tests.

const nameOf = (step: string) => {
  const Icon = getStepIcon(step);
  return (Icon as { displayName?: string; name?: string }).displayName
    ?? (Icon as { name?: string }).name
    ?? 'unknown';
};

describe('getStepIcon', () => {
  it('always returns a renderable component', () => {
    // Lucide icons are forwardRef objects, not plain function components.
    for (const step of ['', '   ', 'zzzz', 'Ingest data']) {
      const Icon = getStepIcon(step);
      expect(Icon).toBeTruthy();
      expect(['function', 'object']).toContain(typeof Icon);
    }
  });

  it('gives a realistic AI/ML pipeline a distinct icon per stage', () => {
    const pipeline = [
      'Ingest raw articles',
      'Clean and deduplicate text',
      'Tokenize and embed',
      'Fine-tune BERT classifier',
      'Evaluate against baseline',
      'Serve predictions via API',
      'Render results dashboard',
    ];
    const icons = pipeline.map(nameOf);
    expect(new Set(icons).size).toBe(pipeline.length);
  });

  it('gives a realistic automation workflow a distinct icon per stage', () => {
    const workflow = [
      'Cron trigger every morning',
      'Fetch new invoices from Gmail',
      'Run OCR on each PDF',
      'Validate extracted totals',
      'Insert rows into Postgres',
      'Notify the team on Slack',
    ];
    const icons = workflow.map(nameOf);
    expect(new Set(icons).size).toBe(workflow.length);
  });

  it('prefers the specific term over a generic one contained in the same step', () => {
    // "dataset" would match the database rule, but validation is the real subject.
    expect(nameOf('Validate the dataset')).toBe(nameOf('Validate totals'));
    expect(nameOf('Validate the dataset')).not.toBe(nameOf('Query the dataset'));

    // A branded destination beats the generic verb that precedes it.
    expect(nameOf('Send a message to Slack')).toBe(nameOf('Slack alert'));
    expect(nameOf('Send a message to Slack')).not.toBe(nameOf('Send the payload'));
  });

  it('is case- and phrasing-insensitive', () => {
    expect(nameOf('OCR the document')).toBe(nameOf('run ocr extraction'));
    expect(nameOf('Deploy to production')).toBe(nameOf('DEPLOYMENT'));
  });

  it('falls back to a neutral flow icon for unmatched text', () => {
    expect(nameOf('qqqq wwww')).toBe(nameOf('xxxx yyyy'));
  });
});

describe('subject extraction', () => {
  const nameOf = (step: string) => {
    const Icon = getStepIcon(step);
    return (Icon as { displayName?: string }).displayName ?? 'unknown';
  };

  it('ignores an illustrative parenthetical when choosing the icon', () => {
    // The example is what the user typed, not what the step does. Before this
    // was handled, "Schedule" inside the quote won and the step got a clock.
    const withExample = 'User inputs natural language command (e.g., "Schedule a sync with team")';
    expect(nameOf(withExample)).toBe(nameOf('User inputs natural language command'));
    expect(nameOf(withExample)).not.toBe(nameOf('Scheduled cron job runs nightly'));
  });

  it('still uses a parenthetical that carries the whole meaning', () => {
    expect(nameOf('Tokenization (BERT)')).toBe(nameOf('Tokenization'));
  });

  it('prefers the specific product over the platform running it', () => {
    // Both "n8n" and "Google Calendar" appear; the calendar is the subject.
    expect(nameOf('n8n syncs with Google Calendar API to check availability'))
      .not.toBe(nameOf('LangChain router dispatches execution task to n8n webhook'));
  });
});

describe('product user-flow steps', () => {
  const nameOf = (step: string) => {
    const Icon = getStepIcon(step);
    return (Icon as { displayName?: string }).displayName ?? 'unknown';
  };

  // User journeys are written in the language of what a person does, not what a
  // system does. This was the case that produced three identical fallback icons
  // in a row, which is the exact failure the module exists to prevent.
  it('gives an AR product journey a distinct icon per step', () => {
    const flow = [
      'Scan the target room to establish floor plane.',
      'Browse and select furniture item from Catalog.',
      'Drag and place the 3D model in the camera view.',
      'Adjust scaling, rotation, and custom material settings.',
      'Save configuration and export design specs to PDF.',
    ];
    const icons = flow.map(nameOf);
    expect(new Set(icons).size).toBe(flow.length);
  });

  it('never falls back to the generic glyph for common product verbs', () => {
    const generic = nameOf('qqqq wwww');
    for (const step of [
      'Browse the catalog', 'Select a plan', 'Drag the card', 'Adjust settings',
      'Edit the draft', 'Search for a user', 'Export as PDF', 'Sign up for an account',
    ]) {
      expect(nameOf(step), step).not.toBe(generic);
    }
  });
});

describe('design process steps', () => {
  const nameOf = (step: string) => {
    const Icon = getStepIcon(step);
    return (Icon as { displayName?: string }).displayName ?? 'unknown';
  };

  it('gives a design process a distinct icon per step', () => {
    const process = [
      'User Research',
      'Information Architecture',
      'Wireframing',
      'Design System creation',
      'Hi-Fi Prototyping',
    ];
    expect(new Set(process.map(nameOf)).size).toBe(process.length);
  });

  it('matches inflected forms, not just the dictionary noun', () => {
    // "wireframe" as a literal never matched "wireframing".
    expect(nameOf('Wireframing')).toBe(nameOf('Wireframes'));
    expect(nameOf('Wireframing')).not.toBe(nameOf('qqqq wwww'));
  });

  it('does not let a stemmed pattern match inside an unrelated word', () => {
    // "System" contains "stem"; it must not be read as text stemming.
    expect(nameOf('Design System creation')).not.toBe(nameOf('Apply stemming and stop words'));
  });

  it('reads usability testing as research rather than QA', () => {
    expect(nameOf('Usability Testing')).not.toBe(nameOf('Run the unit tests'));
    expect(nameOf('Usability Testing')).toBe(nameOf('Moderated user testing round'));
  });
});
