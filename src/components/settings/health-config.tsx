'use client'

import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Loader2, Save, RotateCcw } from 'lucide-react'

interface HealthWeights {
  attendance: number
  communication: number
  classProgress: number
  fellowship: number
  milestones: number
  followUp: number
}

const DEFAULT_WEIGHTS: HealthWeights = {
  attendance: 25,
  communication: 20,
  classProgress: 20,
  fellowship: 15,
  milestones: 10,
  followUp: 10
}

const FACTOR_INFO: Record<keyof HealthWeights, { label: string; description: string }> = {
  attendance: { label: 'Service Attendance', description: 'Based on last 4 Sunday services' },
  communication: { label: 'Communication Response', description: 'Response rate to calls, SMS, WhatsApp' },
  classProgress: { label: 'Class Progress', description: 'Foundation class enrollment and attendance' },
  fellowship: { label: 'Fellowship Engagement', description: 'House fellowship participation' },
  milestones: { label: 'Milestone Completion', description: 'Salvation, baptism, membership stages' },
  followUp: { label: 'Follow-Up Recency', description: 'Time since last meaningful contact' }
}

export function HealthConfig() {
  const [weights, setWeights] = useState<HealthWeights>(DEFAULT_WEIGHTS)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchConfig()
  }, [])

  const fetchConfig = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/analytics')
      const data = await res.json()
      // For now use defaults, in production this would come from client config
      setWeights(DEFAULT_WEIGHTS)
    } catch (error) {
      console.error('Failed to load config')
    } finally {
      setLoading(false)
    }
  }

  const handleWeightChange = (key: keyof HealthWeights, value: number) => {
    setWeights(prev => ({ ...prev, [key]: value }))
  }

  const total = Object.values(weights).reduce((sum, w) => sum + w, 0)
  const isValid = total === 100

  const handleSave = async () => {
    if (!isValid) {
      toast.error('Weights must sum to 100%')
      return
    }

    setSaving(true)
    try {
      // In production, save to client config
      await new Promise(resolve => setTimeout(resolve, 500))
      toast.success('Health score configuration saved')
    } catch (error) {
      toast.error('Failed to save configuration')
    } finally {
      setSaving(false)
    }
  }

  const handleReset = () => {
    setWeights(DEFAULT_WEIGHTS)
    toast.info('Reset to default weights')
  }

  if (loading) {
    return <div className="flex justify-center p-8"><Loader2 className="h-6 w-6 animate-spin" /></div>
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Health Score Configuration</CardTitle>
        <CardDescription>
          Configure the weight of each factor in the health score calculation
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Total indicator */}
        <div className="flex items-center justify-between p-4 rounded-lg border">
          <span className="font-medium">Total Weight</span>
          <div className="flex items-center gap-2">
            <span className={`text-2xl font-bold ${isValid ? 'text-green-600' : 'text-red-600'}`}>
              {total}%
            </span>
            {!isValid && (
              <span className="text-sm text-muted-foreground">(must equal 100%)</span>
            )}
          </div>
        </div>

        {/* Weight sliders */}
        <div className="space-y-6">
          {(Object.keys(weights) as (keyof HealthWeights)[]).map(key => (
            <div key={key} className="space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-base">{FACTOR_INFO[key].label}</Label>
                  <p className="text-sm text-muted-foreground">{FACTOR_INFO[key].description}</p>
                </div>
                <span className="text-lg font-bold w-16 text-right">{weights[key]}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={weights[key]}
                onChange={(e) => handleWeightChange(key, parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          ))}
        </div>

        {/* Sample preview */}
        <div className="p-4 rounded-lg border bg-muted/50">
          <h4 className="font-medium mb-2">Sample Score Calculation</h4>
          <p className="text-sm text-muted-foreground mb-3">
            If a convert has the following factor scores:
          </p>
          <div className="grid grid-cols-3 gap-2 text-sm">
            <div>Attendance: 80%</div>
            <div>Communication: 60%</div>
            <div>Class Progress: 40%</div>
            <div>Fellowship: 70%</div>
            <div>Milestones: 30%</div>
            <div>Follow-Up: 50%</div>
          </div>
          <div className="mt-3 p-2 bg-background rounded text-center">
            <span className="text-sm">Weighted Score: </span>
            <span className="text-xl font-bold">
              {Math.round(
                80 * weights.attendance / 100 +
                60 * weights.communication / 100 +
                40 * weights.classProgress / 100 +
                70 * weights.fellowship / 100 +
                30 * weights.milestones / 100 +
                50 * weights.followUp / 100
              )}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={handleReset}>
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset to Defaults
          </Button>
          <Button onClick={handleSave} disabled={!isValid || saving}>
            {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            <Save className="h-4 w-4 mr-2" />
            Save Configuration
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
