'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import {
  Phone,
  PhoneOff,
  Volume2,
  VolumeX,
  Play,
  Pause,
  SkipForward,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Mic,
  MessageSquare,
  Heart,
  Brain,
  Loader2,
  Activity,
} from 'lucide-react'

interface ActiveCall {
  id: string
  convertId: string
  convertName: string
  convertPhone: string
  healthScore: number
  startTime: string
  duration: number
  status: 'ringing' | 'connected' | 'speaking' | 'listening' | 'ending'
  sentiment: 'positive' | 'neutral' | 'negative' | 'distressed'
  currentTopic: string
  transcript: TranscriptLine[]
  aiState: {
    isSpeaking: boolean
    emotion: string
    confidence: number
  }
}

interface TranscriptLine {
  id: string
  speaker: 'ai' | 'convert'
  text: string
  timestamp: number
  sentiment?: number
  flagged?: boolean
}

interface CompletedCall {
  id: string
  convertName: string
  duration: number
  outcome: 'answered' | 'voicemail' | 'no_answer' | 'busy'
  sentiment: number
  summary: string
  actionItems: string[]
  recordingUrl?: string
}

export function CallMonitoring() {
  const [activeCalls, setActiveCalls] = useState<ActiveCall[]>([])
  const [completedCalls, setCompletedCalls] = useState<CompletedCall[]>([])
  const [selectedCall, setSelectedCall] = useState<ActiveCall | null>(null)
  const [isMuted, setIsMuted] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Simulated data
    setTimeout(() => {
      setActiveCalls([
        {
          id: '1',
          convertId: 'c1',
          convertName: 'John Doe',
          convertPhone: '+234 801 234 5678',
          healthScore: 65,
          startTime: new Date(Date.now() - 180000).toISOString(),
          duration: 180,
          status: 'speaking',
          sentiment: 'positive',
          currentTopic: 'Church service invitation',
          transcript: [
            { id: '1', speaker: 'ai', text: 'Hello John, this is Grace from The Living Word Church. How are you doing today?', timestamp: 0, sentiment: 0.5 },
            { id: '2', speaker: 'convert', text: 'Oh, hello! I\'m doing well, thank you for calling.', timestamp: 5, sentiment: 0.7 },
            { id: '3', speaker: 'ai', text: 'That\'s wonderful to hear! We missed you at service last Sunday and wanted to check in on you.', timestamp: 12, sentiment: 0.6 },
            { id: '4', speaker: 'convert', text: 'Yes, I had to travel for work. But I\'ll be back this Sunday for sure!', timestamp: 20, sentiment: 0.8 },
            { id: '5', speaker: 'ai', text: 'That\'s great news! We have a special program planned and we\'d love to see you there.', timestamp: 28, sentiment: 0.7 },
          ],
          aiState: {
            isSpeaking: true,
            emotion: 'friendly',
            confidence: 0.92
          }
        },
        {
          id: '2',
          convertId: 'c2',
          convertName: 'Sarah Johnson',
          convertPhone: '+234 802 345 6789',
          healthScore: 42,
          startTime: new Date(Date.now() - 45000).toISOString(),
          duration: 45,
          status: 'listening',
          sentiment: 'neutral',
          currentTopic: 'Follow-up check-in',
          transcript: [
            { id: '1', speaker: 'ai', text: 'Hello Sarah, this is Grace calling from The Living Word Church. We wanted to follow up with you.', timestamp: 0 },
            { id: '2', speaker: 'convert', text: 'Oh, hi. Yes, I\'ve been meaning to come back but work has been very busy...', timestamp: 15, sentiment: 0.3, flagged: true },
          ],
          aiState: {
            isSpeaking: false,
            emotion: 'concerned',
            confidence: 0.85
          }
        }
      ])

      setCompletedCalls([
        {
          id: 'c1',
          convertName: 'Emmanuel Okafor',
          duration: 245,
          outcome: 'answered',
          sentiment: 0.85,
          summary: 'Positive conversation. Emmanuel confirmed attendance for Sunday baptism. Expresses excitement about joining the church family.',
          actionItems: ['Prepare baptism certificate', 'Assign mentor for post-baptism follow-up'],
          recordingUrl: '/recordings/call_c1.mp3'
        },
        {
          id: 'c2',
          convertName: 'Grace Adebayo',
          duration: 180,
          outcome: 'answered',
          sentiment: 0.72,
          summary: 'Discussed foundation class enrollment. Grace will join the next batch starting next week.',
          actionItems: ['Enroll in Foundation Class Batch 5', 'Send class schedule via WhatsApp'],
          recordingUrl: '/recordings/call_c2.mp3'
        },
        {
          id: 'c3',
          convertName: 'Peter Okonkwo',
          duration: 30,
          outcome: 'voicemail',
          sentiment: 0,
          summary: 'Left voicemail message. Will retry tomorrow.',
          actionItems: ['Schedule retry call for tomorrow 10am']
        }
      ])

      setLoading(false)
    }, 1000)

    // Simulate real-time updates
    const interval = setInterval(() => {
      setActiveCalls(prev => prev.map(call => ({
        ...call,
        duration: call.duration + 1
      })))
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'text-green-500'
      case 'negative': return 'text-red-500'
      case 'distressed': return 'text-red-600 animate-pulse'
      default: return 'text-yellow-500'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected': case 'speaking': return 'bg-green-500'
      case 'listening': return 'bg-blue-500'
      case 'ringing': return 'bg-yellow-500 animate-pulse'
      case 'ending': return 'bg-gray-500'
      default: return 'bg-gray-400'
    }
  }

  const getOutcomeBadge = (outcome: string) => {
    const variants: Record<string, { label: string; className: string }> = {
      answered: { label: 'Answered', className: 'bg-green-500' },
      voicemail: { label: 'Voicemail', className: 'bg-yellow-500' },
      no_answer: { label: 'No Answer', className: 'bg-red-500' },
      busy: { label: 'Busy', className: 'bg-orange-500' },
    }
    const config = variants[outcome] || variants.no_answer
    return <Badge className={config.className}>{config.label}</Badge>
  }

  const handleEndCall = (callId: string) => {
    setActiveCalls(prev => prev.filter(c => c.id !== callId))
    if (selectedCall?.id === callId) {
      setSelectedCall(null)
    }
  }

  const handleIntervention = (callId: string) => {
    // Flag for human intervention
    console.log('Intervention requested for call:', callId)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Active Calls Panel */}
      <div className="lg:col-span-2 space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Phone className="h-5 w-5" />
                  Active Calls
                </CardTitle>
                <CardDescription>Real-time call monitoring dashboard</CardDescription>
              </div>
              <Badge variant="outline" className="flex items-center gap-1">
                <span className={`w-2 h-2 rounded-full ${activeCalls.length > 0 ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
                {activeCalls.length} Active
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            {activeCalls.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <PhoneOff className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No active calls at the moment</p>
                <p className="text-sm">Scheduled calls will appear here when initiated</p>
              </div>
            ) : (
              <div className="space-y-4">
                {activeCalls.map((call) => (
                  <Card 
                    key={call.id} 
                    className={`cursor-pointer transition-all ${selectedCall?.id === call.id ? 'ring-2 ring-primary' : ''}`}
                    onClick={() => setSelectedCall(call)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-3 h-3 rounded-full ${getStatusColor(call.status)} animate-pulse`} />
                          <div>
                            <p className="font-medium">{call.convertName}</p>
                            <p className="text-xs text-muted-foreground">{call.convertPhone}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge variant="outline">{formatDuration(call.duration)}</Badge>
                          <span className={`text-sm font-medium ${getSentimentColor(call.sentiment)}`}>
                            {call.sentiment}
                          </span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 mb-3">
                        <Progress value={call.aiState.confidence * 100} className="flex-1 h-2" />
                        <span className="text-xs text-muted-foreground">
                          {Math.round(call.aiState.confidence * 100)}% confidence
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">
                          Topic: {call.currentTopic}
                        </span>
                        <div className="flex items-center gap-2">
                          {call.sentiment === 'distressed' && (
                            <Button 
                              size="sm" 
                              variant="destructive"
                              onClick={(e) => {
                                e.stopPropagation()
                                handleIntervention(call.id)
                              }}
                            >
                              <AlertTriangle className="h-4 w-4 mr-1" />
                              Intervene
                            </Button>
                          )}
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleEndCall(call.id)
                            }}
                          >
                            <PhoneOff className="h-4 w-4 mr-1" />
                            End
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Selected Call Details */}
        {selectedCall && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Call Transcript
              </CardTitle>
              <CardDescription>Live transcript with AI sentiment analysis</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-64 w-full">
                <div className="space-y-3">
                  {selectedCall.transcript.map((line) => (
                    <div 
                      key={line.id}
                      className={`flex ${line.speaker === 'ai' ? 'justify-start' : 'justify-end'}`}
                    >
                      <div 
                        className={`max-w-[80%] rounded-lg p-3 ${
                          line.speaker === 'ai' 
                            ? 'bg-primary/10' 
                            : 'bg-muted'
                        } ${line.flagged ? 'ring-2 ring-red-500' : ''}`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-medium">
                            {line.speaker === 'ai' ? '🤖 AI Agent' : '👤 ' + selectedCall.convertName.split(' ')[0]}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {formatDuration(line.timestamp)}
                          </span>
                          {line.sentiment !== undefined && (
                            <Badge 
                              variant="outline" 
                              className={`text-xs ${line.sentiment > 0.5 ? 'text-green-500' : line.sentiment < 0.3 ? 'text-red-500' : 'text-yellow-500'}`}
                            >
                              {line.sentiment > 0.5 ? '😊' : line.sentiment < 0.3 ? '😟' : '😐'}
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm">{line.text}</p>
                        {line.flagged && (
                          <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                            <AlertTriangle className="h-3 w-3" />
                            Flagged for review
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                  {selectedCall.aiState.isSpeaking && (
                    <div className="flex justify-start">
                      <div className="bg-primary/10 rounded-lg p-3">
                        <div className="flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                          <span className="w-2 h-2 rounded-full bg-primary animate-pulse delay-75" />
                          <span className="w-2 h-2 rounded-full bg-primary animate-pulse delay-150" />
                          <span className="text-xs text-muted-foreground ml-2">AI speaking...</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Sidebar */}
      <div className="space-y-6">
        {/* AI Status */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Brain className="h-4 w-4" />
              AI Engine Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm">Speech Recognition</span>
              <Badge className="bg-green-500">Active</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Voice Synthesis</span>
              <Badge className="bg-green-500">Ready</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Sentiment Analysis</span>
              <Badge className="bg-green-500">Active</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Conversation Engine</span>
              <Badge className="bg-green-500">Active</Badge>
            </div>
          </CardContent>
        </Card>

        {/* Recent Completed Calls */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              Recent Completed Calls
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-72">
              <div className="space-y-3">
                {completedCalls.map((call) => (
                  <div key={call.id} className="border rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-medium text-sm">{call.convertName}</p>
                      {getOutcomeBadge(call.outcome)}
                    </div>
                    <p className="text-xs text-muted-foreground mb-2">
                      Duration: {formatDuration(call.duration)}
                    </p>
                    <p className="text-xs line-clamp-2">{call.summary}</p>
                    {call.recordingUrl && (
                      <Button variant="ghost" size="sm" className="w-full mt-2">
                        <Play className="h-3 w-3 mr-1" />
                        Play Recording
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Today&apos;s Statistics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm">Total Calls</span>
              <span className="font-bold">24</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Answer Rate</span>
              <span className="font-bold text-green-500">75%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Avg Duration</span>
              <span className="font-bold">3:24</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Positive Sentiment</span>
              <span className="font-bold text-green-500">82%</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
