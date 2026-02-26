'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Slider } from '@/components/ui/slider'
import { Separator } from '@/components/ui/separator'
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
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Volume2,
  Mic,
  Clock,
  Phone,
  Shield,
  Brain,
  MessageSquare,
  Plus,
  Edit,
  Trash2,
  Play,
  Save,
  RotateCcw,
  Languages,
} from 'lucide-react'

interface VoiceProfile {
  id: string
  name: string
  accent: string
  gender: 'male' | 'female'
  speed: number
  pitch: number
  tone: string
  isDefault: boolean
}

interface ScriptTemplate {
  id: string
  name: string
  category: string
  content: string
  variables: string[]
  isActive: boolean
}

interface CallingHours {
  start: string
  end: string
  timezone: string
  days: string[]
}

export function VoiceConfig() {
  const [voiceProfiles, setVoiceProfiles] = useState<VoiceProfile[]>([
    {
      id: '1',
      name: 'Grace - Nigerian Female',
      accent: 'Nigerian English',
      gender: 'female',
      speed: 1.0,
      pitch: 1.0,
      tone: 'Warm & Friendly',
      isDefault: true,
    },
    {
      id: '2',
      name: 'Emmanuel - Nigerian Male',
      accent: 'Nigerian English',
      gender: 'male',
      speed: 1.0,
      pitch: 0.9,
      tone: 'Professional & Caring',
      isDefault: false,
    },
  ])

  const [scripts, setScripts] = useState<ScriptTemplate[]>([
    {
      id: '1',
      name: 'Welcome Call - New Convert',
      category: 'onboarding',
      content: 'Hello {{firstName}}, this is {{agentName}} from {{churchName}}. We\'re so glad you visited us! We wanted to personally welcome you and answer any questions you might have.',
      variables: ['firstName', 'agentName', 'churchName'],
      isActive: true,
    },
    {
      id: '2',
      name: 'Missed Service Follow-Up',
      category: 'retention',
      content: 'Hello {{firstName}}, we missed you at service this Sunday! We wanted to check in and see how you\'re doing. Is everything okay?',
      variables: ['firstName'],
      isActive: true,
    },
    {
      id: '3',
      name: 'Class Enrollment Invitation',
      category: 'growth',
      content: 'Hello {{firstName}}, we\'re excited to invite you to our Foundation Class starting {{classDate}}. This is a great opportunity to learn more about our church and grow in your faith.',
      variables: ['firstName', 'classDate'],
      isActive: true,
    },
    {
      id: '4',
      name: 'Baptism Preparation',
      category: 'milestone',
      content: 'Hello {{firstName}}, congratulations on your decision to be baptized! We have a special preparation session scheduled for {{prepDate}}. We look forward to celebrating this special day with you.',
      variables: ['firstName', 'prepDate'],
      isActive: true,
    },
  ])

  const [callingHours, setCallingHours] = useState<CallingHours>({
    start: '09:00',
    end: '20:00',
    timezone: 'Africa/Lagos',
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  })

  const [guardrails, setGuardrails] = useState({
    maxCallDuration: 10,
    maxRetries: 3,
    retryInterval: 24,
    escalateOnDistress: true,
    recordCalls: true,
    blockNumbers: [] as string[],
  })

  const [selectedProfile, setSelectedProfile] = useState<VoiceProfile | null>(null)
  const [showScriptEditor, setShowScriptEditor] = useState(false)
  const [editingScript, setEditingScript] = useState<ScriptTemplate | null>(null)

  const handleSaveProfile = (profile: VoiceProfile) => {
    setVoiceProfiles(prev => 
      prev.map(p => p.id === profile.id ? profile : p)
    )
    setSelectedProfile(null)
  }

  const handleSaveScript = (script: ScriptTemplate) => {
    if (editingScript?.id) {
      setScripts(prev => prev.map(s => s.id === script.id ? script : s))
    } else {
      setScripts(prev => [...prev, { ...script, id: Date.now().toString() }])
    }
    setShowScriptEditor(false)
    setEditingScript(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Voice AI Configuration</h2>
          <p className="text-muted-foreground">Configure voice profiles, scripts, and calling parameters</p>
        </div>
        <Button variant="outline" onClick={() => {/* Reset to defaults */}}>
          <RotateCcw className="h-4 w-4 mr-2" />
          Reset to Defaults
        </Button>
      </div>

      {/* Voice Profiles */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Volume2 className="h-5 w-5" />
            Voice Profiles
          </CardTitle>
          <CardDescription>
            Configure AI voice settings for different call scenarios
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {voiceProfiles.map((profile) => (
              <div key={profile.id} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Mic className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-medium">{profile.name}</p>
                      <p className="text-sm text-muted-foreground">{profile.accent} • {profile.gender}</p>
                    </div>
                    {profile.isDefault && (
                      <Badge>Default</Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm">
                      <Play className="h-4 w-4 mr-1" />
                      Test
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setSelectedProfile(profile)}
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Speed</p>
                    <p className="font-medium">{profile.speed}x</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Pitch</p>
                    <p className="font-medium">{profile.pitch}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Tone</p>
                    <p className="font-medium">{profile.tone}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Script Templates */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Script Templates
              </CardTitle>
              <CardDescription>
                Conversation scripts for different call purposes
              </CardDescription>
            </div>
            <Dialog open={showScriptEditor} onOpenChange={setShowScriptEditor}>
              <DialogTrigger asChild>
                <Button onClick={() => setEditingScript(null)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Script
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>
                    {editingScript ? 'Edit Script' : 'New Script Template'}
                  </DialogTitle>
                  <DialogDescription>
                    Create a conversation script with variables
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Script Name</Label>
                      <Input placeholder="e.g., Welcome Call - New Convert" />
                    </div>
                    <div className="space-y-2">
                      <Label>Category</Label>
                      <Select defaultValue="onboarding">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="onboarding">Onboarding</SelectItem>
                          <SelectItem value="retention">Retention</SelectItem>
                          <SelectItem value="growth">Growth</SelectItem>
                          <SelectItem value="milestone">Milestone</SelectItem>
                          <SelectItem value="reengagement">Re-engagement</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Script Content</Label>
                    <Textarea 
                      className="min-h-[150px]"
                      placeholder="Hello {{firstName}}, this is {{agentName}} from {{churchName}}..."
                    />
                    <p className="text-xs text-muted-foreground">
                      Use {'{{variable}}'} syntax for dynamic content. Available: firstName, lastName, agentName, churchName, classDate, etc.
                    </p>
                  </div>
                  
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setShowScriptEditor(false)}>
                      Cancel
                    </Button>
                    <Button onClick={() => handleSaveScript({} as ScriptTemplate)}>
                      <Save className="h-4 w-4 mr-2" />
                      Save Script
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Variables</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {scripts.map((script) => (
                <TableRow key={script.id}>
                  <TableCell className="font-medium">{script.name}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize">{script.category}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {script.variables.map(v => (
                        <Badge key={v} variant="secondary" className="text-xs">
                          {'{{' + v + '}}'}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Switch checked={script.isActive} />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="sm">
                        <Play className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Calling Hours */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Calling Hours
          </CardTitle>
          <CardDescription>
            Set permitted calling times to respect recipients
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Start Time</Label>
                  <Input 
                    type="time" 
                    value={callingHours.start}
                    onChange={(e) => setCallingHours({ ...callingHours, start: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>End Time</Label>
                  <Input 
                    type="time" 
                    value={callingHours.end}
                    onChange={(e) => setCallingHours({ ...callingHours, end: e.target.value })}
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Timezone</Label>
                <Select value={callingHours.timezone} onValueChange={(v) => setCallingHours({ ...callingHours, timezone: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Africa/Lagos">West Africa Time (Lagos)</SelectItem>
                    <SelectItem value="Africa/Nairobi">East Africa Time (Nairobi)</SelectItem>
                    <SelectItem value="Africa/Johannesburg">South Africa Time</SelectItem>
                    <SelectItem value="Europe/London">GMT (London)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="space-y-4">
              <Label>Active Days</Label>
              <div className="flex flex-wrap gap-2">
                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => (
                  <Badge 
                    key={day}
                    variant={callingHours.days.includes(day) ? 'default' : 'outline'}
                    className="cursor-pointer"
                    onClick={() => {
                      setCallingHours(prev => ({
                        ...prev,
                        days: prev.days.includes(day) 
                          ? prev.days.filter(d => d !== day)
                          : [...prev.days, day]
                      }))
                    }}
                  >
                    {day.slice(0, 3)}
                  </Badge>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                Click to toggle days. Calls will not be scheduled on inactive days.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Guardrails & Safety */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Guardrails & Safety
          </CardTitle>
          <CardDescription>
            Configure safety parameters and escalation rules
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Maximum Call Duration (minutes)</Label>
                <div className="flex items-center gap-4">
                  <Slider 
                    value={[guardrails.maxCallDuration]} 
                    min={1} 
                    max={30}
                    step={1}
                    onValueChange={([v]) => setGuardrails({ ...guardrails, maxCallDuration: v })}
                    className="flex-1"
                  />
                  <span className="font-medium w-8">{guardrails.maxCallDuration}</span>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Maximum Retry Attempts</Label>
                <div className="flex items-center gap-4">
                  <Slider 
                    value={[guardrails.maxRetries]} 
                    min={1} 
                    max={5}
                    step={1}
                    onValueChange={([v]) => setGuardrails({ ...guardrails, maxRetries: v })}
                    className="flex-1"
                  />
                  <span className="font-medium w-8">{guardrails.maxRetries}</span>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Retry Interval (hours)</Label>
                <div className="flex items-center gap-4">
                  <Slider 
                    value={[guardrails.retryInterval]} 
                    min={4} 
                    max={72}
                    step={4}
                    onValueChange={([v]) => setGuardrails({ ...guardrails, retryInterval: v })}
                    className="flex-1"
                  />
                  <span className="font-medium w-8">{guardrails.retryInterval}h</span>
                </div>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Escalate on Distress Detection</p>
                  <p className="text-sm text-muted-foreground">
                    Transfer to human operator when distress detected
                  </p>
                </div>
                <Switch 
                  checked={guardrails.escalateOnDistress}
                  onCheckedChange={(v) => setGuardrails({ ...guardrails, escalateOnDistress: v })}
                />
              </div>
              
              <Separator />
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Record Calls</p>
                  <p className="text-sm text-muted-foreground">
                    Store recordings for quality and training
                  </p>
                </div>
                <Switch 
                  checked={guardrails.recordCalls}
                  onCheckedChange={(v) => setGuardrails({ ...guardrails, recordCalls: v })}
                />
              </div>
              
              <Separator />
              
              <div className="space-y-2">
                <Label>Blocked Numbers</Label>
                <div className="flex gap-2">
                  <Input placeholder="+234 XXX XXX XXXX" />
                  <Button variant="outline">Add</Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Numbers in this list will never receive AI calls
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Voice Profile Editor Dialog */}
      {selectedProfile && (
        <Dialog open={!!selectedProfile} onOpenChange={() => setSelectedProfile(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Voice Profile</DialogTitle>
              <DialogDescription>
                Customize voice settings for {selectedProfile.name}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Speed</Label>
                <div className="flex items-center gap-4">
                  <Slider 
                    value={[selectedProfile.speed]} 
                    min={0.5} 
                    max={2}
                    step={0.1}
                    onValueChange={([v]) => setSelectedProfile({ ...selectedProfile, speed: v })}
                    className="flex-1"
                  />
                  <span className="font-medium w-12">{selectedProfile.speed.toFixed(1)}x</span>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Pitch</Label>
                <div className="flex items-center gap-4">
                  <Slider 
                    value={[selectedProfile.pitch]} 
                    min={0.5} 
                    max={1.5}
                    step={0.1}
                    onValueChange={([v]) => setSelectedProfile({ ...selectedProfile, pitch: v })}
                    className="flex-1"
                  />
                  <span className="font-medium w-12">{selectedProfile.pitch.toFixed(1)}</span>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Tone</Label>
                <Select 
                  value={selectedProfile.tone} 
                  onValueChange={(v) => setSelectedProfile({ ...selectedProfile, tone: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Warm & Friendly">Warm & Friendly</SelectItem>
                    <SelectItem value="Professional & Caring">Professional & Caring</SelectItem>
                    <SelectItem value="Enthusiastic">Enthusiastic</SelectItem>
                    <SelectItem value="Calm & Reassuring">Calm & Reassuring</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setSelectedProfile(null)}>
                  Cancel
                </Button>
                <Button onClick={() => handleSaveProfile(selectedProfile)}>
                  <Save className="h-4 w-4 mr-2" />
                  Save Changes
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
