'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
  MessageSquare, 
  Send, 
  Phone, 
  Mail, 
  Smartphone,
  FileText,
  Users,
  Sparkles,
  Clock
} from 'lucide-react'

interface Template {
  id: string
  name: string
  type: string
  subject?: string | null
  content: string
  variables?: string | null
}

interface Convert {
  id: string
  firstName: string
  lastName: string
  phone?: string | null
  email?: string | null
  healthScore: number
  stage: string
}

export function MessageCenter() {
  const { toast } = useToast()
  const [templates, setTemplates] = useState<Template[]>([])
  const [converts, setConverts] = useState<Convert[]>([])
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  
  const [messageForm, setMessageForm] = useState({
    channel: 'sms',
    recipientType: 'single',
    recipientId: '',
    templateId: '',
    subject: '',
    content: '',
    scheduledAt: ''
  })
  
  const [aiSuggestion, setAiSuggestion] = useState('')

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [templatesRes, convertsRes] = await Promise.all([
        fetch('/api/templates'),
        fetch('/api/converts')
      ])
      const [templatesData, convertsData] = await Promise.all([
        templatesRes.json(),
        convertsRes.json()
      ])
      setTemplates(templatesData.templates || [])
      setConverts(convertsData.converts || [])
    } catch (error) {
      console.error('Failed to fetch data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSend = async () => {
    if (!messageForm.content) {
      toast({ title: 'Error', description: 'Please enter message content', variant: 'destructive' })
      return
    }

    setSending(true)
    try {
      const endpoint = messageForm.channel === 'email' ? '/api/email/send' : 
                       messageForm.channel === 'whatsapp' ? '/api/whatsapp/send' : '/api/sms/send'
      
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: messageForm.recipientId,
          subject: messageForm.subject,
          message: messageForm.content,
          channel: messageForm.channel
        })
      })

      if (res.ok) {
        toast({ title: 'Success', description: 'Message sent successfully!' })
        setMessageForm({ ...messageForm, content: '', subject: '', recipientId: '' })
      } else {
        const error = await res.json()
        toast({ title: 'Error', description: error.error || 'Failed to send message', variant: 'destructive' })
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to send message', variant: 'destructive' })
    } finally {
      setSending(false)
    }
  }

  const handleTemplateSelect = (templateId: string) => {
    const template = templates.find(t => t.id === templateId)
    if (template) {
      setMessageForm({
        ...messageForm,
        templateId,
        content: template.content,
        subject: template.subject || ''
      })
    }
  }

  const handleAiGenerate = async () => {
    if (!messageForm.recipientId) {
      toast({ title: 'Error', description: 'Please select a recipient first', variant: 'destructive' })
      return
    }

    try {
      const res = await fetch('/api/ai/generate-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          convertId: messageForm.recipientId,
          channel: messageForm.channel,
          purpose: 'follow_up'
        })
      })

      if (res.ok) {
        const data = await res.json()
        setAiSuggestion(data.message || '')
        setMessageForm({ ...messageForm, content: data.message || '' })
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to generate message', variant: 'destructive' })
    }
  }

  const insertVariable = (variable: string) => {
    setMessageForm({
      ...messageForm,
      content: messageForm.content + `{{${variable}}}`
    })
  }

  const getChannelIcon = (channel: string) => {
    switch (channel) {
      case 'sms': return <Phone className="h-4 w-4" />
      case 'whatsapp': return <Smartphone className="h-4 w-4" />
      case 'email': return <Mail className="h-4 w-4" />
      default: return <MessageSquare className="h-4 w-4" />
    }
  }

  const availableVariables = ['firstName', 'lastName', 'churchName', 'workerName', 'nextServiceDate']

  if (loading) {
    return <div className="flex justify-center p-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <MessageSquare className="h-6 w-6" />
            Message Center
          </h2>
          <p className="text-muted-foreground">Send SMS, WhatsApp, and Email messages</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Compose Panel */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Compose Message</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs value={messageForm.channel} onValueChange={(v) => setMessageForm({ ...messageForm, channel: v })}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="sms" className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  SMS
                </TabsTrigger>
                <TabsTrigger value="whatsapp" className="flex items-center gap-2">
                  <Smartphone className="h-4 w-4" />
                  WhatsApp
                </TabsTrigger>
                <TabsTrigger value="email" className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  Email
                </TabsTrigger>
              </TabsList>

              <div className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Recipient</Label>
                    <Select value={messageForm.recipientId} onValueChange={(v) => setMessageForm({ ...messageForm, recipientId: v })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select recipient" />
                      </SelectTrigger>
                      <SelectContent>
                        {converts.map((convert) => (
                          <SelectItem key={convert.id} value={convert.id}>
                            {convert.firstName} {convert.lastName}
                            {convert.phone && <span className="text-muted-foreground ml-2">({convert.phone})</span>}
                          </SelectItem>
                        ))}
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
                        {templates.filter(t => t.type === messageForm.channel || t.type === 'all').map((template) => (
                          <SelectItem key={template.id} value={template.id}>
                            {template.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {messageForm.channel === 'email' && (
                  <div className="space-y-2">
                    <Label>Subject</Label>
                    <Input
                      value={messageForm.subject}
                      onChange={(e) => setMessageForm({ ...messageForm, subject: e.target.value })}
                      placeholder="Email subject..."
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Message</Label>
                    <Button variant="outline" size="sm" onClick={handleAiGenerate}>
                      <Sparkles className="h-4 w-4 mr-2" />
                      AI Generate
                    </Button>
                  </div>
                  <Textarea
                    value={messageForm.content}
                    onChange={(e) => setMessageForm({ ...messageForm, content: e.target.value })}
                    placeholder={messageForm.channel === 'sms' ? "Type your SMS message..." : "Type your message..."}
                    rows={6}
                    className={messageForm.channel === 'sms' ? '' : 'min-h-[200px]'}
                  />
                  {messageForm.channel === 'sms' && (
                    <p className="text-xs text-muted-foreground">
                      {messageForm.content.length} characters ({Math.ceil(messageForm.content.length / 160)} SMS)
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label className="text-sm">Insert Variable</Label>
                  <div className="flex flex-wrap gap-2">
                    {availableVariables.map((variable) => (
                      <Button
                        key={variable}
                        variant="outline"
                        size="sm"
                        onClick={() => insertVariable(variable)}
                      >
                        {variable}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4">
                  <div className="flex items-center gap-2">
                    <Input
                      type="datetime-local"
                      value={messageForm.scheduledAt}
                      onChange={(e) => setMessageForm({ ...messageForm, scheduledAt: e.target.value })}
                      className="w-auto"
                    />
                    <span className="text-sm text-muted-foreground">Schedule (optional)</span>
                  </div>
                  <Button onClick={handleSend} disabled={sending || !messageForm.content}>
                    <Send className="h-4 w-4 mr-2" />
                    {sending ? 'Sending...' : 'Send'}
                  </Button>
                </div>
              </div>
            </Tabs>
          </CardContent>
        </Card>

        {/* Stats & Templates */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Stats</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-blue-500" />
                    <span>SMS Recipients</span>
                  </div>
                  <Badge variant="secondary">{converts.filter(c => c.phone).length}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Smartphone className="h-4 w-4 text-green-500" />
                    <span>WhatsApp Recipients</span>
                  </div>
                  <Badge variant="secondary">{converts.filter(c => c.phone).length}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-purple-500" />
                    <span>Email Recipients</span>
                  </div>
                  <Badge variant="secondary">{converts.filter(c => c.email).length}</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Recent Templates
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {templates.slice(0, 5).map((template) => (
                  <div
                    key={template.id}
                    className="p-2 rounded border cursor-pointer hover:bg-muted/50"
                    onClick={() => handleTemplateSelect(template.id)}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-sm">{template.name}</span>
                      <Badge variant="outline" className="text-xs">{template.type}</Badge>
                    </div>
                  </div>
                ))}
                {templates.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">No templates yet</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
