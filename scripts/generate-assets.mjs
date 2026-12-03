// Generates public/data/assets.json — the seed database of the Fake API.
// Run: node scripts/generate-assets.mjs  (deterministic: same output every time)
import { writeFileSync, mkdirSync } from 'node:fs'

let seed = 42
const rand = () => {
  seed = (seed * 16807) % 2147483647
  return (seed - 1) / 2147483646
}
const between = (min, max, digits = 2) => +(min + rand() * (max - min)).toFixed(digits)

// [ticker, name, sector, region]
const stocks = [
  ['AAPL', 'Apple Inc.', 'Tech', 'US'], ['MSFT', 'Microsoft Corp.', 'Tech', 'US'], ['NVDA', 'NVIDIA Corp.', 'Tech', 'US'],
  ['GOOGL', 'Alphabet Inc.', 'Tech', 'US'], ['AMZN', 'Amazon.com Inc.', 'Consumer', 'US'], ['META', 'Meta Platforms', 'Tech', 'US'],
  ['TSLA', 'Tesla Inc.', 'Consumer', 'US'], ['JPM', 'JPMorgan Chase', 'Finance', 'US'], ['BAC', 'Bank of America', 'Finance', 'US'],
  ['V', 'Visa Inc.', 'Finance', 'US'], ['MA', 'Mastercard Inc.', 'Finance', 'US'], ['JNJ', 'Johnson & Johnson', 'Healthcare', 'US'],
  ['PFE', 'Pfizer Inc.', 'Healthcare', 'US'], ['UNH', 'UnitedHealth Group', 'Healthcare', 'US'], ['LLY', 'Eli Lilly', 'Healthcare', 'US'],
  ['XOM', 'Exxon Mobil', 'Energy', 'US'], ['CVX', 'Chevron Corp.', 'Energy', 'US'], ['KO', 'Coca-Cola Co.', 'Consumer', 'US'],
  ['PEP', 'PepsiCo Inc.', 'Consumer', 'US'], ['PG', 'Procter & Gamble', 'Consumer', 'US'], ['WMT', 'Walmart Inc.', 'Consumer', 'US'],
  ['DIS', 'Walt Disney Co.', 'Consumer', 'US'], ['INTC', 'Intel Corp.', 'Tech', 'US'], ['AMD', 'Advanced Micro Devices', 'Tech', 'US'],
  ['ORCL', 'Oracle Corp.', 'Tech', 'US'], ['NEE', 'NextEra Energy', 'Energy', 'US'], ['GS', 'Goldman Sachs', 'Finance', 'US'],
  ['ASML', 'ASML Holding', 'Tech', 'EU'], ['SAP', 'SAP SE', 'Tech', 'EU'], ['NESN', 'Nestlé S.A.', 'Consumer', 'EU'],
  ['NOVN', 'Novartis AG', 'Healthcare', 'EU'], ['ROG', 'Roche Holding', 'Healthcare', 'EU'], ['MC', 'LVMH', 'Consumer', 'EU'],
  ['SHEL', 'Shell plc', 'Energy', 'EU'], ['TTE', 'TotalEnergies', 'Energy', 'EU'], ['ALV', 'Allianz SE', 'Finance', 'EU'],
  ['HSBA', 'HSBC Holdings', 'Finance', 'EU'], ['SIE', 'Siemens AG', 'Tech', 'EU'], ['AZN', 'AstraZeneca', 'Healthcare', 'EU'],
  ['TSM', 'Taiwan Semiconductor', 'Tech', 'Asia'], ['005930', 'Samsung Electronics', 'Tech', 'Asia'], ['7203', 'Toyota Motor', 'Consumer', 'Asia'],
  ['9984', 'SoftBank Group', 'Finance', 'Asia'], ['BABA', 'Alibaba Group', 'Consumer', 'Asia'], ['0700', 'Tencent Holdings', 'Tech', 'Asia'],
  ['6758', 'Sony Group', 'Tech', 'Asia'], ['INFY', 'Infosys Ltd.', 'Tech', 'Asia'], ['HDB', 'HDFC Bank', 'Finance', 'Asia'],
  ['KSPI', 'Kaspi.kz', 'Finance', 'Asia'], ['KAP', 'Kazatomprom', 'Energy', 'Asia'], ['HSBK', 'Halyk Bank', 'Finance', 'Asia'],
  ['KCEL', 'Kcell', 'Tech', 'Asia'], ['KZTO', 'KazTransOil', 'Energy', 'Asia'], ['RELI', 'Reliance Industries', 'Energy', 'Asia'],
]
const etfs = [
  ['VOO', 'Vanguard S&P 500 ETF', 'Diversified', 'US'], ['SPY', 'SPDR S&P 500 ETF', 'Diversified', 'US'],
  ['QQQ', 'Invesco QQQ Trust', 'Tech', 'US'], ['VTI', 'Vanguard Total Stock Market', 'Diversified', 'US'],
  ['VXUS', 'Vanguard Total Intl Stock', 'Diversified', 'Global'], ['VT', 'Vanguard Total World Stock', 'Diversified', 'Global'],
  ['SCHD', 'Schwab US Dividend Equity', 'Diversified', 'US'], ['VYM', 'Vanguard High Dividend Yield', 'Diversified', 'US'],
  ['XLK', 'Technology Select SPDR', 'Tech', 'US'], ['XLF', 'Financial Select SPDR', 'Finance', 'US'],
  ['XLV', 'Health Care Select SPDR', 'Healthcare', 'US'], ['XLE', 'Energy Select SPDR', 'Energy', 'US'],
  ['VGK', 'Vanguard FTSE Europe', 'Diversified', 'EU'], ['EWJ', 'iShares MSCI Japan', 'Diversified', 'Asia'],
  ['EEM', 'iShares MSCI Emerging Mkts', 'Diversified', 'Global'], ['IWM', 'iShares Russell 2000', 'Diversified', 'US'],
  ['ARKK', 'ARK Innovation ETF', 'Tech', 'US'], ['ICLN', 'iShares Global Clean Energy', 'Energy', 'Global'],
  ['SOXX', 'iShares Semiconductor', 'Tech', 'US'], ['IXJ', 'iShares Global Healthcare', 'Healthcare', 'Global'],
  ['DGRO', 'iShares Core Dividend Growth', 'Diversified', 'US'], ['FXI', 'iShares China Large-Cap', 'Diversified', 'Asia'],
  ['INDA', 'iShares MSCI India', 'Diversified', 'Asia'], ['EWG', 'iShares MSCI Germany', 'Diversified', 'EU'],
  ['GLD', 'SPDR Gold Shares', 'Commodities', 'Global'], ['SLV', 'iShares Silver Trust', 'Commodities', 'Global'],
]
const bonds = [
  ['TLT', 'iShares 20+ Year Treasury', 'Gov', 'US'], ['IEF', 'iShares 7-10 Year Treasury', 'Gov', 'US'],
  ['SHY', 'iShares 1-3 Year Treasury', 'Gov', 'US'], ['BND', 'Vanguard Total Bond Market', 'Gov', 'US'],
  ['AGG', 'iShares Core US Aggregate', 'Gov', 'US'], ['TIP', 'iShares TIPS Bond', 'Gov', 'US'],
  ['LQD', 'iShares IG Corporate Bond', 'Finance', 'US'], ['HYG', 'iShares High Yield Corporate', 'Finance', 'US'],
  ['BNDX', 'Vanguard Total Intl Bond', 'Gov', 'Global'], ['EMB', 'iShares JPM EM Bond', 'Gov', 'Global'],
  ['IBGL', 'iShares Euro Govt Bond', 'Gov', 'EU'], ['BUND10', 'German Bund 10Y', 'Gov', 'EU'],
  ['OAT10', 'France OAT 10Y', 'Gov', 'EU'], ['JGB10', 'Japan Govt Bond 10Y', 'Gov', 'Asia'],
  ['MEUKAM', 'Kazakhstan MEUKAM 5Y', 'Gov', 'Asia'], ['KZ27', 'Kazakhstan Eurobond 2027', 'Gov', 'Asia'],
  ['UST2', 'US Treasury Note 2Y', 'Gov', 'US'], ['UST10', 'US Treasury Note 10Y', 'Gov', 'US'],
  ['MUB', 'iShares National Muni Bond', 'Gov', 'US'], ['VCIT', 'Vanguard Interm. Corporate', 'Finance', 'US'],
]
const reits = [
  ['O', 'Realty Income', 'Real Estate', 'US'], ['PLD', 'Prologis Inc.', 'Real Estate', 'US'],
  ['AMT', 'American Tower', 'Real Estate', 'US'], ['SPG', 'Simon Property Group', 'Real Estate', 'US'],
  ['EQIX', 'Equinix Inc.', 'Real Estate', 'US'], ['PSA', 'Public Storage', 'Real Estate', 'US'],
  ['VNQ', 'Vanguard Real Estate ETF', 'Real Estate', 'US'], ['WELL', 'Welltower Inc.', 'Real Estate', 'US'],
  ['VICI', 'VICI Properties', 'Real Estate', 'US'], ['DLR', 'Digital Realty', 'Real Estate', 'US'],
  ['VNA', 'Vonovia SE', 'Real Estate', 'EU'], ['LAND', 'Land Securities', 'Real Estate', 'EU'],
  ['URW', 'Unibail-Rodamco', 'Real Estate', 'EU'], ['8951', 'Nippon Building Fund', 'Real Estate', 'Asia'],
  ['C38U', 'CapitaLand Integrated', 'Real Estate', 'Asia'], ['REET', 'iShares Global REIT', 'Real Estate', 'Global'],
]

