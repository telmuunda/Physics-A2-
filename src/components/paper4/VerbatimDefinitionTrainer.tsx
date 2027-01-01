import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, Minus, X } from 'lucide-react';
import { CIE_A2_DEFINITIONS } from '../../data/cieDefinitions';
import { DefinitionEvaluation, smartEvaluateDefinition } from '../../utils/markingEvaluator';
import { typeset } from '../../utils/typeset';
import { AnswerBox, Button, Marks, PageHeader, SearchField, Select, Sheet } from '../ui';

const ALL = 'All';

const TOPICS = [
  { value: ALL, label: `All topics (${CIE_A2_DEFINITIONS.length})` },
  ...Array.from(new Set(CIE_A2_DEFINITIONS.map((d) => d.topic))).map((topic) => ({
    value: topic,
    label: `${topic} (${CIE_A2_DEFINITIONS.filter((d) => d.topic === topic).length})`,
  })),
];

/** One marking point: the examiner's tick or cross in the margin, and the same thing in words. */
const Point: React.FC<{ kind: 'found' | 'missing' | 'unneeded'; children: React.ReactNode }> = ({
  kind,
  children,
}) => (
  <li className="grid grid-cols-[1.75rem_minmax(0,1fr)] sm:grid-cols-[2.5rem_minmax(0,1fr)]">
    {kind === 'found' ? (
      <Check aria-hidden="true" strokeWidth={3} className="mt-1 size-5 text-tick" />
    ) : kind === 'missing' ? (
      <X aria-hidden="true" strokeWidth={3} className="mt-1 size-5 text-marker" />
    ) : (
      <Minus aria-hidden="true" className="mt-1 size-5 text-pencil" />
    )}
    <div>{children}</div>
  </li>
);

const Points: React.FC<{ result: DefinitionEvaluation; accepted: string[][] }> = ({ result, accepted }) => {
  const full = result.score === result.maxMarks;
  return (
    <ul className="space-y-3">
      {result.matchedGroups.map((group) => (
        <Point key={group.criterion} kind="found">
          <span className="text-tick">Found:</span> {typeset(group.matchedWord)}
        </Point>
      ))}
      {result.missedGroups.map((group) => {
        const alternatives = accepted.find((phrases) => phrases[0] === group.criterion)?.slice(1) ?? [];
        return (
          <Point key={group.criterion} kind={full ? 'unneeded' : 'missing'}>
            <span className={full ? 'text-pencil' : 'text-marker'}>{full ? 'Not seen:' : 'Missing:'}</span>{' '}
            {typeset(group.criterion)}
            {alternatives.length > 0 && (
              <p className="text-sm text-pencil">Also accepted: {typeset(alternatives.join(', '))}</p>
            )}
          </Point>
        );
      })}
    </ul>
  );
};

