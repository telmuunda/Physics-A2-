import React, { useId, useState } from 'react';
import { Check, X } from 'lucide-react';
import { significantFigures } from '../../data/paper3Experiments';
import { smartEvaluateStructuredPart } from '../../utils/markingEvaluator';
import { Button, Marks } from '../ui';

/** One stage of a practical question: advice on the left, the student's work on the right. */
export const Stage: React.FC<{ title: string; marks: number; note: React.ReactNode; children: React.ReactNode }> = ({
  title,
  marks,
  note,
  children,
}) => (
  <section className="grid gap-x-10 gap-y-5 border-t border-rule py-8 md:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]">
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-lg font-semibold">{title}</h2>
        <Marks n={marks} className="font-serif text-lg" />
      </div>
      <div className="mt-2 space-y-3 text-pencil">{note}</div>
    </div>
    <div className="min-w-0 space-y-7">{children}</div>
  </section>
);

export const Verdict: React.FC<{ right: boolean; children: React.ReactNode }> = ({ right, children }) => {
  const Icon = right ? Check : X;
  return (
    <span className="flex gap-3">
      <Icon
        aria-hidden="true"
        strokeWidth={3}
        className={`mt-1 size-5 shrink-0 ${right ? 'text-tick' : 'text-marker'}`}
      />
      <span className="min-w-0">{children}</span>
    </span>
  );
};

/** Rewrites spellings that the unit reader does not know: 0,34, amps, 1/A and (A Ω)^-1. */
const tidy = (text: string) =>
  text
    .replace(/(\d),(?=\d)/g, '$1.')
    .replace(/\b(?:amperes?|amps?)(?![a-z])/gi, 'A')
    .replace(/(\d\s*)[\s(]1\s*\/\s*(?=\(?\s*[A-ZΩ])/gi, '$1 /')
    .replace(/\(\s*([A-ZΩΩ][A-ZΩΩ\s·.]*)\)\s*(?:\^?\s*\(?\s*[-−–]\s*1|⁻¹)/gi, '/($1)');

/** A numerical answer with its unit, checked against one value. The working appears once it is checked. */
export const NumberAnswer: React.FC<{
  label: React.ReactNode;
  value: number;
  /** An empty string for a quantity that has no unit. Leave out to accept the number alone. */
  unit?: string;
  /** Largest accepted difference, as a fraction of the value. */
  tolerance: number;
  /** Accepted numbers of significant figures. Leave out to accept any. */
  figures?: [min: number, max: number];
  working: React.ReactNode;
}> = ({ label, value, unit, tolerance, figures, working }) => {
  const id = useId();
  const [text, setText] = useState('');
  const [checked, setChecked] = useState(false);

  const details = smartEvaluateStructuredPart(tidy(text), {
    partId: '',
    questionText: '',
    marks: 1,
    markScheme: '',
    modelAnswer: '',
    keyPoints: [],
    examinerNotes: '',
    calculatedAnswer: { value: String(value), unit: unit ?? '', tolerance, sf: 2 },
  }).numericDetails;
  const inRange = details?.candidateValue !== undefined;
  const unitRight = inRange && (unit === undefined || details.unitCorrect);
  const typed = tidy(text).match(/\d*\.?\d+/g)?.find((number) => Number(number) === details?.candidateValue);
  const count = significantFigures(typed ?? '');
  const figuresRight = !figures || !typed || (count >= figures[0] && count <= figures[1]);
  const right = unitRight && figuresRight;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (text.trim()) setChecked(true);
      }}
    >
      <label htmlFor={id} className="mb-1 block">
        {label}
      </label>
      <div className="flex flex-wrap gap-2">
        <input
          id={id}
          value={text}
          autoComplete="off"
          onChange={(e) => {
            setText(e.target.value);
            setChecked(false);
          }}
          className="min-h-11 w-48 rounded-md border border-edge bg-paper px-3 text-base text-pen"
        />
        <Button type="submit" disabled={!text.trim()}>
          Check
        </Button>
      </div>
      <div role="status">
        {checked && (
          <div className="mt-3 max-w-[60ch] space-y-2">
            <Verdict right={right}>
              {right
                ? 'Correct.'
                : unitRight && figures
                  ? `The value is right, but not the number of significant figures. Give ${figures[0]} (or ${figures[1]}).`
                  : details?.note}
            </Verdict>
            <div className="pl-8 text-pencil">{working}</div>
          </div>
        )}
      </div>
    </form>
  );
};
