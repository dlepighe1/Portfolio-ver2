import { describe, it, expect } from 'vitest';
import { parseBold } from './richText';

describe('parseBold', () => {
  it('returns a single plain segment when there is no markup', () => {
    expect(parseBold('Plain sentence.')).toEqual([{ text: 'Plain sentence.', bold: false }]);
  });

  it('splits a **bold** span out of the surrounding text', () => {
    expect(parseBold('Reached **94%** accuracy')).toEqual([
      { text: 'Reached ', bold: false },
      { text: '94%', bold: true },
      { text: ' accuracy', bold: false },
    ]);
  });

  it('handles several bold spans', () => {
    expect(parseBold('**A** then **B**')).toEqual([
      { text: 'A', bold: true },
      { text: ' then ', bold: false },
      { text: 'B', bold: true },
    ]);
  });

  it('handles a span at the very start and end', () => {
    expect(parseBold('**All bold**')).toEqual([{ text: 'All bold', bold: true }]);
  });

  it('leaves an unclosed marker as literal text', () => {
    expect(parseBold('2 ** 3 is not bold')).toEqual([{ text: '2 ** 3 is not bold', bold: false }]);
  });

  it('leaves empty markers as literal text', () => {
    expect(parseBold('****')).toEqual([{ text: '****', bold: false }]);
  });

  it('does not let a span run across a line break', () => {
    expect(parseBold('**open\nclosed**')).toEqual([{ text: '**open\nclosed**', bold: false }]);
  });

  it('keeps newlines intact so whitespace-pre-line still works', () => {
    expect(parseBold('line one\n\n**line two**')).toEqual([
      { text: 'line one\n\n', bold: false },
      { text: 'line two', bold: true },
    ]);
  });

  it('returns nothing for empty input', () => {
    expect(parseBold('')).toEqual([]);
  });
});
