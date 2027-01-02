import React from 'react';
import { PAPER_2_QUESTIONS } from '../../data/paper2StructuredQuestions';
import { StructuredQuestions } from '../StructuredQuestions';

export const Paper2Questions: React.FC = () => (
  <StructuredQuestions
    title="Paper 2 structured questions"
    questions={PAPER_2_QUESTIONS}
    searchExample={{ number: 'Q7', word: 'trolley' }}
  />
);
