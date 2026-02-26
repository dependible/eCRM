'use client'

import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { X, Loader2 } from 'lucide-react'
import type { ConvertStage } from '@prisma/client'

const convertSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  phone: z.string().optional(),
  gender: z.enum(['male', 'female', 'other', '']).optional(),
  dateOfBirth: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  sourceId: z.string().optional(),
  stage: z.string().optional(),
  notes: z.string().optional()
})

type ConvertForm = z.infer<typeof convertSchema>

interface Source {
  id: string
  name: string
  color: string
}

interface Convert {
  id: string
  firstName: string
  lastName: string
  email?: string | null
  phone?: string | null
  gender?: string | null
  dateOfBirth?: string | null
  address?: string | null
  city?: string | null
  sourceId?: string | null
  stage: string
  notes?: string | null
}

interface ConvertFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  convert?: Convert | null
  sources: Source[]
  onSuccess: () => void
}

const STAGES = [
  { value: 'new', label: 'New' },
  { value: 'in_follow_up', label: 'In Follow-Up' },
  { value: 'in_classes', label: 'In Classes' },
  { value: 'in_department', label: 'In Department' },
  { value: 'in_fellowship', label: 'In Fellowship' },
  { value: 'established', label: 'Established' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'transferred', label: 'Transferred' }
]

export function ConvertForm({ open, onOpenChange, convert, sources, onSuccess }: ConvertFormProps) {
  const [loading, setLoading] = useState(false)
  const isEditing = !!convert

  const form = useForm<ConvertForm>({
    resolver: zodResolver(convertSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      gender: '' as any,
      dateOfBirth: '',
      address: '',
      city: '',
      sourceId: '',
      stage: 'new',
      notes: ''
    }
  })

  useEffect(() => {
    if (convert) {
      form.reset({
        firstName: convert.firstName,
        lastName: convert.lastName,
        email: convert.email || '',
        phone: convert.phone || '',
        gender: (convert.gender as any) || '',
        dateOfBirth: convert.dateOfBirth || '',
        address: convert.address || '',
        city: convert.city || '',
        sourceId: convert.sourceId || '',
        stage: convert.stage,
        notes: convert.notes || ''
      })
    } else {
      form.reset({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        gender: '' as any,
        dateOfBirth: '',
        address: '',
        city: '',
        sourceId: '',
        stage: 'new',
        notes: ''
      })
    }
  }, [convert, form])

  const onSubmit = async (data: ConvertForm) => {
    setLoading(true)
    try {
      const url = isEditing ? `/api/converts/${convert.id}` : '/api/converts'
      const method = isEditing ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          email: data.email || null,
          phone: data.phone || null,
          gender: data.gender || null,
          dateOfBirth: data.dateOfBirth || null,
          address: data.address || null,
          city: data.city || null,
          sourceId: data.sourceId || null,
          notes: data.notes || null
        })
      })

      if (!res.ok) throw new Error('Failed to save convert')

      toast.success(isEditing ? 'Convert updated successfully' : 'Convert created successfully')
      onSuccess()
      onOpenChange(false)
    } catch (error) {
      toast.error('Failed to save convert')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Convert' : 'Add New Convert'}</DialogTitle>
          <DialogDescription>
            {isEditing ? 'Update the convert information below.' : 'Fill in the details for the new convert.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="firstName">First Name *</Label>
              <Input id="firstName" {...form.register('firstName')} />
              {form.formState.errors.firstName && (
                <p className="text-sm text-destructive mt-1">{form.formState.errors.firstName.message}</p>
              )}
            </div>
            <div>
              <Label htmlFor="lastName">Last Name *</Label>
              <Input id="lastName" {...form.register('lastName')} />
              {form.formState.errors.lastName && (
                <p className="text-sm text-destructive mt-1">{form.formState.errors.lastName.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" {...form.register('email')} />
              {form.formState.errors.email && (
                <p className="text-sm text-destructive mt-1">{form.formState.errors.email.message}</p>
              )}
            </div>
            <div>
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" {...form.register('phone')} placeholder="+234 ..." />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label htmlFor="gender">Gender</Label>
              <Select value={form.watch('gender')} onValueChange={(v) => form.setValue('gender', v as any)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="dateOfBirth">Date of Birth</Label>
              <Input id="dateOfBirth" type="date" {...form.register('dateOfBirth')} />
            </div>
            <div>
              <Label htmlFor="city">City</Label>
              <Input id="city" {...form.register('city')} />
            </div>
          </div>

          <div>
            <Label htmlFor="address">Address</Label>
            <Input id="address" {...form.register('address')} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="sourceId">Source</Label>
              <Select value={form.watch('sourceId') || ''} onValueChange={(v) => form.setValue('sourceId', v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select source" />
                </SelectTrigger>
                <SelectContent>
                  {sources.map(source => (
                    <SelectItem key={source.id} value={source.id}>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: source.color }} />
                        {source.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="stage">Stage</Label>
              <Select value={form.watch('stage') || 'new'} onValueChange={(v) => form.setValue('stage', v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select stage" />
                </SelectTrigger>
                <SelectContent>
                  {STAGES.map(stage => (
                    <SelectItem key={stage.value} value={stage.value}>{stage.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" {...form.register('notes')} rows={3} />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEditing ? 'Update' : 'Create'} Convert
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
