import React from 'react';
import { CIE_A2_DEFINITIONS } from '../data/cieDefinitions';
import { PAPER_1_QUESTIONS } from '../data/paper1Questions';
import { PAPER_2_QUESTIONS } from '../data/paper2StructuredQuestions';
import { PAPER_4_QUESTIONS } from '../data/paper4StructuredQuestions';
import { typeset } from '../utils/typeset';
import { Marks, Sheet } from './ui';

const opening = PAPER_4_QUESTIONS[0];

const SECTIONS = [
  {
    paper: 'Paper 1',
    total: 40,
    target: 32,
    links: [
      {
        href: '#/multiple-choice',
        name: 'Multiple choice',
        about: `${PAPER_1_QUESTIONS.length} questions, as many as the real paper, with the working for each.`,
      },
    ],
  },
  {
    paper: 'Paper 2',
    total: 60,
    target: 48,
    links: [
      {
        href: '#/as-questions',
        name: 'Structured questions',
        about: `${PAPER_2_QUESTIONS.length} AS questions with mark schemes and model answers.`,
      },
    ],
  },
  {
    paper: 'Paper 3',
    total: 40,
    target: 32,
    links: [
      {
        href: '#/table-and-graph',
        name: 'Table and graph',
        about: 'Question 1. Complete a table, read a gradient and an intercept, and find two constants.',
      },
      {
        href: '#/evaluation',
        name: 'Evaluation',
        about: 'Question 2. Uncertainty, testing a relationship, and the limitations and improvements that earn marks.',
      },
    ],
  },
  {
    paper: 'Paper 4',
    total: 100,
    target: 90,
    links: [
      {
        href: '#/definitions',
        name: 'Definitions',
        about: `${CIE_A2_DEFINITIONS.length} terms to state from memory. Your wording is checked against the mark scheme.`,
      },
      {
        href: '#/questions',
        name: 'Structured questions',
        about: `${PAPER_4_QUESTIONS.length} questions with mark schemes and model answers.`,
      },
    ],
  },
  {
    paper: 'Paper 5',
    total: 30,
    target: 25,
    links: [
      {
        href: '#/planning',
        name: 'Planning',
        about: 'Question 1. Two experiments, broken down by where the 15 marks go.',
      },
      {
        href: '#/analysis',
        name: 'Analysis',
        about: 'Question 2. Table, error bars, best and worst lines, and the final uncertainty.',
      },
    ],
  },
];

const RULES = [
  {
    rule: 'Match the significant figures',
    detail:
      'Give a final answer to the least number of significant figures in the data, or one more. An answer to 1 or 5 significant figures loses the accuracy mark.',
  },
  {
    rule: 'Put a unit on every number',
    detail:
      'Know the compound units: T = N A⁻¹ m⁻¹, Wb = T m², F = C V⁻¹, and J kg⁻¹ K⁻¹ for specific heat capacity.',
  },
  {
    rule: 'Draw a large gradient triangle',
    detail:
      'Its hypotenuse must cover more than half of the line you drew. Read the coordinates from the line, never from plotted points.',
  },
];

export const Overview: React.FC = () => (
  <div className="space-y-12">
    <div>
      <h1 className="max-w-[24ch] text-[clamp(2rem,1.4rem+2.4vw,3rem)] leading-[1.08] font-semibold tracking-tight">
        Practise Papers 1 to 5 the way they are marked
      </h1>
      <p className="mt-3 max-w-[60ch] text-lg text-pencil">
        For Cambridge International A Level Physics (9702). Answer a question, then see which marks you earned and
        which words you left out.
      </p>
    </div>

    <Sheet as="article" className="font-serif text-lg">
      <div className="flex gap-4 sm:gap-6">
        <span className="font-semibold">1</span>
        <div className="min-w-0 flex-1">
          <p>{typeset(opening.context)}</p>
          <ol className="mt-6 space-y-8">
            {opening.parts.slice(0, 2).map((part, i) => (
              <li key={part.partId} className="flex gap-3 sm:gap-5">
                <span className="w-14 shrink-0">{part.partId}</span>
                <div className="min-w-0 flex-1">
                  <p>{typeset(part.questionText)}</p>
                  {i === 0 && (
                    <div aria-hidden="true" className="mt-9 space-y-9">
                      <div className="border-b border-dotted border-edge" />
                      <div className="border-b border-dotted border-edge" />
                    </div>
                  )}
                  <p className="mt-2 text-right">
                    <Marks n={part.marks} />
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <a
            href="#/questions"
            className="mt-6 inline-flex min-h-11 items-center rounded-md bg-pen px-5 font-sans text-base font-medium text-white transition-colors hover:bg-pen-deep"
          >
            Answer this question
          </a>
        </div>
      </div>
    </Sheet>

    <div className="grid gap-x-12 gap-y-10 md:grid-cols-2">
      {SECTIONS.map((section) => (
        <section key={section.paper}>
          <div className="flex items-baseline justify-between gap-4 border-b-2 border-ink pb-2">
            <h2 className="text-xl font-semibold tracking-tight">{section.paper}</h2>
            <p className="text-pencil tabular-nums">
              Aim for <strong className="font-semibold text-ink">{section.target}</strong> of {section.total} marks
            </p>
          </div>
          <ul className="divide-y divide-rule">
            {section.links.map((link) => (
              <li key={link.href} className="py-4">
                <a
                  href={link.href}
                  className="text-lg font-medium text-pen underline decoration-1 underline-offset-4 hover:decoration-2"
                >
                  {link.name}
                </a>
                <p className="mt-1 max-w-[50ch] text-pencil">{link.about}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>

    <section>
      <h2 className="text-xl font-semibold tracking-tight">Three habits that protect easy marks</h2>
      <dl className="mt-4 grid gap-x-10 gap-y-6 md:grid-cols-3">
        {RULES.map((item) => (
          <div key={item.rule}>
            <dt className="font-semibold">{item.rule}</dt>
            <dd className="mt-1 text-pencil">{item.detail}</dd>
          </div>
        ))}
      </dl>
    </section>
  </div>
);
