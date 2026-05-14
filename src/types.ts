export interface Customer {
  id: number;
  gender: 'Male' | 'Female';
  age: number;
  annualIncome: number;
  spendingScore: number;
}

export interface ClusterCenter {
  annualIncome: number;
  spendingScore: number;
}

export interface ClusteredCustomer extends Customer {
  cluster: number;
}

export interface ClusterProfile {
  id: number;
  size: number;
  avgAge: number;
  avgIncome: number;
  avgSpending: number;
  maleCount: number;
  femaleCount: number;
  label: string;
  description: string;
}

export interface FilterRange {
  min: number;
  max: number;
}
