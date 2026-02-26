'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle
} from '@/components/ui/dialog'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select'
import { 
  Clock, CheckCircle, XCircle, User, Phone, Mail, 
  MapPin, MessageSquare, Loader2, UserPlus, AlertTriangle
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface MemberSubmission {
  id: string
  submitterName: string
  submitterPhone?: string | null
  submitterEmail?: string | null
  convertFirstName: string
  convertLastName: string
  convertPhone?: string | null
  convertWhatsapp?: string | null
  convertEmail?: string | null
  convertAddress?: string | null
  convertNotes?: string | null
  status: string
  processedAt?: string | null
  convertId?: string | null
  createdAt: string
}

interface MemberSubmissionQueueProps {
  clientId: string
  status?: string
}

export function MemberSubmissionQueue({ clientId, status }: MemberSubmissionQueueProps) {
  const [submissions, setSubmissions] = useState<MemberSubmission[]>([])
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState<string | null>(null)
  const [selectedSubmission, setSelectedSubmission] = useState<MemberSubmission | null>(null)
  const [showProcessDialog, setShowProcessDialog] = useState(false)
  const [sequences, setSequences] = useState<{ id: string; name: string }[]>([])
  const [selectedSequenceId, setSelectedSequenceId] = useState<string>('')

  const { toast } = useToast()

  const fetchSubmissions = useCallback(async () => {
    try {
      setLoading(true)
      const url = status 
        ? `/api/member-submissions?clientId=${clientId}&status=${status}`
        : `/api/member-submissions?clientId=${clientId}`
      const res = await fetch(url)
      const data = await res.json()
      setSubmissions(data.submissions || [])
    } catch (error) {
      console.error('Failed to fetch submissions:', error)
      toast({ title: 'Error', description: 'Failed to load submissions', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }, [clientId, status, toast])

  const fetchSequences = useCallback(async () => {
    try {
      const res = await fetch(`/api/sequences?clientId=${clientId}`)
      const data = await res.json()
      setSequences(data.sequences?.filter((s: any) => s.isActive) || [])
    } catch (error) {
      console.error('Failed to fetch sequences:', error)
    }
  }, [clientId])

  useEffect(() => {
    fetchSubmissions()
    fetchSequences()
  }, [fetchSubmissions, fetchSequences])

  const processSubmission = async (action: 'approve' | 'reject') => {
    if (!selectedSubmission) return

    try {
      setProcessing(selectedSubmission.id)
      
      const res = await fetch(`/api/member-submissions/${selectedSubmission.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          sequenceId: action === 'approve' ? selectedSequenceId || null : null
        })
      })

      const data = await res.json()

      if (res.ok) {
        toast({ 
          title: 'Success', 
          description: action === 'approve' ? 'Submission approved and convert created' : 'Submission rejected' 
        })
        setShowProcessDialog(false)
        setSelectedSubmission(null)
        setSelectedSequenceId('')
        fetchSubmissions()
      } else {
        throw new Error(data.error || 'Failed to process')
      }
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' })
    } finally {
      setProcessing(null)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />Pending</Badge>
      case 'processed':
        return <Badge variant="default"><CheckCircle className="h-3 w-3 mr-1" />Processed</Badge>
      case 'duplicate':
        return <Badge variant="outline"><AlertTriangle className="h-3 w-3 mr-1" />Duplicate</Badge>
      case 'rejected':
        return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" />Rejected</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (submissions.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <UserPlus className="h-12 w-12 mx-auto mb-4 opacity-50" />
        <p>No submissions {status ? `with status "${status}"` : 'yet'}</p>
      </div>
    )
  }

  return (
    <>
      <ScrollArea className="h-[500px]">
        <div className="space-y-3 pr-4">
          {submissions.map(submission => (
            <Card key={submission.id} className="overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">
                        {submission.convertFirstName} {submission.convertLastName}
                      </span>
                      {getStatusBadge(submission.status)}
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                      {submission.convertPhone && (
                        <span className="flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {submission.convertPhone}
                        </span>
                      )}
                      {submission.convertWhatsapp && (
                        <span className="flex items-center gap-1">
                          <MessageSquare className="h-3 w-3" />
                          WhatsApp
                        </span>
                      )}
                      {submission.convertEmail && (
                        <span className="flex items-center gap-1">
                          <Mail className="h-3 w-3" />
                          {submission.convertEmail}
                        </span>
                      )}
                      {submission.convertAddress && (
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {submission.convertAddress}
                        </span>
                      )}
                    </div>

                    <div className="text-xs text-muted-foreground">
                      Submitted by {submission.submitterName} • {new Date(submission.createdAt).toLocaleDateString()}
                    </div>
                  </div>

                  {submission.status === 'pending' && (
                    <Button 
                      size="sm" 
                      onClick={() => {
                        setSelectedSubmission(submission)
                        setShowProcessDialog(true)
                      }}
                    >
                      Process
                    </Button>
                  )}
                </div>

                {submission.convertNotes && (
                  <div className="mt-3 p-2 bg-muted rounded text-sm">
                    {submission.convertNotes}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </ScrollArea>

      {/* Process Dialog */}
      <Dialog open={showProcessDialog} onOpenChange={(open) => { 
        setShowProcessDialog(open)
        if (!open) setSelectedSubmission(null)
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Process Submission</DialogTitle>
            <DialogDescription>
              Review and process this submission
            </DialogDescription>
          </DialogHeader>
          
          {selectedSubmission && (
            <div className="space-y-4 py-4">
              <div className="p-4 bg-muted rounded-lg space-y-2">
                <h4 className="font-medium">
                  {selectedSubmission.convertFirstName} {selectedSubmission.convertLastName}
                </h4>
                {selectedSubmission.convertPhone && <p className="text-sm">Phone: {selectedSubmission.convertPhone}</p>}
                {selectedSubmission.convertWhatsapp && <p className="text-sm">WhatsApp: {selectedSubmission.convertWhatsapp}</p>}
                {selectedSubmission.convertEmail && <p className="text-sm">Email: {selectedSubmission.convertEmail}</p>}
                {selectedSubmission.convertAddress && <p className="text-sm">Address: {selectedSubmission.convertAddress}</p>}
                {selectedSubmission.convertNotes && (
                  <p className="text-sm text-muted-foreground mt-2">Notes: {selectedSubmission.convertNotes}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Assign to Sequence (Optional)</label>
                <Select value={selectedSequenceId} onValueChange={setSelectedSequenceId}>
                  <SelectTrigger>
                    <SelectValue placeholder="No sequence" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">No Sequence</SelectItem>
                    {sequences.map(s => (
                      <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-2 pt-4">
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => processSubmission('reject')}
                  disabled={processing === selectedSubmission.id}
                >
                  {processing === selectedSubmission.id ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <XCircle className="h-4 w-4 mr-2" />
                  )}
                  Reject
                </Button>
                <Button 
                  className="flex-1"
                  onClick={() => processSubmission('approve')}
                  disabled={processing === selectedSubmission.id}
                >
                  {processing === selectedSubmission.id ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <CheckCircle className="h-4 w-4 mr-2" />
                  )}
                  Approve
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}

export default MemberSubmissionQueue
