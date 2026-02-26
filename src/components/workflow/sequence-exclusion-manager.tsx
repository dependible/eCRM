'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from '@/components/ui/table'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter
} from '@/components/ui/dialog'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select'
import { 
  AlertCircle, UserCheck, Book, ArrowRight, Loader2, Search,
  Phone, Mail, MessageSquare, MapPin, Calendar, Zap, RotateCcw,
  Filter, MoreHorizontal, Eye
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { format } from 'date-fns'

interface ExcludedConvert {
  id: string
  firstName: string
  lastName: string
  phone?: string | null
  whatsapp?: string | null
  email?: string | null
  address?: string | null
  excludedFromSequence: boolean
  exclusionReason?: string | null
  source?: { id: string; name: string } | null
  batch?: { id: string; name: string; eventType: string; eventDate: string } | null
  stage: string
  healthScore: number
  assignedWorker?: { id: string; name: string } | null
  createdAt: string
  sequenceEnrollments: Array<{
    id: string
    status: string
    sequence: { id: string; name: string }
  }>
}

interface Playbook {
  id: string
  name: string
  category: string
  steps: Array<{ id: string; order: number; title: string }>
}

interface SequenceExclusionManagerProps {
  clientId: string
}

const EXCLUSION_REASONS = [
  { value: 'non_english', label: 'Non-English Speaker', description: 'Requires native language follow-up' },
  { value: 'vip', label: 'VIP/High-Profile', description: 'Requires personal pastor attention' },
  { value: 'special_needs', label: 'Special Needs', description: 'Requires specialized approach' },
  { value: 'location', label: 'Remote Location', description: 'Outside normal service area' },
  { value: 'family_connection', label: 'Family Connection', description: 'Connected to existing member' },
  { value: 'counseling', label: 'Needs Counseling', description: 'Requires professional counseling' },
  { value: 'other', label: 'Other', description: 'Custom reason' },
]

export function SequenceExclusionManager({ clientId }: SequenceExclusionManagerProps) {
  const [excludedConverts, setExcludedConverts] = useState<ExcludedConvert[]>([])
  const [playbooks, setPlaybooks] = useState<Playbook[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedConvert, setSelectedConvert] = useState<ExcludedConvert | null>(null)
  const [showDetailDialog, setShowDetailDialog] = useState(false)
  const [showReassignDialog, setShowReassignDialog] = useState(false)
  const [selectedPlaybookId, setSelectedPlaybookId] = useState<string>('')
  const [reassigning, setReassigning] = useState(false)

  const { toast } = useToast()

  const fetchData = useCallback(async () => {
    try {
      setLoading(true)
      
      // Fetch excluded converts
      const convertsRes = await fetch(`/api/converts?clientId=${clientId}&excludedFromSequence=true`)
      const convertsData = await convertsRes.json()
      
      // Fetch playbooks for reassignment
      const playbooksRes = await fetch(`/api/playbooks?clientId=${clientId}`)
      const playbooksData = await playbooksRes.json()
      
      setExcludedConverts(convertsData.converts?.filter((c: ExcludedConvert) => c.excludedFromSequence) || [])
      setPlaybooks(playbooksData.playbooks || [])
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

  const handleReassignToPlaybook = async () => {
    if (!selectedConvert || !selectedPlaybookId) return
    
    try {
      setReassigning(true)
      
      const res = await fetch(`/api/playbooks/executions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId,
          playbookId: selectedPlaybookId,
          convertId: selectedConvert.id
        })
      })
      
      if (res.ok) {
        toast({ 
          title: 'Success', 
          description: `Assigned ${selectedConvert.firstName} to playbook` 
        })
        setShowReassignDialog(false)
        setSelectedConvert(null)
        setSelectedPlaybookId('')
        fetchData()
      } else {
        throw new Error('Failed to assign playbook')
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to assign playbook', variant: 'destructive' })
    } finally {
      setReassigning(false)
    }
  }

  const handleReenableSequence = async (convert: ExcludedConvert) => {
    try {
      const res = await fetch(`/api/converts/${convert.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          excludedFromSequence: false,
          exclusionReason: null
        })
      })
      
      if (res.ok) {
        toast({ 
          title: 'Success', 
          description: `${convert.firstName} re-enabled for automated sequences` 
        })
        fetchData()
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to re-enable sequence', variant: 'destructive' })
    }
  }

  const filteredConverts = excludedConverts.filter(c => 
    `${c.firstName} ${c.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.phone?.includes(searchQuery) ||
    c.email?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const getExclusionReasonLabel = (reason?: string | null) => {
    if (!reason) return 'No reason specified'
    const found = EXCLUSION_REASONS.find(r => r.value === reason || reason.includes(r.value))
    return found ? found.label : reason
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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <AlertCircle className="h-6 w-6 text-amber-600" />
            Sequence Exclusions
          </h2>
          <p className="text-muted-foreground">
            Converts removed from automated sequences for manual handling
          </p>
        </div>
        <Badge variant="secondary" className="text-sm py-1 px-3">
          {excludedConverts.length} converts
        </Badge>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-amber-600" />
              <div>
                <p className="text-2xl font-bold">{excludedConverts.length}</p>
                <p className="text-xs text-muted-foreground">Total Excluded</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <UserCheck className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">
                  {excludedConverts.filter(c => c.assignedWorker).length}
                </p>
                <p className="text-xs text-muted-foreground">Assigned to Worker</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Book className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-2xl font-bold">
                  {excludedConverts.filter(c => c.sequenceEnrollments?.length > 0).length}
                </p>
                <p className="text-xs text-muted-foreground">On Playbook</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-2xl font-bold">
                  {excludedConverts.filter(c => !c.assignedWorker && (!c.sequenceEnrollments || c.sequenceEnrollments.length === 0)).length}
                </p>
                <p className="text-xs text-muted-foreground">Needs Assignment</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, phone, or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button variant="outline" className="flex items-center gap-2">
              <Filter className="h-4 w-4" />
              Filter
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Converts List */}
      {filteredConverts.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <AlertCircle className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h3 className="text-lg font-medium mb-2">No Excluded Converts</h3>
            <p className="text-muted-foreground">
              {searchQuery ? 'No matches found for your search' : 'All converts are enrolled in automated sequences'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Convert</TableHead>
                <TableHead>Exclusion Reason</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Assigned Worker</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredConverts.map(convert => (
                <TableRow key={convert.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center font-medium">
                        {convert.firstName[0]}{convert.lastName[0]}
                      </div>
                      <div>
                        <p className="font-medium">{convert.firstName} {convert.lastName}</p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          {convert.phone && (
                            <span className="flex items-center gap-1">
                              <Phone className="h-3 w-3" />
                              {convert.phone}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="bg-amber-50 text-amber-800 border-amber-200">
                      {getExclusionReasonLabel(convert.exclusionReason)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <p>{convert.source?.name || 'Unknown'}</p>
                      {convert.batch && (
                        <p className="text-xs text-muted-foreground">
                          {convert.batch.eventType} - {format(new Date(convert.batch.eventDate), 'MMM d, yyyy')}
                        </p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {convert.assignedWorker ? (
                      <span className="text-sm">{convert.assignedWorker.name}</span>
                    ) : (
                      <span className="text-sm text-muted-foreground">Unassigned</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <Badge variant={convert.stage === 'new' ? 'default' : 'secondary'} className="text-xs">
                        {convert.stage.replace('_', ' ')}
                      </Badge>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        Health: <span className={convert.healthScore < 50 ? 'text-red-600 font-medium' : ''}>{convert.healthScore}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedConvert(convert)
                          setShowDetailDialog(true)
                        }}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedConvert(convert)
                          setShowReassignDialog(true)
                        }}
                      >
                        <Book className="h-4 w-4 mr-1" />
                        Assign Playbook
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleReenableSequence(convert)}
                      >
                        <RotateCcw className="h-4 w-4 mr-1" />
                        Re-enable
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {/* Detail Dialog */}
      <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Convert Details</DialogTitle>
            <DialogDescription>Exclusion information and status</DialogDescription>
          </DialogHeader>
          
          {selectedConvert && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Name</Label>
                  <p className="font-medium">{selectedConvert.firstName} {selectedConvert.lastName}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Stage</Label>
                  <p className="font-medium capitalize">{selectedConvert.stage.replace('_', ' ')}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Phone</Label>
                  <p>{selectedConvert.phone || 'N/A'}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">WhatsApp</Label>
                  <p>{selectedConvert.whatsapp || 'N/A'}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Email</Label>
                  <p>{selectedConvert.email || 'N/A'}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Health Score</Label>
                  <p className={selectedConvert.healthScore < 50 ? 'text-red-600 font-medium' : ''}>
                    {selectedConvert.healthScore}/100
                  </p>
                </div>
              </div>
              
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                <h4 className="font-medium text-amber-800 mb-2">Exclusion Details</h4>
                <div className="space-y-2">
                  <div>
                    <span className="text-sm text-amber-700">Reason: </span>
                    <span className="font-medium">{getExclusionReasonLabel(selectedConvert.exclusionReason)}</span>
                  </div>
                  <div>
                    <span className="text-sm text-amber-700">Created: </span>
                    <span>{format(new Date(selectedConvert.createdAt), 'PPP')}</span>
                  </div>
                </div>
              </div>
              
              <div>
                <Label className="text-muted-foreground">Source</Label>
                <p>{selectedConvert.source?.name || 'Unknown'}</p>
                {selectedConvert.batch && (
                  <p className="text-sm text-muted-foreground">
                    Event: {selectedConvert.batch.eventType} on {format(new Date(selectedConvert.batch.eventDate), 'PPP')}
                  </p>
                )}
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDetailDialog(false)}>
              Close
            </Button>
            <Button onClick={() => {
              setShowDetailDialog(false)
              setShowReassignDialog(true)
            }}>
              <Book className="h-4 w-4 mr-2" />
              Assign Playbook
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reassign Dialog */}
      <Dialog open={showReassignDialog} onOpenChange={setShowReassignDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign to Playbook</DialogTitle>
            <DialogDescription>
              Choose a playbook for manual follow-up
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="p-3 bg-muted rounded-lg">
              <p className="font-medium">{selectedConvert?.firstName} {selectedConvert?.lastName}</p>
              <p className="text-sm text-muted-foreground">
                Exclusion reason: {getExclusionReasonLabel(selectedConvert?.exclusionReason)}
              </p>
            </div>
            
            <div className="space-y-2">
              <Label>Select Playbook</Label>
              <Select value={selectedPlaybookId} onValueChange={setSelectedPlaybookId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a playbook..." />
                </SelectTrigger>
                <SelectContent>
                  {playbooks.map(playbook => (
                    <SelectItem key={playbook.id} value={playbook.id}>
                      <div className="flex items-center gap-2">
                        <Book className="h-4 w-4" />
                        <span>{playbook.name}</span>
                        <span className="text-xs text-muted-foreground">({playbook.steps?.length || 0} steps)</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {selectedPlaybookId && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm text-green-800">
                  This will create a playbook execution task for the assigned worker to follow the steps manually.
                </p>
              </div>
            )}
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowReassignDialog(false)
              setSelectedPlaybookId('')
            }}>
              Cancel
            </Button>
            <Button onClick={handleReassignToPlaybook} disabled={!selectedPlaybookId || reassigning}>
              {reassigning ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <ArrowRight className="h-4 w-4 mr-2" />
              )}
              Assign Playbook
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default SequenceExclusionManager