const profile = {
  Stock: { price: [15, 900], yield: [0, 4.5], pe: [9, 70], cap: [5, 3200], risk: ['Medium', 'High', 'High', 'Medium'] },
  ETF: { price: [20, 520], yield: [0.2, 3.8], pe: [12, 32], cap: [1, 500], risk: ['Low', 'Medium', 'Medium', 'High'] },
  Bond: { price: [45, 110], yield: [2.5, 7.5], pe: [null, null], cap: [5, 120], risk: ['Low', 'Low', 'Low', 'Medium'] },
  REIT: { price: [10, 850], yield: [2.8, 7.2], pe: [14, 60], cap: [3, 130], risk: ['Medium', 'Medium', 'Low', 'High'] },
}
const descriptions = {
  Stock: (n, s) => `${n} — акция компании из сектора ${s}. Даёт долю в бизнесе: доход формируется ростом цены и дивидендами.`,
  ETF: (n, s) => `${n} — биржевой фонд (${s}). Одна покупка распределяет деньги по десяткам или сотням бумаг.`,
  Bond: (n, s) => `${n} — облигация / облигационный фонд (${s}). Фиксированный купон, низкая волатильность, защищает капитал.`,
  REIT: (n) => `${n} — фонд недвижимости. По закону распределяет большую часть арендного дохода инвесторам.`,
}

