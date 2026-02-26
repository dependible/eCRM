'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger 
} from '@/components/ui/dialog'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select'
import { 
  Users, Plus, Trash2, Upload, Calendar, MapPin, 
  Loader2, RefreshCw, Send, CheckCircle, Clock,
  UserPlus, Phone, Mail, MessageSquare, Zap
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface Sequence {
  id: string
  name: string
  isActive: boolean
}

interface ConvertInput {
  id: string
  firstName: string
  lastName: string
  phone: string
  whatsapp: string
  email: string
  address: string
  notes: string
  excludeFromSequence: boolean
  exclusionReason: string
}

interface BatchHistory {
  id: string
  name: string
  eventType: string
  eventDate: string
  totalConverts: number
  status: string
  sequence?: { id: string; name: string } | null
}

interface BulkConvertEntryProps {
  clientId: string
}

const EVENT_TYPES = [
  { value: 'sunday_service', label: 'Sunday Service' },
  { value: 'midweek_service', label: 'Midweek Service' },
  { value: 'crusade', label: 'Crusade' },
  { value: 'outreach', label: 'Outreach' },
  { value: 'special_event', label: 'Special Event' },
  { value: 'revival', label: 'Revival' },
  { value: 'conference', label: 'Conference' },
]

export function BulkConvertEntry({ clientId }: BulkConvertEntryProps) {
  const [sequences, setSequences] = useState<Sequence[]>([])
  const [batchHistory, setBatchHistory] = useState<BatchHistory[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  
  const [eventName, setEventName] = useState('')
  const [eventType, setEventType] = useState('sunday_service')
  const [eventDate, setEventDate] = useState(new Date().toISOString().split('T')[0])
  const [eventLocation, setEventLocation] = useState('')
  const [selectedSequenceId, setSelectedSequenceId] = useState<string>('')
  const [converts, setConverts] = useState<ConvertInput[]>([
    { id: '1', firstName: '', lastName: '', phone: '', whatsapp: '', email: '', address: '', notes: '', excludeFromSequence: false, exclusionReason: '' }
  ])

  const { toast } = useToast()

  const fetchData = useCallback(async () => {
    try {
      setLoading(true)
      const [sequencesRes, batchesRes] = await Promise.all([
        fetch(`/api/sequences?clientId=${clientId}`),
        fetch(`/api/batches?clientId=${clientId}`)
      ])

      const sequencesData = await sequencesRes.json()
      const batchesData = await batchesRes.json()

      setSequences(sequencesData.sequences?.filter((s: Sequence) => s.isActive) || [])
      setBatchHistory(batchesData.batches || [])
    } catch (error) {
      console.error('Failed to fetch data:', error)
      toast({ title: 'Error', description: 'Failed to load data', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }, [clientId, toast])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const addConvert = () => {
    setConverts(prev => [...prev, { 
      id: Date.now().toString(), firstName: '', lastName: '', phone: '', 
      whatsapp: '', email: '', address: '', notes: '', excludeFromSequence: false, exclusionReason: '' 
    }])
  }

  const removeConvert = (id: string) => {
    if (converts.length > 1) {
      setConverts(prev => prev.filter(c => c.id !== id))
    }
  }

  const updateConvert = (id: string, field: keyof ConvertInput, value: string | boolean) => {
    setConverts(prev => prev.map(c => c.id === id ? { ...c, [field]: value } : c))
  }

  const parseCSV = (text: string) => {
    const lines = text.trim().split('\n')
    if (lines.length < 2) return

    const headers = lines[0].toLowerCase().split(',').map(h => h.trim())
    const newConverts: ConvertInput[] = []

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim())
      const convert: ConvertInput = {
        id: `${Date.now()}-${i}`, firstName: '', lastName: '', phone: '', 
        whatsapp: '', email: '', address: '', notes: '', excludeFromSequence: false, exclusionReason: ''
      }

      headers.forEach((header, index) => {
        const value = values[index] || ''
        if (header.includes('first')) convert.firstName = value
        if (header.includes('last')) convert.lastName = value
        if (header.includes('phone')) convert.phone = value
        if (header.includes('whatsapp')) convert.whatsapp = value
        if (header.includes('email')) convert.email = value
        if (header.includes('address')) convert.address = value
        if (header.includes('note')) convert.notes = value
      })

      if (convert.firstName || convert.lastName || convert.phone) {
        newConverts.push(convert)
      }
    }

    if (newConverts.length > 0) {
      setConverts(newConverts)
      toast({ title: 'Success', description: `Imported ${newConverts.length} converts` })
    }
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (event) => {
      const text = event.target?.result as string
      parseCSV(text)
    }
    reader.readAsText(file)
  }

  const handleSubmit = async () => {
    const validConverts = converts.filter(c => c.firstName.trim() || c.lastName.trim())
    if (validConverts.length === 0) {
      toast({ title: 'Error', description: 'Add at least one convert', variant: 'destructive' })
      return
    }

    try {
      setSubmitting(true)
      
      const response = await fetch('/api/batches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId,
          name: eventName || `${eventType.replace('_', ' ')} - ${eventDate}`,
          eventType,
          eventDate,
          location: eventLocation,
          sequenceId: selectedSequenceId && selectedSequenceId !== 'none' ? selectedSequenceId : null,
          converts: validConverts.map(c => ({
            firstName: c.firstName.trim(),
            lastName: c.lastName.trim(),
            phone: c.phone.trim() || null,
            whatsapp: c.whatsapp.trim() || null,
            email: c.email.trim() || null,
            address: c.address.trim() || null,
            notes: c.notes.trim() || null,
            // Include exclusion data
            excludeFromSequence: c.excludeFromSequence,
            exclusionReason: c.exclusionReason.trim() || null
          }))
        })
      })

      if (response.ok) {
        toast({ title: 'Success', description: `Added ${validConverts.length} converts` })
        setEventName('')
        setEventLocation('')
        setSelectedSequenceId('')
        setConverts([{ id: '1', firstName: '', lastName: '', phone: '', whatsapp: '', email: '', address: '', notes: '', excludeFromSequence: false, exclusionReason: '' }])
        fetchData()
      } else {
        throw new Error('Failed to create batch')
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to submit', variant: 'destructive' })
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6 flex justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Tabs defaultValue="entry">
        <TabsList>
          <TabsTrigger value="entry"><UserPlus className="h-4 w-4 mr-2" />New Entry</TabsTrigger>
          <TabsTrigger value="history"><Calendar className="h-4 w-4 mr-2" />History</TabsTrigger>
        </TabsList>

        <TabsContent value="entry">
          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Calendar className="h-5 w-5" />Event Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Event Type</Label>
                  <Select value={eventType} onValueChange={setEventType}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {EVENT_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Event Name (Optional)</Label>
                  <Input value={eventName} onChange={e => setEventName(e.target.value)} placeholder="Easter Sunday Service" />
                </div>
                <div className="space-y-2">
                  <Label>Date</Label>
                  <Input type="date" value={eventDate} onChange={e => setEventDate(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Location</Label>
                  <Input value={eventLocation} onChange={e => setEventLocation(e.target.value)} placeholder="Main Auditorium" />
                </div>
                <div className="space-y-2">
                  <Label>Auto-Assign Sequence</Label>
                  <Select value={selectedSequenceId} onValueChange={setSelectedSequenceId}>
                    <SelectTrigger><SelectValue placeholder="Select sequence" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No Sequence</SelectItem>
                      {sequences.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  {selectedSequenceId && selectedSequenceId !== 'none' && <p className="text-xs text-muted-foreground">All converts will be enrolled automatically</p>}
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2"><Users className="h-5 w-5" />Converts ({converts.filter(c => c.firstName || c.lastName).length})</CardTitle>
                  <div className="flex gap-2">
                    <Dialog>
                      <DialogTrigger asChild><Button size="sm" variant="outline"><Upload className="h-4 w-4 mr-2" />CSV</Button></DialogTrigger>
                      <DialogContent>
                        <DialogHeader><DialogTitle>Import CSV</DialogTitle><DialogDescription>Columns: FirstName, LastName, Phone, WhatsApp, Email, Address</DialogDescription></DialogHeader>
                        <div className="py-4"><Input type="file" accept=".csv" onChange={handleFileUpload} /></div>
                      </DialogContent>
                    </Dialog>
                    <Button size="sm" onClick={addConvert}><Plus className="h-4 w-4 mr-2" />Add</Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[400px] pr-4">
                  <div className="space-y-4">
                    {converts.map((convert, index) => (
                      <div key={convert.id} className="p-4 border rounded-lg space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-muted-foreground">#{index + 1}</span>
                          {converts.length > 1 && <Button size="sm" variant="ghost" onClick={() => removeConvert(convert.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>}
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div><Label className="text-xs">First Name</Label><Input value={convert.firstName} onChange={e => updateConvert(convert.id, 'firstName', e.target.value)} /></div>
                          <div><Label className="text-xs">Last Name</Label><Input value={convert.lastName} onChange={e => updateConvert(convert.id, 'lastName', e.target.value)} /></div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div><Label className="text-xs"><Phone className="h-3 w-3 inline mr-1" />Phone</Label><Input value={convert.phone} onChange={e => updateConvert(convert.id, 'phone', e.target.value)} /></div>
                          <div><Label className="text-xs"><MessageSquare className="h-3 w-3 inline mr-1" />WhatsApp</Label><Input value={convert.whatsapp} onChange={e => updateConvert(convert.id, 'whatsapp', e.target.value)} /></div>
                        </div>
                        <div><Label className="text-xs"><Mail className="h-3 w-3 inline mr-1" />Email</Label><Input type="email" value={convert.email} onChange={e => updateConvert(convert.id, 'email', e.target.value)} /></div>
                        <div><Label className="text-xs"><MapPin className="h-3 w-3 inline mr-1" />Address</Label><Input value={convert.address} onChange={e => updateConvert(convert.id, 'address', e.target.value)} /></div>
                        
                        {selectedSequenceId && selectedSequenceId !== 'none' && (
                          <div className="pt-2 border-t">
                            <div className="flex items-center gap-2">
                              <Checkbox id={`ex-${convert.id}`} checked={convert.excludeFromSequence} onCheckedChange={(c) => updateConvert(convert.id, 'excludeFromSequence', c === true)} />
                              <Label htmlFor={`ex-${convert.id}`} className="text-xs">Exclude from sequence (manual handling)</Label>
                            </div>
                            {convert.excludeFromSequence && <Input className="mt-2 text-xs" value={convert.exclusionReason} onChange={e => updateConvert(convert.id, 'exclusionReason', e.target.value)} placeholder="Reason: e.g., Non-English speaker" />}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </ScrollArea>
                <div className="flex justify-end mt-4 pt-4 border-t">
                  <Button onClick={handleSubmit} disabled={submitting}>
                    {submitting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Send className="h-4 w-4 mr-2" />}
                    Submit {converts.filter(c => c.firstName || c.lastName).length} Converts
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="history">
          <Card>
            <CardHeader><CardTitle>Batch History</CardTitle></CardHeader>
            <CardContent>
              {batchHistory.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground"><Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" /><p>No entries yet</p></div>
              ) : (
                <div className="space-y-4">
                  {batchHistory.map(batch => (
                    <div key={batch.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="p-2 rounded-lg bg-primary/10"><Users className="h-5 w-5 text-primary" /></div>
                        <div>
                          <p className="font-medium">{batch.name}</p>
                          <p className="text-xs text-muted-foreground">{batch.totalConverts} converts • {new Date(batch.eventDate).toLocaleDateString()}</p>
                          {batch.sequence && <p className="text-xs text-amber-600 flex items-center gap-1"><Zap className="h-3 w-3" />{batch.sequence.name}</p>}
                        </div>
                      </div>
                      <Badge variant={batch.status === 'completed' ? 'default' : 'secondary'}>
                        {batch.status === 'completed' ? <CheckCircle className="h-3 w-3 mr-1" /> : <Clock className="h-3 w-3 mr-1" />}
                        {batch.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
