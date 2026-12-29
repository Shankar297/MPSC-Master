import { useMemo } from 'react'
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip
} from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import type { Subject } from '@/types'

interface SubjectProgressChartProps {
  subjectProgress: Record<string, number>
  subjects: Subject[]
}

export function SubjectProgressChart({ subjectProgress, subjects }: SubjectProgressChartProps) {
  const data = useMemo(() => {
    // Top 5-6 subjects with highest progress, or just random 6 if none
    const sortedSubjects = [...subjects].sort((a, b) => {
      const progA = subjectProgress[a.id] || 0
      const progB = subjectProgress[b.id] || 0
      return progB - progA
    })
    
    // Take top 6 for a good radar chart shape
    const topSubjects = sortedSubjects.slice(0, 6)
    
    return topSubjects.map(subj => ({
      subject: subj.name.split(' ')[0], // Shorten name for chart
      fullTitle: subj.name,
      progress: subjectProgress[subj.id] || 0,
      fullMark: 100
    }))
  }, [subjectProgress, subjects])

  if (subjects.length === 0) return null

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Subject Mastery</CardTitle>
        <CardDescription>Your progress across top subjects</CardDescription>
      </CardHeader>
      <CardContent className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
            <PolarGrid stroke="hsl(var(--muted-foreground)/0.3)" />
            <PolarAngleAxis 
              dataKey="subject" 
              tick={{ fill: 'hsl(var(--foreground))', fontSize: 12 }} 
            />
            <PolarRadiusAxis 
              angle={30} 
              domain={[0, 100]} 
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
              tickCount={6}
            />
            <Radar
              name="Completion %"
              dataKey="progress"
              stroke="hsl(var(--primary))"
              fill="hsl(var(--primary))"
              fillOpacity={0.4}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'hsl(var(--background))', 
                borderColor: 'hsl(var(--border))',
                borderRadius: '8px'
              }}
              labelStyle={{ color: 'hsl(var(--foreground))', fontWeight: 'bold' }}
              formatter={(value: any) => [`${value}%`, 'Completion']}
              labelFormatter={(label, payload) => {
                if (payload && payload.length > 0 && payload[0].payload) {
                   return payload[0].payload.fullTitle
                }
                return label
              }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
