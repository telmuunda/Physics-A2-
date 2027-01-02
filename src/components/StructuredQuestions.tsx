import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Minus, X } from 'lucide-react';
import type { Paper4Question as StructuredQuestion, QuestionPart } from '../data/paper4Types';
import { smartEvaluateStructuredPart, StructuredPartEvaluation } from '../utils/markingEvaluator';
import { typeset } from '../utils/typeset';
import { AnswerBox, Button, Choice, Marks, PageHeader, SearchField, Select, Sheet } from './ui';

const ALL = 'All';

interface NumberedQuestion extends StructuredQuestion {
  number: number;
  /** Title without the "Q1. " the data starts it with. */
  name: string;
  marks: number;
}

const numbered = (questions: StructuredQuestion[]): NumberedQuestion[] =>
  questions.map((q, i) => ({
    ...q,
    number: i + 1,
    name: q.title.replace(/^Q\d+\.\s*/, ''),
    marks: q.parts.reduce((sum, part) => sum + part.marks, 0),
  }));

const topicOptions = (questions: NumberedQuestion[]) => [
  { value: ALL, label: `All topics (${questions.length})` },
  ...Array.from(new Set(questions.map((q) => q.topic))).map((topic) => ({
    value: topic,
    label: `${topic} (${questions.filter((q) => q.topic === topic).length})`,
  })),
];

const partKey = (question: StructuredQuestion, part: QuestionPart) => `${question.id}_${part.partId}`;

/** "5.03e3" in the data reads as 5.03 × 10³. */
const standardForm = (value: string) =>
  typeset(
    value.replace(/e([+-]?\d+)$/i, (_, exponent: string) => {
      const digits = [...exponent.replace('+', '')].map((c) => (c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)]));
      return ` × 10${digits.join('')}`;
    })
  );

const POINT = {
  found: { Icon: Check, colour: 'text-tick', word: 'Found:' },
  missing: { Icon: X, colour: 'text-marker', word: 'Missing:' },
  unneeded: { Icon: Minus, colour: 'text-pencil', word: 'Not seen:' },
};

/** One marking point: the examiner's tick or cross, and the same thing in words. */
const Point: React.FC<{ kind: keyof typeof POINT; word?: string; children: React.ReactNode }> = ({
  kind,
  word,
  children,
}) => {
  const { Icon, colour, word: usual } = POINT[kind];
  return (
    <li className="flex gap-3">
      <Icon aria-hidden="true" strokeWidth={3} className={`mt-1 size-5 shrink-0 ${colour}`} />
      <span className="min-w-0">
        <span className={colour}>{word ?? usual}</span> {children}
      </span>
    </li>
  );
};

