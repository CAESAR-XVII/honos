import { Fragment } from 'react';
import { segmentLatinTerms } from '../data/latinGlossary';

interface LatinTextProps {
  text: string;
  tone?: 'parchment' | 'dark';
}

export function LatinText({ text, tone = 'parchment' }: LatinTextProps) {
  const segments = segmentLatinTerms(text);
  const latinClass =
    tone === 'dark'
      ? 'italic font-bold text-[#F5D68E]'
      : 'italic font-bold text-[#5C1A31]';

  return (
    <>
      {segments.map((seg, idx) =>
        seg.isLatin ? (
          <strong key={idx} className={latinClass}>
            {seg.text}
          </strong>
        ) : (
          <Fragment key={idx}>{seg.text}</Fragment>
        ),
      )}
    </>
  );
}
