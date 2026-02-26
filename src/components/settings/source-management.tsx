'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Plus, Edit, Trash2, Loader2 } from 'lucide-react'

interface Source {
  id: string
  name: string
  description?: string | null
  color: string
  isActive: boolean
  _count?: { converts: number }
}

export function SourceManagement() {
  const [sources, setSources] = useState<Source[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingSource, setEditingSource] = useState<Source | null>(null)
  const [saving, setSaving] = useState(false)
  
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [color, setColor] = useState('#3B82F6')

  const fetchSources = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/sources')
      const data = await res.json()
      setSources(data.sources || [])
    } catch (error) {
      toast.error('Failed to load sources')
    } finally {
      setLoading(false)
    }
  }

  useState(() => {
    fetchSources()
  })

  const handleOpenDialog = (source?: Source) => {
    if (source) {
      setEditingSource(source)
      setName(source.name)
      setDescription(source.description || '')
      setColor(source.color)
    } else {
      setEditingSource(null)
      setName('')
      setDescription('')
      setColor('#3B82F6')
    }
    setDialogOpen(true)
  }

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error('Name is required')
      return
    }

    setSaving(true)
    try {
      const url = editingSource ? `/api/sources/${editingSource.id}` : '/api/sources'
      const method = editingSource ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description, color })
      })

      if (!res.ok) throw new Error('Failed to save')

      toast.success(editingSource ? 'Source updated' : 'Source created')
      setDialogOpen(false)
      fetchSources()
    } catch (error) {
      toast.error('Failed to save source')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure? This will not delete associated converts.')) return

    try {
      const res = await fetch(`/api/sources/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete')
      toast.success('Source deleted')
      fetchSources()
    } catch (error) {
      toast.error('Failed to delete source')
    }
  }

  if (loading) {
    return <div className="flex justify-center p-8"><Loader2 className="h-6 w-6 animate-spin" /></div>
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Convert Sources</CardTitle>
            <CardDescription>Manage how converts come to your church</CardDescription>
          </div>
          <Button onClick={() => handleOpenDialog()}>
            <Plus className="h-4 w-4 mr-2" />
            Add Source
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Converts</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sources.map(source => (
              <TableRow key={source.id}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: source.color }} />
                    {source.name}
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground">{source.description || '-'}</TableCell>
                <TableCell>{source._count?.converts || 0}</TableCell>
                <TableCell>
                  <Badge variant={source.isActive ? 'default' : 'secondary'}>
                    {source.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="sm" onClick={() => handleOpenDialog(source)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(source.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {sources.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                  No sources found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingSource ? 'Edit Source' : 'Add Source'}</DialogTitle>
            <DialogDescription>
              {editingSource ? 'Update the source details' : 'Create a new convert source'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="name">Name *</Label>
              <Input id="name" value={name} onChange={e => setName(e.target.value)} placeholder="e.g., Sunday Service" />
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <Input id="description" value={description} onChange={e => setDescription(e.target.value)} placeholder="Optional description" />
            </div>
            <div>
              <Label htmlFor="color">Color</Label>
              <div className="flex gap-2">
                <Input id="color" type="color" value={color} onChange={e => setColor(e.target.value)} className="w-16" />
                <Input value={color} onChange={e => setColor(e.target.value)} className="flex-1" />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {editingSource ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  )
}
