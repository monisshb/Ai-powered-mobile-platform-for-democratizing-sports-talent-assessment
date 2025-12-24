
export interface AssessmentResult {
  athleteName: string;
  sport: string;
  scores: {
    technique: number;
    power: number;
    agility: number;
    balance: number;
    potential: number;
  };
  summary: string;
  strengths: string[];
  areasForImprovement: string[];
  proComparison: string;
}

export interface HistoryItem {
  id: string;
  date: string;
  result: AssessmentResult;
  imageUrl: string;
}

export enum ViewState {
  HOME = 'home',
  ASSESS = 'assess',
  DASHBOARD = 'dashboard'
}
