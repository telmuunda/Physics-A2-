import React, { useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Letter, PAPER_1_QUESTIONS } from '../../data/paper1Questions';
import { typeset } from '../../utils/typeset';
import { Button, PageHeader, Select, Sheet } from '../ui';

const ALL = 'All';
const LETTERS: Letter[] = ['A', 'B', 'C', 'D'];
const QUESTIONS = PAPER_1_QUESTIONS.map((q, i) => ({ ...q, number: i + 1 }));

const TOPICS = [
  { value: ALL, label: `All topics (${QUESTIONS.length})` },
  ...Array.from(new Set(QUESTIONS.map((q) => q.topic))).map((topic) => ({
    value: topic,
    label: `${topic} (${QUESTIONS.filter((q) => q.topic === topic).length})`,
  })),
];

export const MultipleChoice: React.FC = () => {
  const [topic, setTopic] = useState(ALL);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, Letter>>({});
  const headingRef = useRef<HTMLHeadingElement>(null);

  const questions = topic === ALL ? QUESTIONS : QUESTIONS.filter((q) => q.topic === topic);
  const current = questions[index];
  const chosen = answers[current.number];
  const right = chosen === current.answer;

  const attempted = Object.keys(answers).length;
  const correct = QUESTIONS.filter((q) => answers[q.number] === q.answer).length;

  const goTo = (next: number) => {
    setIndex(next);
    requestAnimationFrame(() => headingRef.current?.focus());
  };

  const startAgain = () => {
    setAnswers({});
    goTo(0);
  };

  return (
    <div>
      <PageHeader
        title="Multiple choice"
        aside={
          <p className="text-pencil">
            <strong className="text-lg font-semibold text-ink">{correct}</strong> of {attempted || QUESTIONS.length}{' '}
            {attempted > 0 ? 'correct' : 'marks'}
          </p>
        }
      >
        Paper 1 gives you 40 questions in 1 hour 15 minutes, a little under 2 minutes each. Wrong answers lose nothing,
        so never leave one blank. Your first choice here is the one that counts.
      </PageHeader>

      <div className="grid items-start gap-x-8 gap-y-5 lg:grid-cols-[17rem_minmax(0,1fr)]">
        {/* On a phone the question comes straight after the topic, and the grid goes below it */}
        <div className="min-w-0 max-lg:contents lg:sticky lg:top-6">
          <Select
            label="Topic"
            value={topic}
            onChange={(value) => {
              setTopic(value);
              setIndex(0);
            }}
            options={TOPICS}
          />
          <div className="max-lg:order-last lg:mt-4">
            <nav aria-label="Questions">
              <ol className="grid grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))] gap-1">
                {questions.map((q, i) => {
                  const given = answers[q.number];
                  const state = !given ? 'not answered' : given === q.answer ? 'correct' : 'wrong';
                  return (
                    <li key={q.number}>
                      <button
                        type="button"
                        aria-label={`Question ${q.number}, ${state}`}
                        aria-current={i === index ? 'true' : undefined}
                        onClick={() => goTo(i)}
                        className={`flex size-11 items-center justify-center gap-0.5 rounded-md border text-sm tabular-nums ${
                          i === index ? 'border-2 border-ink font-semibold' : 'border-rule hover:border-pen'
                        } ${
                          !given
                            ? 'bg-paper'
                            : given === q.answer
                              ? 'bg-tick-wash text-tick'
                              : 'bg-marker-wash text-marker'
                        }`}
                      >
                        {q.number}
                        {given &&
                          (given === q.answer ? (
                            <Check aria-hidden="true" strokeWidth={3} className="size-3" />
                          ) : (
                            <X aria-hidden="true" strokeWidth={3} className="size-3" />
                          ))}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </nav>
            {attempted > 0 && (
              <Button variant="quiet" className="mt-2" onClick={startAgain}>
                Clear all answers
              </Button>
            )}
          </div>
        </div>

        <Sheet as="article">
          <p className="mb-4 text-sm text-pencil">{current.topic}</p>
          <div className="grid grid-cols-[2.5rem_minmax(0,1fr)] font-serif text-lg">
            <span aria-hidden="true" className="font-semibold tabular-nums">
              {current.number}
            </span>
            <h2 ref={headingRef} tabIndex={-1} className="max-w-[65ch] text-pretty outline-none">
              <span className="sr-only">Question {current.number}: </span>
              {typeset(current.question)}
            </h2>
          </div>

          <ol className="mt-6 space-y-2 sm:pl-10">
            {current.options.map((option, i) => {
              const letter = LETTERS[i];
              const isAnswer = letter === current.answer;
              const marked = chosen && (isAnswer || letter === chosen);
              return (
                <li key={letter}>
                  <button
                    type="button"
                    // Disabling the chosen button would drop keyboard focus, so it only ignores further clicks.
                    disabled={!!chosen && letter !== chosen}
                    aria-disabled={letter === chosen || undefined}
                    onClick={() => setAnswers((prev) => ({ [current.number]: letter, ...prev }))}
                    className={`flex min-h-11 w-full items-center gap-4 aria-disabled:cursor-not-allowed rounded-md border px-4 py-2 text-left font-serif text-lg transition-colors ${
                      marked
                        ? isAnswer
                          ? 'border-tick bg-tick-wash'
                          : 'border-marker bg-marker-wash'
                        : 'border-edge not-disabled:hover:border-pen not-disabled:hover:text-pen disabled:border-rule disabled:text-pencil'
                    }`}
                  >
                    <span className="font-sans text-base font-semibold">{letter}</span>
                    <span className="min-w-0 flex-1">{typeset(option)}</span>
                    {marked &&
                      (isAnswer ? (
                        <Check aria-hidden="true" strokeWidth={3} className="size-5 shrink-0 text-tick" />
                      ) : (
                        <X aria-hidden="true" strokeWidth={3} className="size-5 shrink-0 text-marker" />
                      ))}
                  </button>
                </li>
              );
            })}
          </ol>

          <div role="status" className="sm:pl-10">
            {chosen && (
              <div className="mt-6">
                <p className={`text-xl font-semibold ${right ? 'text-tick' : 'text-marker'}`}>
                  {right ? 'Correct' : `You chose ${chosen}. The answer is ${current.answer}.`}
                </p>
                <p className="mt-2 max-w-[65ch]">{typeset(current.working)}</p>
              </div>
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-6">
            <p className="text-pencil tabular-nums">
              {index + 1} of {questions.length}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button disabled={index === 0} onClick={() => goTo(index - 1)}>
                <ChevronLeft aria-hidden="true" className="-ml-1 size-4" />
                Previous
              </Button>
              <Button
                variant={chosen ? 'primary' : 'secondary'}
                disabled={index === questions.length - 1}
                onClick={() => goTo(index + 1)}
              >
                Next
                <ChevronRight aria-hidden="true" className="-mr-1 size-4" />
              </Button>
            </div>
          </div>
        </Sheet>
      </div>
    </div>
  );
};