export const VerbatimDefinitionTrainer: React.FC = () => {
  const [topic, setTopic] = useState(ALL);
  const [search, setSearch] = useState('');
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [marked, setMarked] = useState(false);
  const [needsAnswer, setNeedsAnswer] = useState(false);
  const [scores, setScores] = useState<Record<string, number>>({});

  const answerId = useId();
  const hintId = useId();
  const answerRef = useRef<HTMLTextAreaElement>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);

  const definitions = useMemo(() => {
    const query = search.trim().toLowerCase();
    return CIE_A2_DEFINITIONS.filter(
      (d) =>
        (topic === ALL || d.topic === topic) &&
        (d.term.toLowerCase().includes(query) || d.topic.toLowerCase().includes(query))
    );
  }, [topic, search]);

  const current = definitions[index];
  const result = useMemo(
    () => (current && marked ? smartEvaluateDefinition(answer, current) : null),
    [current, marked, answer]
  );

  useEffect(() => {
    if (marked) resultRef.current?.focus();
  }, [marked]);

  const clearAnswer = () => {
    setMarked(false);
    setAnswer('');
    setNeedsAnswer(false);
  };

  const show = (next: { topic?: string; search?: string }) => {
    if (next.topic !== undefined) setTopic(next.topic);
    if (next.search !== undefined) setSearch(next.search);
    setIndex(0);
    clearAnswer();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!current) return;
    if (!answer.trim()) {
      setNeedsAnswer(true);
      answerRef.current?.focus();
      return;
    }
    setScores((prev) => ({ ...prev, [current.id]: smartEvaluateDefinition(answer, current).score }));
    setMarked(true);
  };

  const goToNext = () => {
    clearAnswer();
    setIndex((i) => (i + 1) % definitions.length);
    answerRef.current?.focus();
  };

  const tryAgain = () => {
    clearAnswer();
    answerRef.current?.focus();
  };

  const fullMarks = CIE_A2_DEFINITIONS.filter((d) => scores[d.id] === d.marks).length;

  return (
    <div>
      <PageHeader
        title="Definitions"
        aside={
          <p className="text-pencil">
            Full marks on <strong className="text-lg font-semibold text-ink">{fullMarks}</strong> of{' '}
            {CIE_A2_DEFINITIONS.length}
          </p>
        }
      >
        Write each definition from memory, then mark it. Marking looks for the key phrases in any order, so it can
        miss a correct answer in unusual words. Check yours against the mark scheme.
      </PageHeader>

      <div className="mb-5 grid gap-4 sm:grid-cols-2">
        <Select label="Topic" value={topic} onChange={(value) => show({ topic: value })} options={TOPICS} />
        <SearchField
          label="Search definitions"
          value={search}
          onChange={(value) => show({ search: value })}
          placeholder="Flux, half-life"
        />
      </div>

      {!current ? (
        <Sheet>
          <h2 className="text-lg font-semibold">No definitions match “{search.trim()}”</h2>
          <p className="mt-1 mb-4 text-pencil">
            {topic === ALL ? 'Try a shorter word.' : `You are only searching ${topic}.`}
          </p>
          <Button onClick={() => show({ topic: ALL, search: '' })}>Clear search</Button>
        </Sheet>
      ) : (
        <Sheet as="article">
          <div className="mb-5 flex flex-wrap justify-between gap-x-6 text-sm text-pencil">
            <p>{current.topic}</p>
            <p className="tabular-nums">{current.pastPaperRef}</p>
          </div>

          <div className="grid grid-cols-[1.75rem_minmax(0,1fr)] font-serif text-lg sm:grid-cols-[2.5rem_minmax(0,1fr)]">
            <span className="font-semibold tabular-nums">{index + 1}</span>
            <div className="flex items-end justify-between gap-4">
              <h2>
                State or define: <strong className="font-semibold">{typeset(current.term)}</strong>
              </h2>
              <Marks n={current.marks} />
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 sm:pl-10">
            <label htmlFor={answerId} className="mb-1 block text-sm text-pencil">
              Your answer
            </label>
            <AnswerBox
              ref={answerRef}
              id={answerId}
              rows={3}
              value={answer}
              readOnly={marked}
              aria-invalid={needsAnswer || undefined}
              aria-describedby={needsAnswer ? hintId : undefined}
              onChange={(e) => {
                setAnswer(e.target.value);
                setNeedsAnswer(false);
              }}
            />
            {needsAnswer && (
              <p id={hintId} role="alert" className="mt-1 text-sm text-marker">
                Write an answer first, then mark it.
              </p>
            )}

            {!marked && (
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                <Button type="submit" variant="primary">
                  Mark my answer
                </Button>
                {definitions.length > 1 && (
                  <Button variant="quiet" onClick={goToNext}>
                    Skip
                  </Button>
                )}
              </div>
            )}
          </form>

          {result && (
            <div className="mt-7 space-y-7 border-t border-rule pt-6">
              <section className="space-y-4">
                <div className="sm:pl-10">
                  <h3
                    ref={resultRef}
                    tabIndex={-1}
                    className={`text-xl font-semibold tabular-nums outline-none ${
                      result.score === current.marks
                        ? 'text-tick'
                        : result.score > 0
                          ? 'text-ochre'
                          : 'text-marker'
                    }`}
                  >
                    {result.score} of {current.marks} {current.marks === 1 ? 'mark' : 'marks'}
                  </h3>
                  <p className="mt-1 max-w-[65ch]">{result.feedback}</p>
                </div>
                <Points result={result} accepted={current.requiredKeywords} />
              </section>

              <div className="space-y-6 sm:pl-10">
                <section>
                  <h3 className="font-semibold">Mark scheme</h3>
                  <p className="mt-1 max-w-[70ch] font-serif text-lg whitespace-pre-line">
                    {typeset(current.verbatimMarkScheme)}
                  </p>
                </section>
                <section>
                  <h3 className="font-semibold">Model answer</h3>
                  <p className="mt-1 max-w-[70ch] font-serif text-lg whitespace-pre-line">
                    {typeset(current.sampleAcceptableAnswer)}
                  </p>
                </section>
                <section className="max-w-[70ch] border-l-[3px] border-marker pl-4">
                  <h3 className="font-semibold text-marker">Where marks are lost</h3>
                  {result.detectedTraps.map((trap) => (
                    <p key={trap} className="mt-1">
                      <strong className="font-semibold">In your answer:</strong> {typeset(trap)}
                    </p>
                  ))}
                  <p className="mt-1">{typeset(current.examinerReportWarning)}</p>
                </section>

                <div className="flex flex-wrap items-center gap-3">
                  {definitions.length > 1 && (
                    <Button variant="primary" onClick={goToNext}>
                      Next definition
                    </Button>
                  )}
                  <Button onClick={tryAgain}>Try again</Button>
                </div>
              </div>
            </div>
          )}
        </Sheet>
      )}
    </div>
  );
};
