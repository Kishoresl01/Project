export interface Task {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
}

export enum FilterType {
  ALL = 'ALL',
  ACTIVE = 'ACTIVE',
  COMPLETED = 'COMPLETED'
}