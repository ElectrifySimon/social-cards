export type Mode = 'event' | 'stat' | 'chart'
export type Format = '4:5' | '1:1'

export type Content = {
  mode: Mode
  format: Format
  kicker: string
  headline: string
  sub: string
  date: string
  who: string
  where: string
  value: number
  unit: string
  takeaway: string
  source: string
  csv: string
  callouts: string
}

export const DIMS: Record<Format, { w: number; h: number }> = {
  '4:5': { w: 1080, h: 1350 },
  '1:1': { w: 1080, h: 1080 },
}

export const starter: Content = {
  mode: 'event',
  format: '4:5',
  kicker: 'SPEAKING AT',
  headline: 'China International CSP Conference',
  sub: '13th edition, CSPPLAZA annual conference',
  date: '27 NOV 2026',
  who: 'Simon Benmarraze',
  where: 'IRENA · IITC',
  value: 131,
  unit: 'GW',
  takeaway: 'Concentrated solar capacity added in 2025, a record year',
  source: 'Source: your dataset',
  csv: '2019,24\n2020,29\n2021,33\n2022,41\n2023,58\n2024,86\n2025,131',
  callouts: '3,2022,Slow start\n6,2025,Record year',
}
