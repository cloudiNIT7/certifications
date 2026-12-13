export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface Certification {
  id: string;
  name: string;
  description: string;
  provider: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  questions: Question[];
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  certifications: Certification[];
}

export type ViewState = 
  | { type: 'home' }
  | { type: 'category'; categoryId: string }
  | { type: 'certification'; categoryId: string; certId: string }
  | { type: 'exam'; categoryId: string; certId: string };
