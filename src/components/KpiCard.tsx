import { Card, CardContent } from '@/components/ui/card';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { LineChart, Line, ResponsiveContainer } from 'recharts';

interface KpiCardProps {
  label: string;
  value: string | number;
  delta?: {
    value: number;
    isPositive: boolean;
  };
  icon?: React.ReactNode;
  trend?: number[]; // for sparkline
}

const KpiCard = ({ label, value, delta, icon, trend }: KpiCardProps) => {
  // Transform trend data for Recharts
  const trendData = trend?.map((value, index) => ({ index, value })) || [];

  return (
    <Card className="rounded-xl shadow-sm">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="text-sm font-medium text-slate-600">{label}</div>
          {icon && <div className="text-slate-400">{icon}</div>}
        </div>

        <div className="flex items-end justify-between">
          <div>
            <div className="text-3xl font-bold text-slate-900">{value}</div>
            {delta && (
              <div
                className={`flex items-center gap-1 mt-2 text-sm font-medium ${
                  delta.isPositive ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                {delta.isPositive ? (
                  <TrendingUp className="w-4 h-4" />
                ) : (
                  <TrendingDown className="w-4 h-4" />
                )}
                <span>
                  {delta.isPositive ? '+' : ''}
                  {delta.value}%
                </span>
              </div>
            )}
          </div>

          {trend && trend.length > 0 && (
            <div className="w-24 h-12">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData}>
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default KpiCard;

// Made with Bob
