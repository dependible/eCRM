'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import {
  Brain,
  Users,
  MessageSquare,
  Phone,
  Heart,
  Zap,
  TrendingUp,
  UserCheck,
  Target,
  RefreshCw,
  Info,
  ChevronRight,
} from 'lucide-react'

interface PersonalityProfile {
  type: string
  name: string
  description: string
  characteristics: string[]
  communicationPreference: string
  optimalChannel: string
  bestTime: string
  color: string
  count: number
  percentage: number
  avgRetention: number
}

interface ConvertProfile {
  id: string
  name: string
  personalityType: string
  confidence: number
  traits: {
    name: string
    value: number
  }[]
  recommendations: string[]
}

const personalityTypes: PersonalityProfile[] = [
  {
    type: 'relational',
    name: 'Relational',
    description: 'Values personal connections and community. Responds well to warm, personal communication.',
    characteristics: ['Empathetic', 'Community-oriented', 'Relationship-focused', 'Responsive to personal touch'],
    communicationPreference: 'Personal visits and phone calls',
    optimalChannel: 'Phone/Visit',
    bestTime: 'Evening',
    color: '#EC4899',
    count: 95,
    percentage: 37,
    avgRetention: 89,
  },
  {
    type: 'analytical',
    name: 'Analytical',
    description: 'Prefers structured, detailed information. Values logical explanations and clear pathways.',
    characteristics: ['Detail-oriented', 'Structured thinking', 'Information-seeking', 'Decision by analysis'],
    communicationPreference: 'Detailed messages with clear information',
    optimalChannel: 'Email/WhatsApp',
    bestTime: 'Morning',
    color: '#3B82F6',
    count: 62,
    percentage: 24,
    avgRetention: 82,
  },
  {
    type: 'action-oriented',
    name: 'Action-Oriented',
    description: 'Prefers quick, concise communication. Wants to know what to do and when.',
    characteristics: ['Goal-driven', 'Time-conscious', 'Prefers brevity', 'Action-focused'],
    communicationPreference: 'Short, actionable messages',
    optimalChannel: 'SMS',
    bestTime: 'Afternoon',
    color: '#22C55E',
    count: 58,
    percentage: 22,
    avgRetention: 78,
  },
  {
    type: 'reflective',
    name: 'Reflective',
    description: 'Appreciates thoughtful, deep communication. Values meaning and spiritual depth.',
    characteristics: ['Thoughtful', 'Spiritually inclined', 'Deep thinker', 'Values substance'],
    communicationPreference: 'Longer messages with spiritual depth',
    optimalChannel: 'WhatsApp/Email',
    bestTime: 'Weekend',
    color: '#8B5CF6',
    count: 47,
    percentage: 18,
    avgRetention: 85,
  },
]

