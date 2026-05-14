import { Customer, ClusteredCustomer, ClusterCenter, ClusterProfile } from '../types';

function distance(a: ClusterCenter, b: ClusterCenter): number {
  return Math.sqrt(
    Math.pow(a.annualIncome - b.annualIncome, 2) +
    Math.pow(a.spendingScore - b.spendingScore, 2)
  );
}

function assignClusters(customers: Customer[], centers: ClusterCenter[]): number[] {
  return customers.map(c => {
    let minDist = Infinity;
    let cluster = 0;
    centers.forEach((center, i) => {
      const d = distance({ annualIncome: c.annualIncome, spendingScore: c.spendingScore }, center);
      if (d < minDist) {
        minDist = d;
        cluster = i;
      }
    });
    return cluster;
  });
}

function updateCenters(customers: Customer[], assignments: number[], k: number): ClusterCenter[] {
  return Array.from({ length: k }, (_, i) => {
    const members = customers.filter((_, idx) => assignments[idx] === i);
    if (members.length === 0) {
      return { annualIncome: Math.random() * 100, spendingScore: Math.random() * 100 };
    }
    return {
      annualIncome: members.reduce((s, c) => s + c.annualIncome, 0) / members.length,
      spendingScore: members.reduce((s, c) => s + c.spendingScore, 0) / members.length,
    };
  });
}

// Deterministic init using k-means++ style spread
function initCenters(customers: Customer[], k: number): ClusterCenter[] {
  const seed = customers[Math.floor(customers.length / 2)];
  const centers: ClusterCenter[] = [{ annualIncome: seed.annualIncome, spendingScore: seed.spendingScore }];

  while (centers.length < k) {
    const distances = customers.map(c => {
      const pt = { annualIncome: c.annualIncome, spendingScore: c.spendingScore };
      return Math.min(...centers.map(center => distance(pt, center)));
    });
    const totalDist = distances.reduce((s, d) => s + d, 0);
    let threshold = totalDist * 0.5;
    for (let i = 0; i < distances.length; i++) {
      threshold -= distances[i];
      if (threshold <= 0) {
        centers.push({ annualIncome: customers[i].annualIncome, spendingScore: customers[i].spendingScore });
        break;
      }
    }
  }
  return centers;
}

export function kmeans(customers: Customer[], k: number, maxIter = 100): ClusteredCustomer[] {
  let centers = initCenters(customers, k);
  let assignments = assignClusters(customers, centers);

  for (let iter = 0; iter < maxIter; iter++) {
    const newCenters = updateCenters(customers, assignments, k);
    const newAssignments = assignClusters(customers, newCenters);

    const converged = newAssignments.every((a, i) => a === assignments[i]);
    centers = newCenters;
    assignments = newAssignments;
    if (converged) break;
  }

  return customers.map((c, i) => ({ ...c, cluster: assignments[i] }));
}

export function buildClusterProfiles(clustered: ClusteredCustomer[], k: number): ClusterProfile[] {
  const labels = [
    { label: 'Careful Spenders', description: 'Low income, low spending. Budget-conscious shoppers who rarely splurge.' },
    { label: 'Sensible Savers', description: 'High income, low spending. Affluent but conservative with retail purchases.' },
    { label: 'Standard Shoppers', description: 'Average income and spending. Typical middle-ground consumers.' },
    { label: 'Target Customers', description: 'Low income, high spending. Impulsive buyers — high engagement risk.' },
    { label: 'Prime Shoppers', description: 'High income, high spending. Most valuable segment for premium retailers.' },
  ];

  return Array.from({ length: k }, (_, i) => {
    const members = clustered.filter(c => c.cluster === i);
    const avgIncome = members.reduce((s, c) => s + c.annualIncome, 0) / (members.length || 1);
    const avgSpending = members.reduce((s, c) => s + c.spendingScore, 0) / (members.length || 1);
    const avgAge = members.reduce((s, c) => s + c.age, 0) / (members.length || 1);
    const maleCount = members.filter(c => c.gender === 'Male').length;
    const femaleCount = members.filter(c => c.gender === 'Female').length;

    // Assign descriptive labels based on cluster characteristics
    let profileIndex = 2;
    if (avgIncome < 45 && avgSpending < 45) profileIndex = 0;
    else if (avgIncome >= 65 && avgSpending < 45) profileIndex = 1;
    else if (avgIncome < 45 && avgSpending >= 60) profileIndex = 3;
    else if (avgIncome >= 65 && avgSpending >= 60) profileIndex = 4;

    return {
      id: i,
      size: members.length,
      avgAge: Math.round(avgAge),
      avgIncome: Math.round(avgIncome),
      avgSpending: Math.round(avgSpending),
      maleCount,
      femaleCount,
      label: labels[profileIndex].label,
      description: labels[profileIndex].description,
    };
  });
}
