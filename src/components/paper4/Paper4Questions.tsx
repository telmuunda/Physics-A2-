import React from 'react';
import { PAPER_4_QUESTIONS } from '../../data/paper4StructuredQuestions';
import { StructuredQuestions } from '../StructuredQuestions';

export const Paper4Questions: React.FC = () => (
  <StructuredQuestions
    title="Paper 4 structured questions"
    questions={PAPER_4_QUESTIONS}
    searchExample={{ number: 'Q48', word: 'Millikan' }}
  />
);