const all = []
const push = (list, assetType) =>
  list.forEach(([ticker, name, sector, region]) => {
    const p = profile[assetType]
    let riskLevel = p.risk[Math.floor(rand() * p.risk.length)]
    if (ticker === 'TSLA' || ticker === 'ARKK' || ticker === 'NVDA') riskLevel = 'High'
    if (['SHY', 'UST2', 'BND', 'AGG'].includes(ticker)) riskLevel = 'Low'
    all.push({
      id: String(all.length + 1),
      ticker,
      name,
      assetType,
      sector,
      region,
      price: between(...p.price),
      dividendYield: between(...p.yield),
      riskLevel,
      peRatio: p.pe[0] === null ? null : between(...p.pe, 1),
      marketCap: between(...p.cap, 1), // billions USD (fund AUM for ETF/Bond)
      expenseRatio: assetType === 'Stock' ? 0 : between(0.03, 0.75),
      change1y: between(-25, 45, 1),
      description: descriptions[assetType](name, sector),
    })
  })
push(stocks, 'Stock')
push(etfs, 'ETF')
push(bonds, 'Bond')
push(reits, 'REIT')

mkdirSync('public/data', { recursive: true })
writeFileSync('public/data/assets.json', JSON.stringify(all))
console.log(`assets.json: ${all.length} records`)
