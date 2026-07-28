import React from 'react';

export interface TextSegment {
  text: string;
  bold: boolean;
}

// Only **bold** is markup; everything else is literal. The span may not contain
// a `*` or a line break, so stray asterisks in CMS copy (2 ** 3, a bullet at the
// start of a line) never swallow the rest of the paragraph.
const BOLD_SPAN = /\*\*([^*\n]+)\*\*/g;

export const parseBold = (text: string): TextSegment[] => {
  const segments: TextSegment[] = [];
  let cursor = 0;

  for (const match of text.matchAll(BOLD_SPAN)) {
    const start = match.index!;
    if (start > cursor) segments.push({ text: text.slice(cursor, start), bold: false });
    segments.push({ text: match[1], bold: true });
    cursor = start + match[0].length;
  }

  if (cursor < text.length) segments.push({ text: text.slice(cursor), bold: false });
  return segments;
};

// Renders CMS prose with **bold** applied. Inline-only: it emits text nodes and
// <strong>, so it drops straight into any existing <p> and inherits its size,
// colour and whitespace handling.
export const RichText: React.FC<{ text?: string | null }> = ({ text }) => {
  if (!text) return null;
  return (
    <>
      {parseBold(text).map((segment, idx) =>
        segment.bold ? (
          <strong key={idx} className="font-semibold text-slate-900 dark:text-white">
            {segment.text}
          </strong>
        ) : (
          <React.Fragment key={idx}>{segment.text}</React.Fragment>
        )
      )}
    </>
  );
};
