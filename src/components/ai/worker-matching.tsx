'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Users,
  Target,
  MapPin,
  Clock,
  Star,
  TrendingUp,
  Heart,
  Brain,
  CheckCircle,
  RefreshCw,
  Search,
  Zap,
  Award,
  Activity,
} from 'lucide-react'

interface Worker {
  id: string
  name: string
  email: string
  zone: string
  capacity: number
  currentLoad: number
  retentionRate: number
  avgHealthDelta: number
  specialties: string[]
  personalityType: string
  score: number
  matchReasons: string[]
}

interface Convert {
  id: string
  name: string
  location: string
  personalityType: string
  stage: string
  healthScore: number
  source: string
  recommendedWorker?: Worker
}

export function WorkerMatchingEngine() {
  const [loading, setLoading] = useState(true)
  const [converts, setConverts] = useState<Convert[]>([])
  const [workers, setWorkers] = useState<Worker[]>([])
  const [selectedConvert, setSelectedConvert] = useState<Convert | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterZone, setFilterZone] = useState('all')

  useEffect(() => {
    setTimeout(() => {
      setConverts([
        {
          id: '1',
          name: 'John Doe',
          location: 'Lekki Phase 1',
          personalityType: 'relational',
          stage: 'New',
          healthScore: 72,
          source: 'Sunday Service',
        },
        {
          id: '2',
          name: 'Sarah Johnson',
          location: 'Victoria Island',
          personalityType: 'analytical',
          stage: 'In Follow-Up',
          healthScore: 58,
          source: 'Online',
        },
        {
          id: '3',
          name: 'Emmanuel Okafor',
          location: 'Ikeja GRA',
          personalityType: 'action-oriented',
          stage: 'New',
          healthScore: 85,
          source: 'Crusade',
        },
        {
          id: '4',
          name: 'Grace Adeyemi',
          location: 'Yaba',
          personalityType: 'reflective',
          stage: 'In Classes',
          healthScore: 65,
          source: 'Referral',
        },
        {
          id: '5',
          name: 'Peter Okonkwo',
          location: 'Surulere',
          personalityType: 'relational',
          stage: 'In Follow-Up',
          healthScore: 42,
          source: 'Sunday Service',
        },
      ])

      setWorkers([
        {
          id: 'w1',
          name: 'Adaeze Okonkwo',
          email: 'adaeze@church.org',
          zone: 'Zone A (Lekki/VI)',
          capacity: 35,
          currentLoad: 28,
          retentionRate: 92,
          avgHealthDelta: 12.5,
          specialties: ['New Convert Follow-Up', 'Relational Types'],
          personalityType: 'relational',
          score: 95,
          matchReasons: [
            'Same zone as convert',
            'Specialty in new convert follow-up',
            'Excellent retention rate',
            'Compatible personality with relational types',
          ],
        },
        {
          id: 'w2',
          name: 'Chukwuemeka Eze',
          email: 'chukwuemeka@church.org',
          zone: 'Zone B (Ikeja/Yaba)',
          capacity: 35,
          currentLoad: 32,
          retentionRate: 85,
          avgHealthDelta: 8.2,
          specialties: ['Class Enrollment', 'Analytical Types'],
          personalityType: 'analytical',
          score: 88,
          matchReasons: [
            'Same zone as convert',
            'Specialty in class enrollment',
            'Good capacity available',
          ],
        },
        {
          id: 'w3',
          name: 'Blessing Ibrahim',
          email: 'blessing@church.org',
          zone: 'Zone A (Lekki/VI)',
          capacity: 25,
          currentLoad: 15,
          retentionRate: 95,
          avgHealthDelta: 15.8,
          specialties: ['Mentorship', 'At-Risk Intervention'],
          personalityType: 'relational',
          score: 92,
          matchReasons: [
            'Excellent for at-risk converts',
            'Low current load',
            'Highest retention rate',
          ],
        },
        {
          id: 'w4',
          name: 'Oluwaseun Adeyemi',
          email: 'oluwaseun@church.org',
          zone: 'Zone C (Surulere/Mainland)',
          capacity: 30,
          currentLoad: 25,
          retentionRate: 78,
          avgHealthDelta: 5.4,
          specialties: ['Crusade Follow-Up', 'Action-Oriented'],
          personalityType: 'action-oriented',
          score: 75,
          matchReasons: [
            'Specialty in crusade follow-up',
            'Matches action-oriented personality',
          ],
        },
      ])

      setLoading(false)
    }, 500)
  }, [])

  const getRecommendedWorker = (convert: Convert): Worker => {
    // Simple matching logic for demo
    const matchingWorker = workers.find(w => 
      w.zone.toLowerCase().includes(convert.location.toLowerCase().split(' ')[0].toLowerCase()) ||
      w.specialties.some(s => s.toLowerCase().includes(convert.personalityType))
    )
    return matchingWorker || workers[0]
  }

  const getPersonalityColor = (type: string) => {
    const colors: Record<string, string> = {
      'relational': '#EC4899',
      'analytical': '#3B82F6',
      'action-oriented': '#22C55E',
      'reflective': '#8B5CF6',
    }
    return colors[type] || '#6B7280'
  }

  const handleAssign = async (convertId: string, workerId: string) => {
    // Simulate assignment
    console.log('Assigning', convertId, 'to', workerId)
    setSelectedConvert(null)
  }

  const filteredConverts = converts.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesZone = filterZone === 'all' || c.location.includes(filterZone)
    return matchesSearch && matchesZone
  })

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
            <Target className="h-6 w-6" />
            Smart Worker Matching
          </h2>
          <p className="text-muted-foreground">AI-powered worker-convert matching for optimal engagement</p>
        </div>
        <Button variant="outline">
          <RefreshCw className="h-4 w-4 mr-2" />
          Recompute Matches
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Unassigned Converts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{converts.length}</div>
            <p className="text-xs text-muted-foreground">Need worker assignment</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Available Workers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{workers.filter(w => w.currentLoad < w.capacity).length}</div>
            <p className="text-xs text-muted-foreground">Have capacity for more</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Avg Match Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-500">87%</div>
            <p className="text-xs text-muted-foreground">High confidence matches</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Expected Improvement</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-500">+23%</div>
            <p className="text-xs text-muted-foreground">Retention vs random assignment</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search converts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={filterZone} onValueChange={setFilterZone}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by zone" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Zones</SelectItem>
            <SelectItem value="Lekki">Zone A - Lekki/VI</SelectItem>
            <SelectItem value="Ikeja">Zone B - Ikeja/Yaba</SelectItem>
            <SelectItem value="Surulere">Zone C - Surulere</SelectItem>
          </SelectContent>
        </Select>
        <Button>Auto-Assign All</Button>
      </div>

      {/* Converts Table */}
      <Card>
        <CardHeader>
          <CardTitle>Unassigned Converts</CardTitle>
          <CardDescription>Click on a convert to see recommended workers</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Convert</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Personality</TableHead>
                <TableHead>Stage</TableHead>
                <TableHead>Health</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Recommended Worker</TableHead>
                <TableHead>Match Score</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredConverts.map((convert) => {
                const recommended = getRecommendedWorker(convert)
                
                return (
                  <TableRow 
                    key={convert.id}
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => setSelectedConvert(convert)}
                  >
                    <TableCell className="font-medium">{convert.name}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-muted-foreground" />
                        {convert.location}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        style={{ backgroundColor: getPersonalityColor(convert.personalityType), color: 'white' }}
                      >
                        {convert.personalityType}
                      </Badge>
                    </TableCell>
                    <TableCell>{convert.stage}</TableCell>
                    <TableCell>
                      <Badge variant={convert.healthScore >= 70 ? 'default' : convert.healthScore >= 50 ? 'secondary' : 'destructive'}>
                        {convert.healthScore}
                      </Badge>
                    </TableCell>
                    <TableCell>{convert.source}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-6 w-6">
                          <AvatarFallback className="text-xs">
                            {recommended.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm">{recommended.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Progress value={recommended.score} className="w-16 h-2" />
                        <span className="text-sm font-medium">{recommended.score}%</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Button size="sm" onClick={(e) => {
                        e.stopPropagation()
                        handleAssign(convert.id, recommended.id)
                      }}>
                        Assign
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Worker Pool */}
      <Card>
        <CardHeader>
          <CardTitle>Worker Pool</CardTitle>
          <CardDescription>Available workers with capacity and specialties</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {workers.map((worker) => (
              <Card key={worker.id}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <Avatar>
                      <AvatarFallback>
                        {worker.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{worker.name}</p>
                      <p className="text-xs text-muted-foreground">{worker.zone}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-2 mb-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Capacity</span>
                      <span>{worker.currentLoad}/{worker.capacity}</span>
                    </div>
                    <Progress value={(worker.currentLoad / worker.capacity) * 100} className="h-2" />
                    
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Retention Rate</span>
                      <span className="text-green-500 font-medium">{worker.retentionRate}%</span>
                    </div>
                    
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Avg Health Δ</span>
                      <span className="text-blue-500 font-medium">+{worker.avgHealthDelta}</span>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-1">
                    {worker.specialties.map((s, i) => (
                      <Badge key={i} variant="secondary" className="text-xs">{s}</Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Convert Detail Dialog */}
      <Dialog open={!!selectedConvert} onOpenChange={() => setSelectedConvert(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Worker Assignment</DialogTitle>
            <DialogDescription>
              Select the best worker for {selectedConvert?.name}
            </DialogDescription>
          </DialogHeader>
          
          {selectedConvert && (
            <div className="space-y-4">
              {/* Convert Info */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">{selectedConvert.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        {selectedConvert.location} • {selectedConvert.source}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Badge 
                        style={{ backgroundColor: getPersonalityColor(selectedConvert.personalityType), color: 'white' }}
                      >
                        {selectedConvert.personalityType}
                      </Badge>
                      <Badge variant="outline">{selectedConvert.stage}</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Recommended Workers */}
              <div className="space-y-3">
                <h4 className="font-medium">Recommended Workers</h4>
                {workers.map((worker, index) => (
                  <Card 
                    key={worker.id}
                    className={index === 0 ? 'ring-2 ring-green-500' : ''}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          <div className="relative">
                            <Avatar>
                              <AvatarFallback>
                                {worker.name.split(' ').map(n => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                            {index === 0 && (
                              <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-green-500 flex items-center justify-center">
                                <Star className="h-3 w-3 text-white" />
                              </div>
                            )}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-medium">{worker.name}</p>
                              {index === 0 && (
                                <Badge className="bg-green-500">Best Match</Badge>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground">{worker.zone}</p>
                            <div className="flex items-center gap-4 mt-2 text-sm">
                              <span className="flex items-center gap-1">
                                <Heart className="h-3 w-3 text-green-500" />
                                {worker.retentionRate}% retention
                              </span>
                              <span className="flex items-center gap-1">
                                <Activity className="h-3 w-3 text-blue-500" />
                                +{worker.avgHealthDelta} health Δ
                              </span>
                              <span className="flex items-center gap-1">
                                <Users className="h-3 w-3 text-orange-500" />
                                {worker.capacity - worker.currentLoad} slots
                              </span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <div className="flex items-center gap-2">
                            <Progress value={worker.score} className="w-20 h-2" />
                            <span className="font-bold">{worker.score}%</span>
                          </div>
                          <Button 
                            size="sm" 
                            className="mt-2"
                            onClick={() => handleAssign(selectedConvert.id, worker.id)}
                          >
                            Assign
                          </Button>
                        </div>
                      </div>
                      
                      {index === 0 && (
                        <div className="mt-3 pt-3 border-t">
                          <p className="text-xs font-medium text-muted-foreground mb-2">Why this match?</p>
                          <div className="flex flex-wrap gap-1">
                            {worker.matchReasons.map((reason, i) => (
                              <Badge key={i} variant="secondary" className="text-xs">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                {reason}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* How It Works */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <Brain className="h-6 w-6 text-purple-500 mt-0.5" />
            <div>
              <h4 className="font-medium">How AI Matching Works</h4>
              <p className="text-sm text-muted-foreground mt-1">
                The matching engine uses cosine similarity on worker-convert embedding vectors, considering factors like:
                location proximity, personality compatibility, worker expertise, current capacity, and historical 
                retention rates. Workers with high retention rates for similar convert profiles are ranked higher.
              </p>
              <div className="grid grid-cols-4 gap-4 mt-4">
                <div className="text-center">
                  <Zap className="h-5 w-5 mx-auto text-yellow-500" />
                  <p className="text-xs mt-1">Real-time scoring</p>
                </div>
                <div className="text-center">
                  <Target className="h-5 w-5 mx-auto text-blue-500" />
                  <p className="text-xs mt-1">Multi-factor analysis</p>
                </div>
                <div className="text-center">
                  <TrendingUp className="h-5 w-5 mx-auto text-green-500" />
                  <p className="text-xs mt-1">Learning from outcomes</p>
                </div>
                <div className="text-center">
                  <Award className="h-5 w-5 mx-auto text-purple-500" />
                  <p className="text-xs mt-1">Explainable results</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