const Part: React.FC<{
  part: QuestionPart;
  answer: string;
  onAnswer: (answer: string) => void;
  evaluation?: StructuredPartEvaluation;
  mark?: number;
  onMark: (mark: number) => void;
  onEvaluate: () => void;
  revealed: boolean;
  onReveal: (revealed: boolean) => void;
}> = ({ part, answer, onAnswer, evaluation, mark, onMark, onEvaluate, revealed, onReveal }) => {
  const id = useId();
  const answerRef = useRef<HTMLTextAreaElement>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const [needsAnswer, setNeedsAnswer] = useState(false);
  const calculated = part.calculatedAnswer;
  const full = evaluation?.score === part.marks;

  const handleMark = () => {
    if (!answer.trim()) {
      setNeedsAnswer(true);
      answerRef.current?.focus();
      return;
    }
    onEvaluate();
    // The result renders with this click, so focus it once React has committed.
    requestAnimationFrame(() => resultRef.current?.focus());
  };

  return (
    <li className="grid grid-cols-[4rem_minmax(0,1fr)] gap-y-4 border-t border-rule pt-6">
      <h3 className="font-serif text-lg">
        <span className="sr-only">Part </span>
        {part.partId}
      </h3>
      <div className="flex items-end justify-between gap-4 font-serif text-lg">
        <p className="min-w-0">{typeset(part.questionText)}</p>
        <Marks n={part.marks} />
      </div>

      <div className="col-span-2 min-w-0 sm:col-span-1 sm:col-start-2">
        <label htmlFor={`${id}-answer`} className="mb-1 block text-sm text-pencil">
          Your answer<span className="sr-only"> to part {part.partId}</span>
        </label>
        <AnswerBox
          ref={answerRef}
          id={`${id}-answer`}
          rows={part.marks > 2 ? 4 : 3}
          value={answer}
          aria-invalid={needsAnswer || undefined}
          aria-describedby={[needsAnswer && `${id}-error`, calculated && `${id}-hint`].filter(Boolean).join(' ') || undefined}
          onChange={(e) => {
            onAnswer(e.target.value);
            setNeedsAnswer(false);
          }}
        />
        {calculated && (
          <p id={`${id}-hint`} className="mt-1 text-sm text-pencil">
            You can type a power of ten as 10^-3.
          </p>
        )}
        {needsAnswer && (
          <p id={`${id}-error`} role="alert" className="mt-1 text-sm text-marker">
            Write an answer first, or show the mark scheme.
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
          <Button variant="primary" onClick={handleMark}>
            Mark my answer
          </Button>
          <Button variant="quiet" className="-ml-1" aria-expanded={revealed} onClick={() => onReveal(!revealed)}>
            {revealed ? 'Hide mark scheme' : 'Show mark scheme'}
          </Button>
        </div>

        {evaluation && mark !== undefined && (
          <section className="mt-7 space-y-4">
            <div>
              <h4
                ref={resultRef}
                tabIndex={-1}
                className={`text-xl font-semibold tabular-nums outline-none ${
                  mark === part.marks ? 'text-tick' : mark > 0 ? 'text-ochre' : 'text-marker'
                }`}
              >
                {mark} of {part.marks} {part.marks === 1 ? 'mark' : 'marks'}
              </h4>
              <p className="mt-1 max-w-[65ch]">
                {mark === evaluation.score
                  ? evaluation.feedback
                  : `You changed this from ${evaluation.score}. Check it against the mark scheme below.`}
              </p>
            </div>
            <ul className="space-y-2">
              {evaluation.numericDetails && (
                <Point
                  kind={evaluation.numericMatched && evaluation.numericDetails.unitCorrect ? 'found' : 'missing'}
                  word="Final answer:"
                >
                  {typeset(evaluation.numericDetails.note)}
                </Point>
              )}
              {evaluation.keyPointsMatched.map((point) => (
                <Point key={point} kind="found">
                  {typeset(point)}
                </Point>
              ))}
              {evaluation.keyPointsMissed.map((point) => (
                <Point key={point} kind={full ? 'unneeded' : 'missing'}>
                  {typeset(point)}
                </Point>
              ))}
            </ul>
          </section>
        )}

        {(revealed || evaluation) && (
          <div className="mt-5">
            <Choice
              label="Marks awarded"
              options={Array.from({ length: part.marks + 1 }, (_, n) => ({ value: n, label: n }))}
              value={mark ?? -1}
              onChange={onMark}
            />
          </div>
        )}

        {revealed && (
          <div className="mt-7 space-y-6">
            <section>
              <h4 className="font-semibold">Mark scheme</h4>
              <p className="mt-1 max-w-[70ch] font-serif text-lg whitespace-pre-line">{typeset(part.markScheme)}</p>
            </section>
            <section>
              <h4 className="font-semibold">Model answer</h4>
              <p className="mt-1 max-w-[70ch] font-serif text-lg whitespace-pre-line">{typeset(part.modelAnswer)}</p>
              {calculated && (
                <p className="mt-2 text-pencil">
                  Final answer:{' '}
                  <strong className="font-semibold text-ink">
                    {standardForm(calculated.value)} {calculated.unit}
                  </strong>{' '}
                  to {calculated.sf} significant figures
                </p>
              )}
            </section>
            <section className="max-w-[70ch] border-l-[3px] border-marker pl-4">
              <h4 className="font-semibold text-marker">Where marks are lost</h4>
              <p className="mt-1">{typeset(part.examinerNotes)}</p>
            </section>
          </div>
        )}
      </div>
    </li>
  );
};

/** The structured questions of Paper 2 or Paper 4. Pass a constant list: it is numbered once per list. */
export const StructuredQuestions: React.FC<{
  title: string;
  questions: StructuredQuestion[];
  /** A question number and a word that both find something, to suggest what to search for. */
  searchExample: { number: string; word: string };
}> = ({ title, questions: source, searchExample }) => {
  const allQuestions = useMemo(() => numbered(source), [source]);
  const topics = useMemo(() => topicOptions(allQuestions), [allQuestions]);
  const totalMarks = allQuestions.reduce((sum, q) => sum + q.marks, 0);

  const [selectedId, setSelectedId] = useState(allQuestions[0].id);
  const [topic, setTopic] = useState(ALL);
  const [search, setSearch] = useState('');
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [marks, setMarks] = useState<Record<string, number>>({});
  const [evaluations, setEvaluations] = useState<Record<string, StructuredPartEvaluation>>({});

  const headingRef = useRef<HTMLHeadingElement>(null);
  const listRef = useRef<HTMLOListElement>(null);

  const questions = useMemo(() => {
    const query = search.trim().toLowerCase();
    return allQuestions.filter(
      (q) =>
        (topic === ALL || q.topic === topic) &&
        [q.name, q.topic, q.context, `q${q.number}`].some((text) => text.toLowerCase().includes(query))
    );
  }, [allQuestions, topic, search]);

  // A filter can hide the selected question. Show the first match, and return to the selection when it is cleared.
  const position = Math.max(
    0,
    questions.findIndex((q) => q.id === selectedId)
  );
  const active = questions[position] as NumberedQuestion | undefined;

  // Keep the open question in view inside the list, without scrolling the page.
  useEffect(() => {
    const list = listRef.current;
    const item = list?.querySelector<HTMLElement>('[aria-current]');
    if (!list || !item) return;
    const top = item.offsetTop;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (top + item.offsetHeight > list.scrollTop + list.clientHeight)
      list.scrollTop = top + item.offsetHeight - list.clientHeight;
  }, [active?.id, questions]);

  const step = (by: number) => {
    const next = questions[position + by];
    if (!next) return;
    setSelectedId(next.id);
    requestAnimationFrame(() => {
      headingRef.current?.focus({ preventScroll: true });
      headingRef.current?.scrollIntoView({ block: 'start' });
    });
  };

  const clearFilters = () => {
    setTopic(ALL);
    setSearch('');
  };

  const evaluate = (question: StructuredQuestion, part: QuestionPart) => {
    const key = partKey(question, part);
    const result = smartEvaluateStructuredPart(answers[key] ?? '', part);
    setEvaluations((prev) => ({ ...prev, [key]: result }));
    setMarks((prev) => ({ ...prev, [key]: result.score }));
    setRevealed((prev) => ({ ...prev, [key]: true }));
  };

  /** Marks earned on a question so far, or null if no part has been marked. */
  const earnedOn = (question: StructuredQuestion) => {
    const given = question.parts.map((part) => marks[partKey(question, part)]).filter((m) => m !== undefined);
    return given.length > 0 ? given.reduce((sum, m) => sum + m, 0) : null;
  };

  let earned = 0;
  let attempted = 0;
  for (const question of allQuestions) {
    for (const part of question.parts) {
      const mark = marks[partKey(question, part)];
      if (mark === undefined) continue;
      earned += mark;
      attempted += part.marks;
    }
  }

  return (
    <div>
      <PageHeader
        title={title}
        aside={
          <p className="text-pencil">
            <strong className="text-lg font-semibold text-ink">{earned}</strong> of {attempted || totalMarks} marks
            {attempted > 0 && ' attempted'}
          </p>
        }
      >
        Marking looks for key phrases and the final value, so it can miss a correct answer. Change the mark if yours
        deserves a different one. In the schemes, B marks stand alone, M is for method, A for accuracy, and C for
        working that a correct answer implies.
      </PageHeader>

      <div className="grid items-start gap-x-8 gap-y-5 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <div className="min-w-0 lg:sticky lg:top-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <Select label="Topic" value={topic} onChange={setTopic} options={topics} />
            <SearchField
              label="Search questions"
              value={search}
              onChange={setSearch}
              placeholder={`${searchExample.number}, ${searchExample.word}`}
            />
          </div>

          {active && (
            <>
              <Select
                className="mt-4 lg:hidden"
                label="Question"
                value={active.id}
                onChange={setSelectedId}
                options={questions.map((q) => {
                  const score = earnedOn(q);
                  return {
                    value: q.id,
                    label: `${q.number}. ${q.name} ${score === null ? `[${q.marks}]` : `(${score} of ${q.marks})`}`,
                  };
                })}
              />
              <nav aria-label="Questions" className="mt-5 hidden lg:block">
                <ol
                  ref={listRef}
                  className="relative max-h-[calc(100vh-25rem)] min-h-48 divide-y divide-rule overflow-y-auto border-y border-edge"
                >
                  {questions.map((q) => {
                    const score = earnedOn(q);
                    const isActive = q.id === active.id;
                    return (
                      <li key={q.id}>
                        <button
                          type="button"
                          aria-current={isActive ? 'true' : undefined}
                          onClick={() => {
                            setSelectedId(q.id);
                            window.scrollTo(0, 0);
                          }}
                          className={`grid min-h-11 w-full grid-cols-[1.75rem_minmax(0,1fr)_auto] gap-x-2 border-l-[3px] py-2.5 pr-3 pl-2 text-left text-sm focus-visible:-outline-offset-3 ${
                            isActive ? 'border-ink bg-paper font-semibold' : 'border-transparent hover:text-pen'
                          }`}
                        >
                          <span className="tabular-nums">{q.number}</span>
                          <span>{q.name}</span>
                          {score === null ? (
                            <Marks n={q.marks} className="font-normal! text-pencil" />
                          ) : (
                            <span className="font-semibold whitespace-nowrap tabular-nums">
                              {score} of {q.marks}
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </nav>
            </>
          )}
        </div>

        {!active ? (
          <Sheet>
            <h2 className="text-lg font-semibold">No questions match “{search.trim()}”</h2>
            <p className="mt-1 mb-4 text-pencil">
              {topic === ALL
                ? `Try a shorter word, or a question number such as ${searchExample.number}.`
                : `You are only searching ${topic}.`}
            </p>
            <Button onClick={clearFilters}>Clear search</Button>
          </Sheet>
        ) : (
          <Sheet as="article">
            <div className="grid grid-cols-[1.75rem_minmax(0,1fr)] sm:grid-cols-[4rem_minmax(0,1fr)]">
              <span aria-hidden="true" className="font-serif text-lg font-semibold tabular-nums">
                {active.number}
              </span>
              <div>
                <h2 ref={headingRef} tabIndex={-1} className="scroll-mt-6 text-lg font-semibold outline-none">
                  <span className="sr-only">Question {active.number}: </span>
                  {active.name}
                </h2>
                <p className="mt-2 font-serif text-lg">{typeset(active.context)}</p>
              </div>
            </div>

            <ol className="mt-7 space-y-8">
              {active.parts.map((part) => {
                const key = partKey(active, part);
                return (
                  <Part
                    key={key}
                    part={part}
                    answer={answers[key] ?? ''}
                    onAnswer={(answer) => setAnswers((prev) => ({ ...prev, [key]: answer }))}
                    evaluation={evaluations[key]}
                    mark={marks[key]}
                    onMark={(mark) => setMarks((prev) => ({ ...prev, [key]: mark }))}
                    onEvaluate={() => evaluate(active, part)}
                    revealed={!!revealed[key]}
                    onReveal={(value) => setRevealed((prev) => ({ ...prev, [key]: value }))}
                  />
                );
              })}
            </ol>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-6">
              <p className="text-pencil tabular-nums">
                Total for question {active.number}: {earnedOn(active) !== null && `${earnedOn(active)} of `}
                {active.marks} marks
              </p>
              <div className="flex flex-wrap gap-2">
                <Button disabled={position === 0} onClick={() => step(-1)}>
                  <ChevronLeft aria-hidden="true" className="-ml-1 size-4" />
                  Previous
                </Button>
                <Button disabled={position >= questions.length - 1} onClick={() => step(1)}>
                  Next
                  <ChevronRight aria-hidden="true" className="-mr-1 size-4" />
                </Button>
              </div>
            </div>
          </Sheet>
        )}
      </div>
    </div>
  );
};
