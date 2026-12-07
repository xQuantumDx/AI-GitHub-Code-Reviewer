'use client'

import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import { format } from 'date-fns'

interface UsageChartProps {
  stats: {
    usageStats: Array<{
      date: string
      tokensUsed: number
      analysesCount: number
      reviewsCount: number
      docsCount: number
    }>
  } | null
}

export function UsageChart({ stats }: UsageChartProps) {
  const usageData = stats?.usageStats
    .slice()
    .reverse()
    .slice(0, 30)
    .map(item => ({
      date: format(new Date(item.date), 'MMM d'),
      tokens: Math.round(item.tokensUsed / 1000),
      analyses: item.analysesCount,
      reviews: item.reviewsCount,
      docs: item.docsCount,
    })) || []

  const maxTokens = Math.max(...usageData.map(d => d.tokens), 1)

  return (
    <Card className="lg:col-span-2">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-lg">Usage Overview (30 days)</CardTitle>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-primary" />
            Tokens (K)
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-500" />
            Analyses
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-blue-500" />
            Reviews
          </span>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={usageData} margin={{ top: 5, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" />
              <XAxis
                dataKey="date"
                className="text-xs"
                tickLine={false}
                axisLine={false}
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
                interval="preserveStartEnd"
              />
              <YAxis
                className="text-xs"
                tickLine={false}
                axisLine={false}
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
                tickFormatter={val => val >= 1000 ? `${(val/1000).toFixed(1)}K` : val}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                }}
                labelStyle={{ color: 'hsl(var(--foreground))', fontWeight: 600 }}
                formatter={(value: number, name: string) => {
                  if (name === 'tokens') return [`${value}K tokens`, 'Tokens']
                  if (name === 'analyses') return [`${value} analyses`, 'Analyses']
                  if (name === 'reviews') return [`${value} reviews`, 'Reviews']
                  if (name === 'docs') return [`${value} docs`, 'Documents']
                  return [value, name]
                }}
              />
              <Legend
                wrapperStyle={{ paddingTop: 20 }}
                formatter={(value: string) => {
                  if (value === 'tokens') return 'Tokens (K)'
                  if (value === 'analyses') return 'Analyses'
                  if (value === 'reviews') return 'Reviews'
                  if (value === 'docs') return 'Documents'
                  return value
                }}
              />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="tokens"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 6 }}
                animationDuration={800}
              />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="analyses"
                stroke="hsl(var(--green))"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 6 }}
                strokeDasharray="5 5"
                animationDuration={800}
                animationBegin={200}
              />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="reviews"
                stroke="hsl(var(--blue))"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 6 }}
                strokeDasharray="2 2"
                animationDuration={800}
                animationBegin={400}
              />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="docs"
                stroke="hsl(var(--orange))"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 6 }}
                animationDuration={800}
                animationBegin={600}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        
        {usageData.length === 0 && (
          <div className="h-64 flex items-center justify-center">
            <p className="text-muted-foreground">No usage data available yet</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}