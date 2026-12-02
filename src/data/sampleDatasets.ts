import { ChartType } from '../types/chart';
import { Dataset } from '../types/dataset';

export interface SampleDatasetDefinition {
  id: string;
  name: string;
  category: string;
  description: string;
  recommendedChart: ChartType;
  defaultTitle: string;
  xAxisTitle: string;
  yAxisTitle: string;
  paletteId: string;
  dataset: Dataset;
}

export const INITIAL_STARTER_DATASET: Dataset = {
  columns: [
    { id: 'col_cat', name: 'Category', type: 'category' },
    { id: 'col_val', name: 'Value', type: 'number' },
  ],
  rows: [
    { id: 'row_1', values: { col_cat: 'January', col_val: '120' } },
    { id: 'row_2', values: { col_cat: 'February', col_val: '180' } },
    { id: 'row_3', values: { col_cat: 'March', col_val: '150' } },
    { id: 'row_4', values: { col_cat: 'April', col_val: '220' } },
  ],
};

export const SAMPLE_DATASETS: SampleDatasetDefinition[] = [
  {
    id: 'monthly-sales',
    name: 'Monthly Sales Performance',
    category: 'Commercial Analytics',
    description: 'Six-month comparison of Online Store and Retail Outlet sales revenue in USD thousands.',
    recommendedChart: 'bar',
    defaultTitle: 'Monthly Sales Performance (USD Thousands)',
    xAxisTitle: 'Month',
    yAxisTitle: 'Sales ($k)',
    paletteId: 'ocean-blue',
    dataset: {
      columns: [
        { id: 'ms_month', name: 'Month', type: 'category' },
        { id: 'ms_online', name: 'Online Store', type: 'number' },
        { id: 'ms_retail', name: 'Retail Outlets', type: 'number' },
      ],
      rows: [
        { id: 'ms_1', values: { ms_month: 'January', ms_online: '124', ms_retail: '98' } },
        { id: 'ms_2', values: { ms_month: 'February', ms_online: '148', ms_retail: '105' } },
        { id: 'ms_3', values: { ms_month: 'March', ms_online: '172', ms_retail: '119' } },
        { id: 'ms_4', values: { ms_month: 'April', ms_online: '165', ms_retail: '128' } },
        { id: 'ms_5', values: { ms_month: 'May', ms_online: '210', ms_retail: '142' } },
        { id: 'ms_6', values: { ms_month: 'June', ms_online: '238', ms_retail: '156' } },
      ],
    },
  },
  {
    id: 'student-results',
    name: 'Student Academic Results',
    category: 'Education',
    description: 'Average term scores across five core subjects comparing Spring and Autumn cohorts.',
    recommendedChart: 'bar',
    defaultTitle: 'Average Cohort Scores by Subject',
    xAxisTitle: 'Subject',
    yAxisTitle: 'Score (%)',
    paletteId: 'royal-purple',
    dataset: {
      columns: [
        { id: 'sr_sub', name: 'Subject', type: 'category' },
        { id: 'sr_spring', name: 'Spring Cohort', type: 'number' },
        { id: 'sr_autumn', name: 'Autumn Cohort', type: 'number' },
      ],
      rows: [
        { id: 'sr_1', values: { sr_sub: 'Mathematics', sr_spring: '84', sr_autumn: '88' } },
        { id: 'sr_2', values: { sr_sub: 'Physics', sr_spring: '79', sr_autumn: '82' } },
        { id: 'sr_3', values: { sr_sub: 'Computer Science', sr_spring: '91', sr_autumn: '94' } },
        { id: 'sr_4', values: { sr_sub: 'Literature', sr_spring: '86', sr_autumn: '85' } },
        { id: 'sr_5', values: { sr_sub: 'Economics', sr_spring: '81', sr_autumn: '87' } },
      ],
    },
  },
  {
    id: 'annual-revenue',
    name: 'Annual Company Revenue',
    category: 'Financial Reporting',
    description: 'Six-year trajectory of Gross Revenue and Net Operating Profit in millions.',
    recommendedChart: 'line',
    defaultTitle: 'Annual Revenue & Operating Profit ($M)',
    xAxisTitle: 'Fiscal Year',
    yAxisTitle: 'Amount ($M)',
    paletteId: 'forest-green',
    dataset: {
      columns: [
        { id: 'ar_year', name: 'Year', type: 'category' },
        { id: 'ar_rev', name: 'Gross Revenue', type: 'number' },
        { id: 'ar_profit', name: 'Net Profit', type: 'number' },
      ],
      rows: [
        { id: 'ar_1', values: { ar_year: '2021', ar_rev: '14.2', ar_profit: '2.8' } },
        { id: 'ar_2', values: { ar_year: '2022', ar_rev: '18.6', ar_profit: '4.1' } },
        { id: 'ar_3', values: { ar_year: '2023', ar_rev: '24.5', ar_profit: '5.9' } },
        { id: 'ar_4', values: { ar_year: '2024', ar_rev: '31.8', ar_profit: '8.4' } },
        { id: 'ar_5', values: { ar_year: '2025', ar_rev: '40.4', ar_profit: '11.2' } },
        { id: 'ar_6', values: { ar_year: '2026', ar_rev: '49.7', ar_profit: '14.9' } },
      ],
    },
  },
  {
    id: 'product-distribution',
    name: 'Product Category Distribution',
    category: 'Inventory & Retail',
    description: 'Share of total quarterly unit sales segmented across six product lines.',
    recommendedChart: 'pie',
    defaultTitle: 'Quarterly Sales Share by Product Category',
    xAxisTitle: 'Product Category',
    yAxisTitle: 'Units Sold',
    paletteId: 'vibrant-spectrum',
    dataset: {
      columns: [
        { id: 'pd_cat', name: 'Category', type: 'category' },
        { id: 'pd_units', name: 'Units Sold', type: 'number' },
      ],
      rows: [
        { id: 'pd_1', values: { pd_cat: 'Cloud Software', pd_units: '420' } },
        { id: 'pd_2', values: { pd_cat: 'Analytics Add-ons', pd_units: '285' } },
        { id: 'pd_3', values: { pd_cat: 'Enterprise Support', pd_units: '190' } },
        { id: 'pd_4', values: { pd_cat: 'Training Workshops', pd_units: '135' } },
        { id: 'pd_5', values: { pd_cat: 'API Integrations', pd_units: '110' } },
      ],
    },
  },
  {
    id: 'website-visitors',
    name: 'Monthly Website Visitors',
    category: 'Digital Marketing',
    description: 'Monthly unique visitors segmented across Organic Search, Direct, and Referral traffic.',
    recommendedChart: 'line',
    defaultTitle: 'Monthly Website Visitors by Channel',
    xAxisTitle: 'Month',
    yAxisTitle: 'Unique Visitors',
    paletteId: 'sunset',
    dataset: {
      columns: [
        { id: 'wv_month', name: 'Month', type: 'category' },
        { id: 'wv_organic', name: 'Organic Search', type: 'number' },
        { id: 'wv_direct', name: 'Direct', type: 'number' },
        { id: 'wv_referral', name: 'Referral', type: 'number' },
      ],
      rows: [
        { id: 'wv_1', values: { wv_month: 'Jan', wv_organic: '18400', wv_direct: '9200', wv_referral: '4100' } },
        { id: 'wv_2', values: { wv_month: 'Feb', wv_organic: '21200', wv_direct: '9800', wv_referral: '4650' } },
        { id: 'wv_3', values: { wv_month: 'Mar', wv_organic: '24800', wv_direct: '10400', wv_referral: '5300' } },
        { id: 'wv_4', values: { wv_month: 'Apr', wv_organic: '27100', wv_direct: '11250', wv_referral: '5900' } },
        { id: 'wv_5', values: { wv_month: 'May', wv_organic: '31500', wv_direct: '12600', wv_referral: '6800' } },
        { id: 'wv_6', values: { wv_month: 'Jun', wv_organic: '35900', wv_direct: '13900', wv_referral: '7450' } },
      ],
    },
  },
];

export const SAMPLE_CSV_CONTENT = `Month,Online Store,Retail Outlets,Enterprise Direct
January,12400,9800,15200
February,14800,10500,16400
March,17200,11900,18100
April,16500,12800,19500
May,21000,14200,22300
June,23800,15600,24900`;

export function cloneDataset(dataset: Dataset): Dataset {
  return {
    columns: dataset.columns.map((c) => ({ ...c })),
    rows: dataset.rows.map((r) => ({
      id: r.id,
      values: { ...r.values },
    })),
  };
}
