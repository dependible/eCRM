'use client'

import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from '@/components/ui/select'
import { Plus, Edit, Trash2, Calendar, Users, QrCode, Loader2 } from 'lucide-react'

interface Service {
  id: string
  name: string
  type: string
  date: string
  expectedCount?: number
  actualCount?: number
  qrCode?: string
  _count?: { attendances: number }
}

export function ServiceManager() {
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  const [name, setName] = useState('')
  const [type, setType] = useState('sunday')
  const [date, setDate] = useState('')
  const [expectedCount, setExpectedCount] = useState('')

  const fetchServices = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/services?clientId=client-1')
      const data = await res.json()
      setServices(data.services || [])
    } catch (error) {
      toast.error('Failed to fetch services')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchServices()
  }, [])

  const handleSave = async () => {
    if (!name || !date) {
      toast.error('Name and date are required')
      return
    }

    setSaving(true)
    try {
      const res = await fetch('/api/services', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId: 'client-1',
          name,
          type,
          date,
          expectedCount: expectedCount ? parseInt(expectedCount) : undefined
        })
      })

      if (!res.ok) throw new Error('Failed to save')

      toast.success('Service created')
      setDialogOpen(false)
      setName('')
      setDate('')
      setExpectedCount('')
      fetchServices()
    } catch (error) {
      toast.error('Failed to create service')
    } finally {
      setSaving(false)
    }
  }

  const getTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      sunday: 'bg-blue-100 text-blue-800',
      midweek: 'bg-green-100 text-green-800',
      special: 'bg-purple-100 text-purple-800'
    }
    return colors[type] || 'bg-gray-100 text-gray-800'
  }

  if (loading) {
    return <div className="flex justify-center p-8"><Loader2 className="h-6 w-6 animate-spin" /></div>
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Service Management</CardTitle>
            <CardDescription>Manage church services and attendance</CardDescription>
          </div>
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            New Service
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Service</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Expected</TableHead>
              <TableHead>Actual</TableHead>
              <TableHead>Check-In</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {services.map(service => (
              <TableRow key={service.id}>
                <TableCell className="font-medium">{service.name}</TableCell>
                <TableCell>
                  <Badge className={getTypeBadge(service.type)}>{service.type}</Badge>
                </TableCell>
                <TableCell>{new Date(service.date).toLocaleDateString()}</TableCell>
                <TableCell>{service.expectedCount || '-'}</TableCell>
                <TableCell>
                  <span className={service.actualCount && service.actualCount < (service.expectedCount || 0) ? 'text-red-600' : ''}>
                    {service._count?.attendances || service.actualCount || 0}
                  </span>
                </TableCell>
                <TableCell>
                  <Button variant="outline" size="sm">
                    <QrCode className="h-4 w-4 mr-1" />
                    QR Code
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {services.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                  No services scheduled
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Service</DialogTitle>
            <DialogDescription>
              Schedule a new church service
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label>Service Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Sunday Service" />
            </div>

            <div>
              <Label>Type</Label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sunday">Sunday Service</SelectItem>
                  <SelectItem value="midweek">Midweek Service</SelectItem>
                  <SelectItem value="special">Special Service</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Date & Time</Label>
              <Input type="datetime-local" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>

            <div>
              <Label>Expected Attendance</Label>
              <Input type="number" value={expectedCount} onChange={(e) => setExpectedCount(e.target.value)} placeholder="e.g., 200" />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Create Service
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  )
}