export function PersonalityProfiling() {
  const [selectedType, setSelectedType] = useState<PersonalityProfile>(personalityTypes[0])
  const [sampleConverts, setSampleConverts] = useState<ConvertProfile[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Simulate loading sample convert profiles
    setTimeout(() => {
      setSampleConverts([
        {
          id: '1',
          name: 'John Doe',
          personalityType: 'relational',
          confidence: 0.92,
          traits: [
            { name: 'Social', value: 85 },
            { name: 'Empathetic', value: 78 },
            { name: 'Structured', value: 45 },
            { name: 'Action', value: 52 },
          ],
          recommendations: [
            'Schedule personal visits for follow-ups',
            'Connect with a mentor in the same zone',
            'Invite to small group fellowship',
          ],
        },
        {
          id: '2',
          name: 'Sarah Johnson',
          personalityType: 'analytical',
          confidence: 0.88,
          traits: [
            { name: 'Social', value: 42 },
            { name: 'Empathetic', value: 55 },
            { name: 'Structured', value: 88 },
            { name: 'Action', value: 65 },
          ],
          recommendations: [
            'Send detailed class materials via email',
            'Provide clear growth pathway documents',
            'Use WhatsApp for detailed information sharing',
          ],
        },
        {
          id: '3',
          name: 'Emmanuel Okafor',
          personalityType: 'action-oriented',
          confidence: 0.85,
          traits: [
            { name: 'Social', value: 58 },
            { name: 'Empathetic', value: 45 },
            { name: 'Structured', value: 52 },
            { name: 'Action', value: 92 },
          ],
          recommendations: [
            'Keep messages short and actionable',
            'Send SMS reminders for events',
            'Assign specific tasks and goals',
          ],
        },
        {
          id: '4',
          name: 'Grace Adeyemi',
          personalityType: 'reflective',
          confidence: 0.91,
          traits: [
            { name: 'Social', value: 65 },
            { name: 'Empathetic', value: 82 },
            { name: 'Structured', value: 48 },
            { name: 'Action', value: 38 },
          ],
          recommendations: [
            'Share devotionals and spiritual content',
            'Connect with prayer group',
            'Allow time for thoughtful responses',
          ],
        },
      ])
      setLoading(false)
    }, 500)
  }, [])

  const radarData = personalityTypes.map(pt => ({
    type: pt.name,
    retention: pt.avgRetention,
    count: pt.percentage,
  }))

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Brain className="h-6 w-6" />
            Personality Profiling
          </h2>
          <p className="text-muted-foreground">AI-powered personality analysis for personalized engagement</p>
        </div>
        <Button variant="outline">
          <RefreshCw className="h-4 w-4 mr-2" />
          Recompute All Profiles
        </Button>
      </div>

      {/* Distribution Overview */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Personality Distribution</CardTitle>
            <CardDescription>Breakdown of convert personality types</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={personalityTypes}
                    dataKey="count"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label={({ name, percentage }) => `${name}: ${percentage}%`}
                  >
                    {personalityTypes.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Retention by Personality</CardTitle>
            <CardDescription>Average retention rates by personality type</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={personalityTypes} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" domain={[0, 100]} />
                  <YAxis dataKey="name" type="category" width={100} />
                  <Tooltip formatter={(value: number) => [`${value}%`, 'Retention Rate']} />
                  <Bar dataKey="avgRetention" radius={[0, 4, 4, 0]}>
                    {personalityTypes.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Personality Type Details */}
      <Card>
        <CardHeader>
          <CardTitle>Personality Types</CardTitle>
          <CardDescription>Select a personality type to view details and recommendations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4 mb-6">
            {personalityTypes.map((pt) => (
              <Card 
                key={pt.type}
                className={`cursor-pointer transition-all ${selectedType.type === pt.type ? 'ring-2 ring-primary' : ''}`}
                onClick={() => setSelectedType(pt)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div 
                      className="w-10 h-10 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: `${pt.color}20` }}
                    >
                      <Users className="h-5 w-5" style={{ color: pt.color }} />
                    </div>
                    <div>
                      <p className="font-medium" style={{ color: pt.color }}>{pt.name}</p>
                      <p className="text-xs text-muted-foreground">{pt.percentage}% of converts</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Retention</span>
                      <span className="font-medium">{pt.avgRetention}%</span>
                    </div>
                    <Progress value={pt.avgRetention} className="h-2" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Selected Type Details */}
          <div className="border rounded-lg p-6">
            <div className="flex items-start gap-6">
              <div 
                className="w-16 h-16 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: `${selectedType.color}20` }}
              >
                <Brain className="h-8 w-8" style={{ color: selectedType.color }} />
              </div>
              
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-xl font-bold" style={{ color: selectedType.color }}>
                    {selectedType.name}
                  </h3>
                  <Badge>{selectedType.count} converts</Badge>
                </div>
                
                <p className="text-muted-foreground mb-4">{selectedType.description}</p>
                
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <h4 className="font-medium mb-2">Key Characteristics</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedType.characteristics.map((char, i) => (
                        <Badge key={i} variant="secondary">{char}</Badge>
                      ))}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <h4 className="font-medium">Engagement Strategy</h4>
                    <div className="flex items-center gap-2 text-sm">
                      <MessageSquare className="h-4 w-4 text-muted-foreground" />
                      <span>{selectedType.communicationPreference}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <span>Best channel: {selectedType.optimalChannel}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Zap className="h-4 w-4 text-muted-foreground" />
                      <span>Best time: {selectedType.bestTime}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Sample Convert Profiles */}
      <Card>
        <CardHeader>
          <CardTitle>Sample Convert Profiles</CardTitle>
          <CardDescription>AI-analyzed personality profiles with recommendations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            {sampleConverts.map((convert) => {
              const personality = personalityTypes.find(p => p.type === convert.personalityType)!
              
              return (
                <Card key={convert.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-10 h-10 rounded-full flex items-center justify-center"
                          style={{ backgroundColor: `${personality.color}20` }}
                        >
                          <span className="font-medium" style={{ color: personality.color }}>
                            {convert.name.split(' ').map(n => n[0]).join('')}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium">{convert.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {personality.name} ({Math.round(convert.confidence * 100)}% confidence)
                          </p>
                        </div>
                      </div>
                      <Badge style={{ backgroundColor: personality.color, color: 'white' }}>
                        {personality.name}
                      </Badge>
                    </div>

                    <div className="mb-4">
                      <h4 className="text-sm font-medium mb-2">Trait Analysis</h4>
                      <div className="h-[120px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <RadarChart data={convert.traits}>
                            <PolarGrid />
                            <PolarAngleAxis dataKey="name" tick={{ fontSize: 10 }} />
                            <PolarRadiusAxis domain={[0, 100]} tick={false} />
                            <Radar
                              dataKey="value"
                              stroke={personality.color}
                              fill={personality.color}
                              fillOpacity={0.5}
                            />
                          </RadarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-medium mb-2">AI Recommendations</h4>
                      <ul className="space-y-1">
                        {convert.recommendations.map((rec, i) => (
                          <li key={i} className="text-xs text-muted-foreground flex items-start gap-2">
                            <ChevronRight className="h-3 w-3 mt-0.5 flex-shrink-0" />
                            {rec}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* How It Works */}
      <Card className="bg-muted/50">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <Info className="h-5 w-5 text-blue-500 mt-0.5" />
            <div>
              <h4 className="font-medium">How Personality Profiling Works</h4>
              <p className="text-sm text-muted-foreground mt-1">
                Our AI analyzes interaction patterns, response times, communication preferences, and engagement behaviors 
                to classify converts into personality types. This helps workers personalize their approach for better 
                engagement. The model uses K-means clustering on behavioral features and is retrained quarterly 
                with new data to improve accuracy.
              </p>
              <div className="flex gap-4 mt-3">
                <div className="flex items-center gap-1 text-sm">
                  <Target className="h-4 w-4 text-green-500" />
                  <span>87% prediction accuracy</span>
                </div>
                <div className="flex items-center gap-1 text-sm">
                  <TrendingUp className="h-4 w-4 text-blue-500" />
                  <span>35% improvement in engagement</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
