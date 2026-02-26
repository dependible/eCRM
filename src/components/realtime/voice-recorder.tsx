'use client'

import { useState, useRef } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Mic, Square, Play, Trash2 } from 'lucide-react'

interface VoiceRecorderProps {
  clientId: string
}

export function VoiceRecorder({ clientId }: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false)
  const [duration, setDuration] = useState(0)
  const [recordings, setRecordings] = useState<any[]>([])

  const toggleRecording = () => {
    if (isRecording) {
      setIsRecording(false)
      setRecordings([...recordings, { id: Date.now().toString(), duration, time: new Date().toLocaleTimeString() }])
      setDuration(0)
    } else {
      setIsRecording(true)
    }
  }

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Mic className="h-5 w-5" />
          Voice Notes
        </CardTitle>
        <CardDescription>Record and transcribe voice notes</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-center">
          <Button
            size="lg"
            variant={isRecording ? "destructive" : "default"}
            className="w-20 h-20 rounded-full"
            onClick={toggleRecording}
          >
            {isRecording ? (
              <Square className="h-8 w-8" />
            ) : (
              <Mic className="h-8 w-8" />
            )}
          </Button>
        </div>
        {isRecording && (
          <div className="text-center">
            <Badge variant="destructive" className="animate-pulse">
              Recording... {formatDuration(duration)}
            </Badge>
          </div>
        )}
        {recordings.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-medium">Recent Recordings</h4>
            {recordings.map((r) => (
              <div key={r.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <Button size="sm" variant="ghost"><Play className="h-4 w-4" /></Button>
                  <div>
                    <p className="text-sm font-medium">{formatDuration(r.duration)}</p>
                    <p className="text-xs text-muted-foreground">{r.time}</p>
                  </div>
                </div>
                <Button size="sm" variant="ghost"><Trash2 className="h-4 w-4 text-destructive" /></Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
