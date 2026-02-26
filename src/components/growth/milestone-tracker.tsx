'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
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
  Trophy, 
  Plus, 
  CheckCircle, 
  Star,
  Award,
  Target,
  Sparkles,
  Edit,
  Trash2
} from 'lucide-react'

interface Milestone {
  id: string
  name: string
  category?: string | null
  sequence: number
  description?: string | null
  isActive: boolean
  createdAt: string
  _count?: {
    convertMilestones: number
  }
}

interface ConvertMilestone {
  id: string
  convertId: string
  milestoneId: string
  achievedAt: string
  verifiedBy?: string | null
  notes?: string | null
  status: string
  milestone?: Milestone
  convert?: {
    id: string
    firstName: string
    lastName: string
    healthScore: number
  }
  verifier?: {
    id: string
    name: string
  } | null
}

export function MilestoneTracker() {
  const { toast } = useToast()
  const [milestones, setMilestones] = useState<Milestone[]>([])
  const [convertMilestones, setConvertMilestones] = useState<ConvertMilestone[]>([])
  const [converts, setConverts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showMilestoneDialog, setShowMilestoneDialog] = useState(false)
  const [showAchieveDialog, setShowAchieveDialog] = useState(false)
  const [editingMilestone, setEditingMilestone] = useState<Milestone | null>(null)
  const [selectedMilestone, setSelectedMilestone] = useState<Milestone | null>(null)

  const [formData, setFormData] = useState({
    name: '',
    category: 'salvation',
    sequence: 0,
    description: ''
  })
  const [achieveFormData, setAchieveFormData] = useState({
    convertId: '',
    notes: ''
  })

  useEffect(() => {
    fetchMilestones()
    fetchConverts()
    fetchRecentAchievements()
  }, [])

  const fetchMilestones = async () => {
    try {
      const res = await fetch('/api/milestones')
      const data = await res.json()
      setMilestones(data.milestones || [])
    } catch (error) {
      console.error('Failed to fetch milestones:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchConverts = async () => {
    try {
      const res = await fetch('/api/converts')
      const data = await res.json()
      setConverts(data.converts || [])
    } catch (error) {
      console.error('Failed to fetch converts:', error)
    }
  }

  const fetchRecentAchievements = async () => {
    try {
      const res = await fetch('/api/milestones/achievements')
      if (res.ok) {
        const data = await res.json()
        setConvertMilestones(data.achievements || [])
      }
    } catch (error) {
      console.error('Failed to fetch achievements:', error)
    }
  }

  const handleCreateMilestone = async () => {
    try {
      const res = await fetch('/api/milestones', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      
      if (res.ok) {
        toast({ title: 'Success', description: 'Milestone created successfully' })
        fetchMilestones()
        setShowMilestoneDialog(false)
        resetForm()
      } else {
        const error = await res.json()
        toast({ title: 'Error', description: error.error || 'Failed to create milestone', variant: 'destructive' })
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to create milestone', variant: 'destructive' })
    }
  }

  const handleUpdateMilestone = async () => {
    if (!editingMilestone) return
    
    try {
      const res = await fetch(`/api/milestones/${editingMilestone.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      
      if (res.ok) {
        toast({ title: 'Success', description: 'Milestone updated successfully' })
        fetchMilestones()
        setShowMilestoneDialog(false)
        setEditingMilestone(null)
        resetForm()
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to update milestone', variant: 'destructive' })
    }
  }

  const handleDeleteMilestone = async (id: string) => {
    if (!confirm('Are you sure you want to delete this milestone?')) return
    
    try {
      const res = await fetch(`/api/milestones/${id}`, { method: 'DELETE' })
      if (res.ok) {
        toast({ title: 'Success', description: 'Milestone deleted successfully' })
        fetchMilestones()
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to delete milestone', variant: 'destructive' })
    }
  }

  const handleAchieveMilestone = async () => {
    if (!selectedMilestone || !achieveFormData.convertId) return
    
    try {
      const res = await fetch(`/api/milestones/${selectedMilestone.id}/achieve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(achieveFormData)
      })
      
      if (res.ok) {
        toast({ title: 'Success', description: 'Milestone achieved! 🎉' })
        fetchRecentAchievements()
        setShowAchieveDialog(false)
        setAchieveFormData({ convertId: '', notes: '' })
      } else {
        const error = await res.json()
        toast({ title: 'Error', description: error.error || 'Failed to record milestone', variant: 'destructive' })
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to record milestone', variant: 'destructive' })
    }
  }

  const handleVerifyMilestone = async (achievementId: string, status: 'verified' | 'rejected') => {
    try {
      const res = await fetch(`/api/milestones/achievements/${achievementId}/verify`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      })
      
      if (res.ok) {
        toast({ title: 'Success', description: `Milestone ${status}` })
        fetchRecentAchievements()
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to verify milestone', variant: 'destructive' })
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      category: 'salvation',
      sequence: milestones.length,
      description: ''
    })
  }

  const openEditDialog = (milestone: Milestone) => {
    setEditingMilestone(milestone)
    setFormData({
      name: milestone.name,
      category: milestone.category || 'salvation',
      sequence: milestone.sequence,
      description: milestone.description || ''
    })
    setShowMilestoneDialog(true)
  }

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      salvation: 'bg-yellow-500',
      baptism: 'bg-blue-500',
      membership: 'bg-green-500',
      leadership: 'bg-purple-500',
      service: 'bg-orange-500'
    }
    return colors[category] || 'bg-gray-500'
  }

  const getCategoryIcon = (category: string) => {
    const icons: Record<string, any> = {
      salvation: Star,
      baptism: Award,
      membership: CheckCircle,
      leadership: Trophy,
      service: Target
    }
    const Icon = icons[category] || Trophy
    return <Icon className="h-4 w-4" />
  }

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-yellow-500',
      verified: 'bg-green-500',
      rejected: 'bg-red-500'
    }
    return <Badge className={colors[status] || 'bg-gray-500'}>{status}</Badge>
  }

  const milestonesByCategory = milestones.reduce((acc, m) => {
    const cat = m.category || 'other'
    if (!acc[cat]) acc[cat] = []
    acc[cat].push(m)
    return acc
  }, {} as Record<string, Milestone[]>)

  const categories = [
    { value: 'salvation', label: 'Salvation' },
    { value: 'baptism', label: 'Water Baptism' },
    { value: 'membership', label: 'Church Membership' },
    { value: 'leadership', label: 'Leadership' },
    { value: 'service', label: 'Service/Ministry' }
  ]

  if (loading) {
    return <div className="flex justify-center p-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Trophy className="h-6 w-6" />
            Milestone Tracker
          </h2>
          <p className="text-muted-foreground">Track spiritual milestones and achievements</p>
        </div>
        <Dialog open={showMilestoneDialog} onOpenChange={setShowMilestoneDialog}>
          <DialogTrigger asChild>
            <Button onClick={() => { setEditingMilestone(null); resetForm(); }}>
              <Plus className="h-4 w-4 mr-2" />
              Add Milestone
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingMilestone ? 'Edit Milestone' : 'Create New Milestone'}</DialogTitle>
              <DialogDescription>
                {editingMilestone ? 'Update milestone details' : 'Define a new spiritual milestone'}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Milestone Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Water Baptism"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="sequence">Sequence Order</Label>
                <Input
                  id="sequence"
                  type="number"
                  value={formData.sequence}
                  onChange={(e) => setFormData({ ...formData, sequence: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Brief description..."
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowMilestoneDialog(false)}>Cancel</Button>
              <Button onClick={editingMilestone ? handleUpdateMilestone : handleCreateMilestone}>
                {editingMilestone ? 'Update' : 'Create'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Milestone Definitions</CardTitle>
            <CardDescription>Configure spiritual growth milestones</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(milestonesByCategory).map(([category, categoryMilestones]) => (
                <div key={category}>
                  <h3 className="font-medium mb-2 flex items-center gap-2">
                    {getCategoryIcon(category)}
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </h3>
                  <div className="space-y-2">
                    {categoryMilestones.sort((a, b) => a.sequence - b.sequence).map((milestone) => (
                      <div
                        key={milestone.id}
                        className="p-3 rounded-lg border flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                            {milestone.sequence}
                          </div>
                          <div>
                            <p className="font-medium">{milestone.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {milestone._count?.convertMilestones || 0} achieved
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className={getCategoryColor(milestone.category || '')}>
                            {milestone.category}
                          </Badge>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEditDialog(milestone)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteMilestone(milestone.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              {milestones.length === 0 && (
                <p className="text-center text-muted-foreground py-8">No milestones defined. Create your first milestone!</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5" />
              Record Achievement
            </CardTitle>
            <CardDescription>Mark a convert's milestone achievement</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Select Milestone</Label>
                <div className="grid grid-cols-2 gap-2">
                  {milestones.map((milestone) => (
                    <Button
                      key={milestone.id}
                      variant={selectedMilestone?.id === milestone.id ? 'default' : 'outline'}
                      className="justify-start"
                      onClick={() => setSelectedMilestone(milestone)}
                    >
                      {getCategoryIcon(milestone.category || '')}
                      <span className="ml-2">{milestone.name}</span>
                    </Button>
                  ))}
                </div>
              </div>

              <Dialog open={showAchieveDialog} onOpenChange={setShowAchieveDialog}>
                <DialogTrigger asChild>
                  <Button disabled={!selectedMilestone} className="w-full">
                    <Plus className="h-4 w-4 mr-2" />
                    Record Achievement for Convert
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Record Milestone Achievement</DialogTitle>
                    <DialogDescription>
                      Mark that a convert has achieved: {selectedMilestone?.name}
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label>Select Convert</Label>
                      <Select value={achieveFormData.convertId} onValueChange={(v) => setAchieveFormData({ ...achieveFormData, convertId: v })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Choose a convert" />
                        </SelectTrigger>
                        <SelectContent>
                          {converts.map((convert) => (
                            <SelectItem key={convert.id} value={convert.id}>
                              {convert.firstName} {convert.lastName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Notes (Optional)</Label>
                      <Input
                        value={achieveFormData.notes}
                        onChange={(e) => setAchieveFormData({ ...achieveFormData, notes: e.target.value })}
                        placeholder="Any additional notes..."
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setShowAchieveDialog(false)}>Cancel</Button>
                    <Button onClick={handleAchieveMilestone}>Record Achievement</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Achievements</CardTitle>
          <CardDescription>Pending verifications and recent milestones</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {convertMilestones.slice(0, 10).map((cm) => (
              <div
                key={cm.id}
                className="p-3 rounded-lg border flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white ${getCategoryColor(cm.milestone?.category || '')}`}>
                    {getCategoryIcon(cm.milestone?.category || '')}
                  </div>
                  <div>
                    <p className="font-medium">
                      {cm.convert?.firstName} {cm.convert?.lastName}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {cm.milestone?.name} • {new Date(cm.achievedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {getStatusBadge(cm.status)}
                  {cm.status === 'pending' && (
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleVerifyMilestone(cm.id, 'verified')}
                      >
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleVerifyMilestone(cm.id, 'rejected')}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {convertMilestones.length === 0 && (
              <p className="text-center text-muted-foreground py-8">No achievements recorded yet.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
