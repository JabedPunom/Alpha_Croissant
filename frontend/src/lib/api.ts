/**
 * API Service for Carbon Emission Calculator
 */

const API_BASE_URL = 'http://localhost:8000';

export interface TransportRequest {
  transport_mode: string;
  fuel_type: string;
  miles: number;
  vehicle_size?: string;
  user_id?: string;
}

export interface GamingRequest {
  platform: string;
  hours: number;
  user_id?: string;
}

export interface AIRequest {
  ai_type: string;
  requests: number;
  user_id?: string;
}

export interface SimulatorRequest {
  current_transport_mode: string;
  current_fuel_type: string;
  weekly_miles: number;
  new_transport_mode: string;
  new_fuel_type: string;
  diet_type?: string;
  new_diet_type?: string;
  energy_source?: string;
  new_energy_source?: string;
}

export interface ProgressEntry {
  user_id: string;
  user_name: string;
  activity_type: string;
  co2_saved: number;
  action_description: string;
}

export interface CalculationResult {
  status: string;
  calculation: {
    co2_kg: number;
    emission_factor: number;
    unit: string;
    [key: string]: any;
  };
  suggestions: Array<{
    icon: string;
    title: string;
    description: string;
    potential_savings: string;
  }>;
  comparison: {
    [key: string]: number;
  };
}

export interface SimulatorResult {
  status: string;
  current_weekly_emissions: { transport: number; diet: number; energy: number; total: number };
  new_weekly_emissions: { transport: number; diet: number; energy: number; total: number };
  weekly_savings: number;
  annual_savings: number;
  percentage_reduction: number;
  trees_equivalent: number;
}

export interface LeaderboardEntry {
  user_id: string;
  user_name: string;
  total_co2_saved: number;
}

// API Functions
export async function calculateTransportEmissions(data: TransportRequest): Promise<CalculationResult> {
  const response = await fetch(`${API_BASE_URL}/api/calculate/transport`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('Failed to calculate transport emissions');
  return response.json();
}

export async function calculateGamingEmissions(data: GamingRequest): Promise<CalculationResult> {
  const response = await fetch(`${API_BASE_URL}/api/calculate/gaming`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('Failed to calculate gaming emissions');
  return response.json();
}

export async function calculateAIEmissions(data: AIRequest): Promise<CalculationResult> {
  const response = await fetch(`${API_BASE_URL}/api/calculate/ai`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('Failed to calculate AI emissions');
  return response.json();
}

export async function runSimulator(data: SimulatorRequest): Promise<SimulatorResult> {
  const response = await fetch(`${API_BASE_URL}/api/simulator`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('Failed to run simulator');
  return response.json();
}

export async function addProgressEntry(entry: ProgressEntry): Promise<any> {
  const response = await fetch(`${API_BASE_URL}/api/progress/add`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(entry),
  });
  if (!response.ok) throw new Error('Failed to add progress entry');
  return response.json();
}

export async function getUserProgress(userId: string): Promise<any> {
  const response = await fetch(`${API_BASE_URL}/api/progress/${userId}`);
  if (!response.ok) throw new Error('Failed to get user progress');
  return response.json();
}

export async function getLeaderboard(): Promise<{ leaderboard: LeaderboardEntry[]; total_community_savings: number }> {
  const response = await fetch(`${API_BASE_URL}/api/leaderboard`);
  if (!response.ok) throw new Error('Failed to get leaderboard');
  return response.json();
}

export async function getEmissionFactors(): Promise<any> {
  const response = await fetch(`${API_BASE_URL}/api/emission-factors`);
  if (!response.ok) throw new Error('Failed to get emission factors');
  return response.json();
}

