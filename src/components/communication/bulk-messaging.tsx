'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Progress } from '@/components/ui/progress'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { 
  Send, 
  Users, 
  Filter,
  Eye,
  Phone,
  Mail,
  Smartphone,
  AlertCircle
} from 'lucide-react'

interface Convert {
  id: string
  firstName: string
  lastName: string
  phone?: string | null
  email?: string | null
  healthScore: number
  stage: string
  source?: { name: string } | null
  tags?: { id: string; name: string }[]
}

interface Template {
  id: string
  name: string
  type: string
  content: string
}

export function BulkMessaging() {
  const { toast } = useToast()
  const [converts, setConverts] = useState<Convert[]>([])
  const [templates, setTemplates] = useState<Template[]>([])
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [currentStep, setCurrentStep] = useState(1)

  const [filterForm, setFilterForm] = useState({
    stage: '',
    sourceId: '',
    tagId: '',
    healthMin: '',
    healthMax: '',
    hasPhone: true,
    hasEmail: false
  })

  const [messageForm, setMessageForm] = useState({
    channel: 'sms',
    templateId: '',
    content: ''
  })

  const [selectedCount, setSelectedCount] = useState(0)
  const [estimatedCost, setEstimatedCost] = useState({ messages: 0, cost: 0 })

  useEffect(() => {
    fetchData()
  }, [])

  useEffect(() => {
    calculateRecipients()
  }, [filterForm, converts])

  const fetchData = async () => {
    try {
      const [convertsRes, templatesRes] = await Promise.all([
        fetch('/api/converts'),
        fetch('/api/templates')
      ])
      const [convertsData, templatesData] = await Promise.all([
        convertsRes.json(),
        templatesRes.json()
      ])
      setConverts(convertsData.converts || [])
      setTemplates(templatesData.templates || [])
    } catch (error) {
      console.error('Failed to fetch data:', error)
    } finally {
      setLoading(false)
    }
  }

  const calculateRecipients = () => {
    let filtered = converts.filter(c => {
      if (filterForm.stage && c.stage !== filterForm.stage) return false
      if (filterForm.healthMin && c.healthScore < parseInt(filterForm.healthMin)) return false
      if (filterForm.healthMax && c.healthScore > parseInt(filterForm.healthMax)) return false
      if (filterForm.hasPhone && !c.phone) return false
      if (filterForm.hasEmail && !c.email) return false
      return true
    })

    setSelectedCount(filtered.length)
    const smsCount = Math.ceil(messageForm.content.length / 160) || 1
    setEstimatedCost({
      messages: filtered.length * smsCount,
      cost: filtered.length * smsCount * 4 // Approx 4 naira per SMS
    })
  }

  const handleTemplateSelect = (templateId: string) => {
    const template = templates.find(t => t.id === templateId)
    if (template) {
      setMessageForm({
        ...messageForm,
        templateId,
        content: template.content
      })
    }
  }

  const handleSend = async () => {
    if (!messageForm.content) {
      toast({ title: 'Error', description: 'Please enter message content', variant: 'destructive' })
      return
    }

    if (selectedCount === 0) {
      toast({ title: 'Error', description: 'No recipients match your filters', variant: 'destructive' })
      return
    }

    setSending(true)
    try {
      const endpoint = messageForm.channel === 'email' ? '/api/email/bulk' : 
                       messageForm.channel === 'whatsapp' ? '/api/whatsapp/bulk' : '/api/sms/bulk'

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filters: filterForm,
          message: messageForm.content,
          channel: messageForm.channel
        })
      })

      if (res.ok) {
        const data = await res.json()
        toast({ 
          title: 'Success', 
          description: `Bulk message sent to ${data.sent || selectedCount} recipients` 
        })
        setMessageForm({ channel: 'sms', templateId: '', content: '' })
        setCurrentStep(1)
      } else {
        const error = await res.json()
        toast({ title: 'Error', description: error.error || 'Failed to send bulk message', variant: 'destructive' })
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to send bulk message', variant: 'destructive' })
    } finally {
      setSending(false)
    }
  }

  const stages = ['new', 'in_follow_up', 'in_classes', 'in_department', 'in_fellowship', 'established', 'inactive']

  if (loading) {
    return <div className="flex justify-center p-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Send className="h-6 w-6" />
            Bulk Messaging
          </h2>
          <p className="text-muted-foreground">Send messages to multiple recipients at once</p>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center gap-4">
        {[1, 2, 3].map((step) => (
          <div key={step} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
              currentStep >= step ? 'bg-primary text-primary-foreground' : 'bg-muted'
            }`}>
              {step}
            </div>
            <span className={currentStep >= step ? '' : 'text-muted-foreground'}>
              {step === 1 ? 'Filter Recipients' : step === 2 ? 'Compose Message' : 'Review & Send'}
            </span>
            {step < 3 && <div className="w-12 h-px bg-muted" />}
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Step 1: Filters */}
        <Card className={currentStep === 1 ? '' : 'opacity-50'}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filter Recipients
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Stage</Label>
              <Select value={filterForm.stage} onValueChange={(v) => setFilterForm({ ...filterForm, stage: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="All stages" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All stages</SelectItem>
                  {stages.map((stage) => (
                    <SelectItem key={stage} value={stage}>{stage.replace('_', ' ')}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Health Score Range</Label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  placeholder="Min"
                  value={filterForm.healthMin}
                  onChange={(e) => setFilterForm({ ...filterForm, healthMin: e.target.value })}
                />
                <Input
                  type="number"
                  placeholder="Max"
                  value={filterForm.healthMax}
                  onChange={(e) => setFilterForm({ ...filterForm, healthMax: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Contact Requirements</Label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={filterForm.hasPhone}
                    onChange={(e) => setFilterForm({ ...filterForm, hasPhone: e.target.checked })}
                  />
                  Has Phone
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={filterForm.hasEmail}
                    onChange={(e) => setFilterForm({ ...filterForm, hasEmail: e.target.checked })}
                  />
                  Has Email
                </label>
              </div>
            </div>

            <div className="pt-4">
              <div className="p-4 rounded-lg bg-muted">
                <p className="text-sm text-muted-foreground">Selected Recipients</p>
                <p className="text-2xl font-bold">{selectedCount}</p>
              </div>
            </div>

            <Button className="w-full" onClick={() => setCurrentStep(2)} disabled={selectedCount === 0}>
              Next: Compose Message
            </Button>
          </CardContent>
        </Card>

        {/* Step 2: Compose */}
        <Card className={currentStep === 2 ? '' : 'opacity-50'}>
          <CardHeader>
            <CardTitle>Compose Message</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Channel</Label>
              <Select value={messageForm.channel} onValueChange={(v) => setMessageForm({ ...messageForm, channel: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sms">
                    <span className="flex items-center gap-2">
                      <Phone className="h-4 w-4" /> SMS
                    </span>
                  </SelectItem>
                  <SelectItem value="whatsapp">
                    <span className="flex items-center gap-2">
                      <Smartphone className="h-4 w-4" /> WhatsApp
                    </span>
                  </SelectItem>
                  <SelectItem value="email">
                    <span className="flex items-center gap-2">
                      <Mail className="h-4 w-4" /> Email
                    </span>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Use Template</Label>
              <Select value={messageForm.templateId} onValueChange={handleTemplateSelect}>
                <SelectTrigger>
                  <SelectValue placeholder="Select template (optional)" />
                </SelectTrigger>
                <SelectContent>
                  {templates.map((template) => (
                    <SelectItem key={template.id} value={template.id}>{template.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Message</Label>
              <Textarea
                value={messageForm.content}
                onChange={(e) => setMessageForm({ ...messageForm, content: e.target.value })}
                placeholder="Type your message..."
                rows={4}
              />
              {messageForm.channel === 'sms' && (
                <p className="text-xs text-muted-foreground">
                  {messageForm.content.length} chars • {Math.ceil(messageForm.content.length / 160) || 1} SMS per recipient
                </p>
              )}
            </div>

            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setCurrentStep(1)}>Back</Button>
              <Button className="flex-1" onClick={() => setCurrentStep(3)} disabled={!messageForm.content}>
                Next: Review
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Step 3: Review */}
        <Card className={currentStep === 3 ? '' : 'opacity-50'}>
          <CardHeader>
            <CardTitle>Review & Send</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Recipients</span>
                <span className="font-bold">{selectedCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Channel</span>
                <Badge>{messageForm.channel.toUpperCase()}</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Messages</span>
                <span className="font-bold">{estimatedCost.messages}</span>
              </div>
              {messageForm.channel === 'sms' && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Est. Cost</span>
                  <span className="font-bold">₦{estimatedCost.cost.toLocaleString()}</span>
                </div>
              )}
            </div>

            <div className="p-3 rounded-lg bg-muted">
              <p className="text-sm text-muted-foreground mb-1">Message Preview</p>
              <p className="text-sm truncate">{messageForm.content.substring(0, 100)}...</p>
            </div>

            <div className="flex items-center gap-2 p-3 rounded-lg bg-yellow-50 border border-yellow-200">
              <AlertCircle className="h-4 w-4 text-yellow-600" />
              <span className="text-sm text-yellow-700">
                This will send to {selectedCount} recipients
              </span>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setCurrentStep(2)}>Back</Button>
              <Button 
                className="flex-1" 
                onClick={handleSend}
                disabled={sending}
              >
                <Send className="h-4 w-4 mr-2" />
                {sending ? 'Sending...' : 'Send Bulk Message'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
