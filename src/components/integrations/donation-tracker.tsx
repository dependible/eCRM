'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Trophy, TrendingUp, DollarSign, Loader2, Plus, RefreshCw } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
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

interface Donation {
  id: string
  amount: number
  currency: string
  paymentMethod: string | null
  status: string
  reference: string | null
  createdAt: string
  convert: {
    id: string
    firstName: string
    lastName: string
    email: string | null
  } | null
}

interface DonationStats {
  total: number
  totalAmount: number
}

interface DonationTrackerProps {
  clientId: string
}

export function DonationTracker({ clientId }: DonationTrackerProps) {
  const [donations, setDonations] = useState<Donation[]>([])
  const [stats, setStats] = useState<DonationStats>({ total: 0, totalAmount: 0 })
  const [loading, setLoading] = useState(true)
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [adding, setAdding] = useState(false)
  const [newDonation, setNewDonation] = useState({
    amount: '',
    currency: 'NGN',
    paymentMethod: 'cash',
    convertId: ''
  })
  const { toast } = useToast()

  const fetchDonations = useCallback(async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/donations?clientId=${clientId}`)
      if (response.ok) {
        const data = await response.json()
        setDonations(data.donations || [])
        setStats(data.stats || { total: 0, totalAmount: 0 })
      }
    } catch (error) {
      console.error('Failed to fetch donations:', error)
      toast({
        title: 'Error',
        description: 'Failed to load donations',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }, [clientId, toast])

  useEffect(() => {
    fetchDonations()
  }, [fetchDonations])

  const handleAddDonation = async () => {
    if (!newDonation.amount || parseFloat(newDonation.amount) <= 0) {
      toast({
        title: 'Validation Error',
        description: 'Please enter a valid amount',
        variant: 'destructive'
      })
      return
    }

    try {
      setAdding(true)
      const response = await fetch('/api/donations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId,
          amount: parseFloat(newDonation.amount),
          currency: newDonation.currency,
          paymentMethod: newDonation.paymentMethod,
          convertId: newDonation.convertId || null,
          status: 'successful'
        })
      })

      if (response.ok) {
        const data = await response.json()
        setDonations(prev => [data.donation, ...prev])
        setStats(prev => ({
          total: prev.total + 1,
          totalAmount: prev.totalAmount + parseFloat(newDonation.amount)
        }))
        setIsAddOpen(false)
        setNewDonation({ amount: '', currency: 'NGN', paymentMethod: 'cash', convertId: '' })
        toast({
          title: 'Success',
          description: 'Donation recorded successfully'
        })
      }
    } catch (error) {
      console.error('Failed to add donation:', error)
      toast({
        title: 'Error',
        description: 'Failed to record donation',
        variant: 'destructive'
      })
    } finally {
      setAdding(false)
    }
  }

  const formatCurrency = (amount: number, currency: string = 'NGN') => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: currency
    }).format(amount)
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-NG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  // Calculate monthly total
  const now = new Date()
  const thisMonthDonations = donations.filter(d => {
    const date = new Date(d.createdAt)
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
  })
  const thisMonthTotal = thisMonthDonations.reduce((acc, d) => acc + d.amount, 0)
  const averageAmount = stats.total > 0 ? stats.totalAmount / stats.total : 0

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5" />
            Donation Tracker
          </CardTitle>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={fetchDonations}>
              <RefreshCw className="h-4 w-4" />
            </Button>
            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
              <DialogTrigger asChild>
                <Button size="sm"><Plus className="h-4 w-4 mr-2" />Record</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Record Donation</DialogTitle>
                  <DialogDescription>Add a new donation record</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="amount">Amount</Label>
                    <Input 
                      id="amount" 
                      type="number"
                      value={newDonation.amount}
                      onChange={e => setNewDonation(prev => ({ ...prev, amount: e.target.value }))}
                      placeholder="5000"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Currency</Label>
                    <Select 
                      value={newDonation.currency}
                      onValueChange={v => setNewDonation(prev => ({ ...prev, currency: v }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="NGN">NGN - Nigerian Naira</SelectItem>
                        <SelectItem value="USD">USD - US Dollar</SelectItem>
                        <SelectItem value="GBP">GBP - British Pound</SelectItem>
                        <SelectItem value="EUR">EUR - Euro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Payment Method</Label>
                    <Select 
                      value={newDonation.paymentMethod}
                      onValueChange={v => setNewDonation(prev => ({ ...prev, paymentMethod: v }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cash">Cash</SelectItem>
                        <SelectItem value="card">Card</SelectItem>
                        <SelectItem value="transfer">Bank Transfer</SelectItem>
                        <SelectItem value="ussd">USSD</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsAddOpen(false)}>Cancel</Button>
                  <Button onClick={handleAddDonation} disabled={adding}>
                    {adding && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    Record Donation
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
        <CardDescription>Track and manage donations</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="p-4 bg-muted rounded-lg text-center">
            <DollarSign className="h-5 w-5 mx-auto mb-2 text-muted-foreground" />
            <p className="text-2xl font-bold">{formatCurrency(stats.totalAmount)}</p>
            <p className="text-xs text-muted-foreground">Total</p>
          </div>
          <div className="p-4 bg-muted rounded-lg text-center">
            <TrendingUp className="h-5 w-5 mx-auto mb-2 text-green-500" />
            <p className="text-2xl font-bold">{formatCurrency(thisMonthTotal)}</p>
            <p className="text-xs text-muted-foreground">This Month</p>
          </div>
          <div className="p-4 bg-muted rounded-lg text-center">
            <p className="text-2xl font-bold">{stats.total}</p>
            <p className="text-xs text-muted-foreground">Donations</p>
          </div>
          <div className="p-4 bg-muted rounded-lg text-center">
            <p className="text-2xl font-bold">{formatCurrency(averageAmount)}</p>
            <p className="text-xs text-muted-foreground">Average</p>
          </div>
        </div>
        
        <h4 className="font-medium mb-3">Recent Donations</h4>
        {donations.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Trophy className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No donations recorded yet</p>
          </div>
        ) : (
          <div className="space-y-2">
            {donations.slice(0, 10).map((d) => (
              <div key={d.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="font-medium">
                    {d.convert ? `${d.convert.firstName} ${d.convert.lastName}` : 'Anonymous'}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(d.createdAt)} • {d.paymentMethod || 'Not specified'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium">{formatCurrency(d.amount, d.currency)}</p>
                  <Badge variant={d.status === 'successful' ? 'default' : 'secondary'}>
                    {d.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
