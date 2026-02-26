'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { AlertTriangle, TrendingDown, TrendingUp, Minus, Brain, Loader2 } from 'lucide-react'

interface AtRiskConvert {
  id: string
  firstName: string
  lastName: string
  healthScore: number
  stage: string
  churnRisk: number
}

interface ChurnPrediction {
  probability: number
  riskLevel: string
  contributingFactors: Array<{ factor: string; impact: number; description: string }>
}

export function AIInsightsPanel({ convertId }: { convertId?: string }) {
  const [prediction, setPrediction] = useState<ChurnPrediction | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (convertId) {
      fetchPrediction()
    }
  }, [convertId])

  const fetchPrediction = async () => {
    if (!convertId) return
    setLoading(true)
    try {
      const res = await fetch(`/api/ai/churn-predict?convertId=${convertId}`)
      const data = await res.json()
      setPrediction(data.prediction)
    } catch (error) {
      console.error('Failed to fetch prediction')
    } finally {
      setLoading(false)
    }
  }

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'critical': return 'text-red-600 bg-red-100'
      case 'high': return 'text-orange-600 bg-orange-100'
      case 'medium': return 'text-yellow-600 bg-yellow-100'
      default: return 'text-green-600 bg-green-100'
    }
  }

  if (!convertId) return null

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Brain className="h-5 w-5" />
          <CardTitle>AI Insights</CardTitle>
        </div>
        <CardDescription>Churn prediction and recommendations</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex justify-center p-4">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : prediction ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Churn Risk</span>
              <Badge className={getRiskColor(prediction.riskLevel)}>
                {prediction.riskLevel.toUpperCase()} ({Math.round(prediction.probability * 100)}%)
              </Badge>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Probability</span>
                <span>{Math.round(prediction.probability * 100)}%</span>
              </div>
              <Progress value={prediction.probability * 100} />
            </div>

            <div className="space-y-2">
              <span className="text-sm font-medium">Contributing Factors</span>
              {prediction.contributingFactors.slice(0, 4).map((factor, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{factor.factor}</span>
                  <div className="flex items-center gap-2">
                    <Progress value={factor.impact * 100} className="w-16 h-2" />
                    <span>{Math.round(factor.impact * 100)}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-center text-muted-foreground">No prediction available</p>
        )}
      </CardContent>
    </Card>
  )
}

export function AtRiskList() {
  const [converts, setConverts] = useState<AtRiskConvert[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAtRisk()
  }, [])

  const fetchAtRisk = async () => {
    try {
      const res = await fetch('/api/ai/churn-predict?clientId=client-1')
      const data = await res.json()
      setConverts(data.summary?.converts || [])
    } catch (error) {
      console.error('Failed to fetch at-risk converts')
    } finally {
      setLoading(false)
    }
  }

  const getRiskBadge = (risk: number) => {
    if (risk > 0.7) return <Badge className="bg-red-100 text-red-800">Critical</Badge>
    if (risk > 0.5) return <Badge className="bg-orange-100 text-orange-800">High</Badge>
    return <Badge className="bg-yellow-100 text-yellow-800">Medium</Badge>
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-orange-500" />
          <CardTitle>At-Risk Converts</CardTitle>
        </div>
        <CardDescription>Converts with high churn probability</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex justify-center p-4">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : converts.length > 0 ? (
          <div className="space-y-3">
            {converts.map(convert => (
              <div key={convert.id} className="flex items-center justify-between p-3 rounded-lg border">
                <div>
                  <p className="font-medium">{convert.firstName} {convert.lastName}</p>
                  <p className="text-sm text-muted-foreground">
                    Health: {convert.healthScore} | Stage: {convert.stage.replace('_', ' ')}
                  </p>
                </div>
                <div className="text-right">
                  {getRiskBadge(convert.churnRisk)}
                  <p className="text-xs text-muted-foreground mt-1">
                    {Math.round(convert.churnRisk * 100)}% risk
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-muted-foreground py-4">No at-risk converts found</p>
        )}
      </CardContent>
    </Card>
  )
}
