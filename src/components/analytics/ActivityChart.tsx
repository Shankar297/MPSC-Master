import { useMemo } from 'react'
import { format, subDays } from 'date-fns'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface ActivityChartProps {
  activityHistory: Record<string, number>
}

export function ActivityChart({ activityHistory }: ActivityChartProps) {
  // Generate the last 14 days of data
  const data = useMemo(() => {
    const days = []
    for (let i = 13; i >= 0; i--) {
      const date = subDays(new Date(), i)
      const dateString = format(date, 'yyyy-MM-dd')
      days.push({
        name: format(date, 'MMM dd'),
        actions: activityHistory[dateString] || 0
      })
    }
    return days
  }, [activityHistory])

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Study Activity</CardTitle>
        <CardDescription>Actions taken over the last 14 days</CardDescription>
      </CardHeader>
      <CardContent className="h-[300px] w-full pb-4">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--muted-foreground)/0.2)" />
            <XAxis 
              dataKey="name" 
              tickLine={false} 
              axisLine={false} 
              fontSize={12} 
              stroke="hsl(var(--muted-foreground))"
            />
            <YAxis 
              tickLine={false} 
              axisLine={false} 
              fontSize={12} 
              stroke="hsl(var(--muted-foreground))"
              allowDecimals={false}
            />
            <Tooltip 
              cursor={{ fill: 'hsl(var(--muted)/0.5)' }}
              contentStyle={{ 
                backgroundColor: 'hsl(var(--background))', 
                borderColor: 'hsl(var(--border))',
                borderRadius: '8px'
              }}
              labelStyle={{ color: 'hsl(var(--foreground))' }}
            />
            <Bar 
              dataKey="actions" 
              fill="hsl(var(--primary))" 
              radius={[4, 4, 0, 0]} 
              maxBarSize={40}
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
