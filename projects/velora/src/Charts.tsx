import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { money } from './data';

export default function Charts({ data, currency, height }: { data: { label: string; revenue: number }[]; currency: string; height: number }) {
  return <div className="chart-wrap" style={{ height }}>
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 8, right: 10, left: -20, bottom: 0 }}>
        <defs><linearGradient id="wash" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#7482d7" stopOpacity={.22}/><stop offset="95%" stopColor="#7482d7" stopOpacity={0}/></linearGradient></defs>
        <CartesianGrid strokeDasharray="3 5" vertical={false} stroke="#e9ebf2"/>
        <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: '#8b91a4', fontSize: 11 }} dy={10}/>
        <YAxis tickLine={false} axisLine={false} tick={{ fill: '#8b91a4', fontSize: 11 }} tickFormatter={n => money(Number(n), currency)}/>
        <Tooltip formatter={(v: any) => money(Number(v), currency)} contentStyle={{ border: '1px solid #e6e8ef', borderRadius: 12, boxShadow: '0 8px 24px #202a5515' }}/>
        <Area type="monotone" dataKey="revenue" stroke="#7682d4" strokeWidth={2.6} fill="url(#wash)" activeDot={{ r: 5, strokeWidth: 0 }}/>
      </AreaChart>
    </ResponsiveContainer>
  </div>;
}
