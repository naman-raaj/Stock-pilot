import {
  Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { formatNumber, prettyCategory } from '../../utils/formatters';

// Colors come from CSS variables, so chart colors switch along with the theme
const chartColors = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)', 'var(--chart-6)', 'var(--chart-muted)'];

function ChartTooltip({ active, payload, label, unit }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <p>{label || payload[0].name}</p>
      <strong>
        {formatNumber(payload[0].value)} {unit}
      </strong>
    </div>
  );
}

// Keep the top 6 categories separate and group the rest into "Others" so the donut stays readable
function groupCategories(categories) {
  const topCategories = categories.slice(0, 6).map((item) => ({ name: prettyCategory(item.name), value: item.count }));
  const otherTotal = categories.slice(6).reduce((sum, item) => sum + item.count, 0);
  return otherTotal ? [...topCategories, { name: 'Others', value: otherTotal }] : topCategories;
}

export function CategoryDonut({ categories }) {
  const chartData = groupCategories(categories);
  const total = chartData.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="donut-layout">
      <div className="donut-chart">
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie data={chartData} dataKey="value" nameKey="name" innerRadius={62} outerRadius={92} paddingAngle={3} stroke="none">
              {chartData.map((item, index) => (
                <Cell key={item.name} fill={chartColors[index % chartColors.length]} />
              ))}
            </Pie>
            <Tooltip content={<ChartTooltip unit="products" />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="donut-center">
          <strong>{formatNumber(total)}</strong>
          <span>products</span>
        </div>
      </div>

      <ul className="chart-legend">
        {chartData.map((item, index) => (
          <li key={item.name}>
            <span className="legend-dot" style={{ background: chartColors[index % chartColors.length] }} />
            <span className="legend-name">{item.name}</span>
            <strong>{item.value}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PriceRangeBars({ priceRanges }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={priceRanges} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4" />
        <XAxis dataKey="range" tickLine={false} axisLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
        <YAxis tickLine={false} axisLine={false} allowDecimals={false} tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
        <Tooltip cursor={{ fill: 'var(--surface-hover)' }} content={<ChartTooltip unit="products" />} />
        <Bar dataKey="count" radius={[8, 8, 0, 0]} fill="var(--chart-1)" maxBarSize={44} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function StockByCategoryBars({ categories }) {
  const topByStock = [...categories]
    .sort((a, b) => b.stock - a.stock)
    .slice(0, 7)
    .map((item) => ({ name: prettyCategory(item.name), stock: item.stock }));

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={topByStock} layout="vertical" margin={{ top: 4, right: 12, left: 0, bottom: 0 }}>
        <CartesianGrid horizontal={false} stroke="var(--border)" strokeDasharray="4 4" />
        <XAxis type="number" tickLine={false} axisLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
        <YAxis type="category" dataKey="name" width={104} tickLine={false} axisLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
        <Tooltip cursor={{ fill: 'var(--surface-hover)' }} content={<ChartTooltip unit="units" />} />
        <Bar dataKey="stock" radius={[0, 8, 8, 0]} fill="var(--chart-2)" maxBarSize={22} />
      </BarChart>
    </ResponsiveContainer>
  );
}
