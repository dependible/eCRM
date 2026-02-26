'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Zap, Book, Clock, Users, Bot, UserCheck, ArrowRight, 
  Settings, Play, Pause, CheckCircle, AlertCircle, ChevronRight,
  GitBranch, Calendar, Send, Phone, MessageSquare, Mail
} from 'lucide-react'

interface SequencesVsPlaybooksProps {
  clientId: string
}

export function SequencesVsPlaybooks({ clientId }: SequencesVsPlaybooksProps) {
  const [activeTab, setActiveTab] = useState('overview')

  return (
    <div className="space-y-6">
      {/* Header with clear distinction */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold">Automation & Guidance</h2>
        <p className="text-muted-foreground">
          Two powerful ways to ensure no convert falls through the cracks
        </p>
      </div>

      {/* Visual Comparison Cards */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Sequences Card */}
        <Card className="border-2 border-primary/20 hover:border-primary/40 transition-colors">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-primary/10">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <div>
                <CardTitle className="flex items-center gap-2">
                  Sequences
                  <Badge variant="default" className="text-xs">Automated</Badge>
                </CardTitle>
                <CardDescription>Set it and forget it - runs automatically</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-muted-foreground">Key Characteristics</h4>
              <div className="grid gap-2">
                <div className="flex items-center gap-2 text-sm">
                  <Bot className="h-4 w-4 text-green-600" />
                  <span>Runs without human intervention</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="h-4 w-4 text-green-600" />
                  <span>Time-based triggers (immediate, delayed)</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <GitBranch className="h-4 w-4 text-green-600" />
                  <span>Conditional branching supported</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Send className="h-4 w-4 text-green-600" />
                  <span>Sends SMS, WhatsApp, Email automatically</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Settings className="h-4 w-4 text-green-600" />
                  <span>Creates tasks, assigns workers</span>
                </div>
              </div>
            </div>

            <div className="p-3 bg-muted/50 rounded-lg">
              <h4 className="text-sm font-medium mb-2">Example Flow</h4>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <Badge variant="outline" className="bg-green-50">Convert Added</Badge>
                <ChevronRight className="h-3 w-3" />
                <Badge variant="outline" className="bg-blue-50">Wait 1hr</Badge>
                <ChevronRight className="h-3 w-3" />
                <Badge variant="outline" className="bg-purple-50">Send Welcome SMS</Badge>
                <ChevronRight className="h-3 w-3" />
                <Badge variant="outline" className="bg-blue-50">Wait 24hr</Badge>
                <ChevronRight className="h-3 w-3" />
                <Badge variant="outline" className="bg-amber-50">Create Call Task</Badge>
              </div>
            </div>

            <div className="flex gap-2">
              <Button className="flex-1" asChild>
                <a href="?view=sequences">
                  <Zap className="h-4 w-4 mr-2" />
                  Manage Sequences
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Playbooks Card */}
        <Card className="border-2 border-amber-500/20 hover:border-amber-500/40 transition-colors">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-amber-500/10">
                <Book className="h-6 w-6 text-amber-600" />
              </div>
              <div>
                <CardTitle className="flex items-center gap-2">
                  Playbooks
                  <Badge variant="secondary" className="text-xs bg-amber-100 text-amber-800">Manual</Badge>
                </CardTitle>
                <CardDescription>Step-by-step guides for workers</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-muted-foreground">Key Characteristics</h4>
              <div className="grid gap-2">
                <div className="flex items-center gap-2 text-sm">
                  <UserCheck className="h-4 w-4 text-amber-600" />
                  <span>Requires human action at each step</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Users className="h-4 w-4 text-amber-600" />
                  <span>Worker marks steps complete</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <MessageSquare className="h-4 w-4 text-amber-600" />
                  <span>Includes conversation scripts</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <AlertCircle className="h-4 w-4 text-amber-600" />
                  <span>Ideal for special cases (non-English)</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-amber-600" />
                  <span>Worker logs outcomes manually</span>
                </div>
              </div>
            </div>

            <div className="p-3 bg-muted/50 rounded-lg">
              <h4 className="text-sm font-medium mb-2">Example Flow</h4>
              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 font-medium">1</div>
                  <span>Worker opens "New Convert Welcome" playbook</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 font-medium">2</div>
                  <span>Worker sends welcome SMS (follows script)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 font-medium">3</div>
                  <span>Worker makes welcome call (marks complete)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 font-medium">4</div>
                  <span>Worker invites to service (logs outcome)</span>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <Button className="flex-1" variant="secondary" asChild>
                <a href="?view=playbooks">
                  <Book className="h-4 w-4 mr-2" />
                  Manage Playbooks
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* When to Use What */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">When to Use Which?</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-3">
              <h4 className="font-medium flex items-center gap-2">
                <Zap className="h-4 w-4 text-primary" />
                Use Sequences When:
              </h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Standard follow-up for most converts</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Timing is critical (immediate welcome SMS)</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>High volume of new converts</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Consistent, repeatable process</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Convert speaks common language (English)</span>
                </li>
              </ul>
            </div>
            
            <div className="space-y-3">
              <h4 className="font-medium flex items-center gap-2">
                <Book className="h-4 w-4 text-amber-600" />
                Use Playbooks When:
              </h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
                  <span>Convert needs special handling (non-English speaker)</span>
                </li>
                <li className="flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
                  <span>Personal relationship building is priority</span>
                </li>
                <li className="flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
                  <span>Complex situation requiring judgment</span>
                </li>
                <li className="flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
                  <span>High-value or VIP converts</span>
                </li>
                <li className="flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
                  <span>At-risk converts needing personal attention</span>
                </li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => window.location.href = '?view=bulkentry'}>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-100">
              <Users className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="font-medium">Bulk Entry</p>
              <p className="text-xs text-muted-foreground">Add converts with auto-sequence</p>
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => window.location.href = '?view=submissions'}>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-green-100">
              <UserCheck className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="font-medium">Member Submissions</p>
              <p className="text-xs text-muted-foreground">Converts submitted by members</p>
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => window.location.href = '?view=exclusions'}>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-100">
              <AlertCircle className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="font-medium">Sequence Exclusions</p>
              <p className="text-xs text-muted-foreground">Manual handling converts</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default SequencesVsPlaybooks
