import usStatesData from '../data/us-states-demographics.json';
import worldData from '../data/world-demographics.json';

export interface StateDemographics {
  fips: string;
  name: string;
  // race (US only)
  white?: number; black?: number; hispanic?: number; asian?: number;
  aian?: number; nhpi?: number; two_or_more?: number;
  // age
  median_age?: number; pct_under18?: number; pct_65plus?: number;
  // income / poverty
  mhi?: number; pct_poverty?: number;
  // education
  pct_bachelors?: number;
}

export interface CountryDemographics {
  iso2: string;
  name: string;
  gdp_per_capita?: number | null;
  life_expectancy?: number;
  pct_urban?: number;
  pct_under15?: number;
  pct_65plus?: number;
  poverty_extreme?: number | null;
  literacy_rate?: number | null;
}

export const US_STATES: StateDemographics[] = usStatesData as StateDemographics[];
export const WORLD_COUNTRIES: CountryDemographics[] = worldData as CountryDemographics[];

export const usStatesByFips = Object.fromEntries(US_STATES.map(s => [s.fips, s]));
export const worldByIso2 = Object.fromEntries(WORLD_COUNTRIES.map(c => [c.iso2, c]));

export interface DemographicField {
  key: string;
  label: string;
  group: 'race' | 'age' | 'income' | 'education';
  scope: 'us' | 'world' | 'both';
  format: 'percent' | 'currency' | 'years' | 'score';
  defaultColor: [number, number, number];
}

export const DEMOGRAPHIC_FIELDS: DemographicField[] = [
  // Race (US only)
  { key: 'white',       label: 'White (non-Hispanic)',     group: 'race',      scope: 'us',    format: 'percent',  defaultColor: [220, 220, 240] },
  { key: 'black',       label: 'Black / African American', group: 'race',      scope: 'us',    format: 'percent',  defaultColor: [50,  50,  70]  },
  { key: 'hispanic',    label: 'Hispanic / Latino',        group: 'race',      scope: 'us',    format: 'percent',  defaultColor: [210, 140, 60]  },
  { key: 'asian',       label: 'Asian',                    group: 'race',      scope: 'us',    format: 'percent',  defaultColor: [80,  160, 200] },
  { key: 'aian',        label: 'Am. Indian / Alaska Native',group:'race',      scope: 'us',    format: 'percent',  defaultColor: [160, 100, 50]  },
  { key: 'nhpi',        label: 'Native Hawaiian / Pacific Islander', group:'race', scope:'us', format: 'percent',  defaultColor: [60,  180, 140] },
  { key: 'two_or_more', label: 'Two or More Races',        group: 'race',      scope: 'us',    format: 'percent',  defaultColor: [160, 80,  180] },
  // Age
  { key: 'pct_under18', label: 'Under 18',                 group: 'age',       scope: 'us',    format: 'percent',  defaultColor: [80,  200, 120] },
  { key: 'pct_under15', label: 'Under 15',                 group: 'age',       scope: 'world', format: 'percent',  defaultColor: [80,  200, 120] },
  { key: 'pct_65plus',  label: '65 and older',             group: 'age',       scope: 'both',  format: 'percent',  defaultColor: [160, 100, 200] },
  { key: 'median_age',  label: 'Median age (older)',       group: 'age',       scope: 'us',    format: 'years',    defaultColor: [100, 100, 180] },
  // Income / poverty
  { key: 'pct_poverty', label: 'Below poverty line',       group: 'income',    scope: 'us',    format: 'percent',  defaultColor: [220, 80,  60]  },
  { key: 'poverty_extreme', label: 'Extreme poverty (<$2.15/day)', group:'income', scope:'world', format:'percent', defaultColor: [200, 60,  40]  },
  { key: 'mhi',         label: 'Median household income',  group: 'income',    scope: 'us',    format: 'currency', defaultColor: [60,  180, 80]  },
  { key: 'gdp_per_capita', label: 'GDP per capita',        group: 'income',    scope: 'world', format: 'currency', defaultColor: [60,  180, 80]  },
  { key: 'life_expectancy', label: 'Life expectancy',      group: 'income',    scope: 'world', format: 'years',    defaultColor: [60,  200, 160] },
  { key: 'literacy_rate', label: 'Adult literacy rate',    group: 'education', scope: 'world', format: 'percent',  defaultColor: [80,  120, 220] },
  // Education
  { key: 'pct_bachelors', label: "Bachelor's degree or higher", group:'education', scope:'us', format:'percent',  defaultColor: [80,  120, 220] },
  { key: 'pct_urban',   label: 'Urban population',         group: 'income',    scope: 'both',  format: 'percent',  defaultColor: [120, 120, 120] },
];

/** Normalize a raw value to 0–100 scale for blending. */
function normalize(key: string, value: number): number {
  // Percent fields are already 0–100
  if (['white','black','hispanic','asian','aian','nhpi','two_or_more',
       'pct_under18','pct_under15','pct_65plus','pct_poverty',
       'poverty_extreme','literacy_rate','pct_urban'].includes(key)) {
    return Math.min(100, Math.max(0, value));
  }
  // Median age: scale 20–55 → 0–100
  if (key === 'median_age') return Math.min(100, Math.max(0, (value - 20) / 35 * 100));
  // Life expectancy: scale 45–90 → 0–100
  if (key === 'life_expectancy') return Math.min(100, Math.max(0, (value - 45) / 45 * 100));
  // MHI: scale 30k–120k → 0–100
  if (key === 'mhi') return Math.min(100, Math.max(0, (value - 30000) / 90000 * 100));
  // GDP per capita: scale 0–100k → 0–100
  if (key === 'gdp_per_capita') return Math.min(100, Math.max(0, value / 100000 * 100));
  return Math.min(100, Math.max(0, value));
}

export interface Selection {
  key: string;
  color: [number, number, number];
  enabled: boolean;
}

export function blendColors(
  region: Record<string, number | null | undefined>,
  selections: Selection[]
): string {
  const active = selections.filter(s => s.enabled);
  if (active.length === 0) return '#cccccc';

  const weights = active.map(s => {
    const raw = region[s.key];
    if (raw == null) return 0;
    return normalize(s.key, raw);
  });
  const total = weights.reduce((a, b) => a + b, 0);
  if (total === 0) return '#cccccc';

  const [r, g, b] = active.reduce(
    ([ar, ag, ab], s, i) => [
      ar + s.color[0] * weights[i] / total,
      ag + s.color[1] * weights[i] / total,
      ab + s.color[2] * weights[i] / total,
    ],
    [0, 0, 0]
  );
  return `rgb(${Math.round(r)},${Math.round(g)},${Math.round(b)})`;
}

export function formatValue(key: string, value: number | null | undefined): string {
  if (value == null) return 'N/A';
  const field = DEMOGRAPHIC_FIELDS.find(f => f.key === key);
  if (!field) return String(value);
  switch (field.format) {
    case 'percent': return `${value.toFixed(1)}%`;
    case 'currency': return key === 'mhi'
      ? `$${Math.round(value).toLocaleString()}`
      : `$${Math.round(value).toLocaleString()}`;
    case 'years': return `${value.toFixed(1)} yrs`;
    default: return String(value);
  }
}
