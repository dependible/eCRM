'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Bell, Loader2, Save } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface Preference {
  notificationType: string
  pushEnabled: boolean
  emailEnabled: boolean
  smsEnabled: boolean
  inAppEnabled: boolean
  quietHoursStart?: string
  quietHoursEnd?: string
}

interface NotificationPreferencesProps {
  userId: string
  clientId: string
}

const NOTIFICATION_TYPES = [
  { type: 'alert', label: 'Alerts', description: 'Health score drops, urgent notifications' },
  { type: 'task', label: 'Tasks', description: 'Task assignments, reminders, escalations' },
  { type: 'message', label: 'Messages', description: 'Communication updates, replies' },
  { type: 'reminder', label: 'Reminders', description: 'Follow-up reminders, scheduled check-ins' },
  { type: 'achievement', label: 'Achievements', description: 'Badges, points, level ups' },
]

export function NotificationPreferences({ userId, clientId }: NotificationPreferencesProps) {
  const [preferences, setPreferences] = useState<Record<string, Preference>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const { toast } = useToast()

  const fetchPreferences = useCallback(async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/users/${userId}/preferences?clientId=${clientId}`)
      if (response.ok) {
        const data = await response.json()
        const prefMap: Record<string, Preference> = {}
        data.preferences.forEach((p: Preference) => {
          prefMap[p.notificationType] = p
        })
        setPreferences(prefMap)
      }
    } catch (error) {
      console.error('Failed to fetch preferences:', error)
      toast({
        title: 'Error',
        description: 'Failed to load preferences',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }, [userId, clientId, toast])

  useEffect(() => {
    fetchPreferences()
  }, [fetchPreferences])

  const handleToggle = (type: string, channel: 'pushEnabled' | 'emailEnabled' | 'smsEnabled' | 'inAppEnabled') => {
    setPreferences(prev => ({
      ...prev,
      [type]: {
        ...prev[type],
        notificationType: type,
        [channel]: !prev[type]?.[channel]
      }
    }))
  }

  const handleSave = async () => {
    try {
      setSaving(true)
      const preferencesArray = Object.values(preferences)
      
      const response = await fetch(`/api/users/${userId}/preferences`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId,
          preferences: preferencesArray
        })
      })

      if (response.ok) {
        toast({
          title: 'Success',
          description: 'Preferences saved successfully'
        })
      }
    } catch (error) {
      console.error('Failed to save preferences:', error)
      toast({
        title: 'Error',
        description: 'Failed to save preferences',
        variant: 'destructive'
      })
    } finally {
      setSaving(false)
    }
  }

  const getPreference = (type: string, channel: string): boolean => {
    return preferences[type]?.[channel as keyof Preference] ?? true
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notification Preferences
          </CardTitle>
          <Button size="sm" onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
            Save Changes
          </Button>
        </div>
        <CardDescription>Configure how you receive notifications</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-5 gap-2 text-xs font-medium text-muted-foreground pb-2 border-b">
          <div></div>
          <div className="text-center">Push</div>
          <div className="text-center">Email</div>
          <div className="text-center">SMS</div>
          <div className="text-center">In-App</div>
        </div>
        
        {NOTIFICATION_TYPES.map(({ type, label, description }) => (
          <div key={type} className="space-y-2">
            <div>
              <h4 className="font-medium">{label}</h4>
              <p className="text-xs text-muted-foreground">{description}</p>
            </div>
            <div className="grid grid-cols-5 gap-2 items-center">
              <div></div>
              <div className="flex justify-center">
                <Switch
                  checked={getPreference(type, 'pushEnabled')}
                  onCheckedChange={() => handleToggle(type, 'pushEnabled')}
                />
              </div>
              <div className="flex justify-center">
                <Switch
                  checked={getPreference(type, 'emailEnabled')}
                  onCheckedChange={() => handleToggle(type, 'emailEnabled')}
                />
              </div>
              <div className="flex justify-center">
                <Switch
                  checked={getPreference(type, 'smsEnabled')}
                  onCheckedChange={() => handleToggle(type, 'smsEnabled')}
                />
              </div>
              <div className="flex justify-center">
                <Switch
                  checked={getPreference(type, 'inAppEnabled')}
                  onCheckedChange={() => handleToggle(type, 'inAppEnabled')}
                />
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
