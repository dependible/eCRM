'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { 
  CheckCircle, Send, Loader2, Phone, Mail, 
  MapPin, MessageSquare, Heart
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface MemberSubmissionFormProps {
  clientId: string
  onSuccess?: () => void
  compact?: boolean
}

export function MemberSubmissionForm({ clientId, onSuccess, compact = false }: MemberSubmissionFormProps) {
  const [submitterName, setSubmitterName] = useState('')
  const [submitterPhone, setSubmitterPhone] = useState('')
  const [submitterEmail, setSubmitterEmail] = useState('')
  
  const [convertFirstName, setConvertFirstName] = useState('')
  const [convertLastName, setConvertLastName] = useState('')
  const [convertPhone, setConvertPhone] = useState('')
  const [convertWhatsapp, setConvertWhatsapp] = useState('')
  const [convertEmail, setConvertEmail] = useState('')
  const [convertAddress, setConvertAddress] = useState('')
  const [convertNotes, setConvertNotes] = useState('')
  
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [duplicateInfo, setDuplicateInfo] = useState<{ id: string; name: string } | null>(null)

  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!convertFirstName.trim() || !convertLastName.trim()) {
      toast({ title: 'Error', description: 'Please enter the convert\'s name', variant: 'destructive' })
      return
    }

    try {
      setSubmitting(true)
      setDuplicateInfo(null)
      
      const res = await fetch('/api/member-submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId,
          submitterName: submitterName.trim() || undefined,
          submitterPhone: submitterPhone.trim() || undefined,
          submitterEmail: submitterEmail.trim() || undefined,
          convertFirstName: convertFirstName.trim(),
          convertLastName: convertLastName.trim(),
          convertPhone: convertPhone.trim() || undefined,
          convertWhatsapp: convertWhatsapp.trim() || undefined,
          convertEmail: convertEmail.trim() || undefined,
          convertAddress: convertAddress.trim() || undefined,
          convertNotes: convertNotes.trim() || undefined
        })
      })

      const data = await res.json()

      if (res.ok) {
        if (data.status === 'duplicate' && data.existingConvert) {
          setDuplicateInfo(data.existingConvert)
          toast({ 
            title: 'Already Exists', 
            description: 'This person is already in our system',
            variant: 'default'
          })
        } else {
          setSuccess(true)
          toast({ title: 'Success', description: 'Thank you for your submission!' })
          
          // Reset form
          setConvertFirstName('')
          setConvertLastName('')
          setConvertPhone('')
          setConvertWhatsapp('')
          setConvertEmail('')
          setConvertAddress('')
          setConvertNotes('')
          
          onSuccess?.()
        }
      } else {
        throw new Error(data.error || 'Failed to submit')
      }
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Failed to submit', variant: 'destructive' })
    } finally {
      setSubmitting(false)
    }
  }

  if (success) {
    return (
      <Card className="max-w-lg mx-auto">
        <CardContent className="p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <h2 className="text-xl font-semibold mb-2">Thank You!</h2>
          <p className="text-muted-foreground mb-4">
            Your submission has been received. Our follow-up team will reach out to the new convert soon.
          </p>
          <Button variant="outline" onClick={() => setSuccess(false)}>
            Submit Another
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={`max-w-lg mx-auto ${compact ? 'shadow-none border-0' : ''}`}>
      {!compact && (
        <CardHeader className="text-center">
          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2">
            <Heart className="h-6 w-6 text-primary" />
          </div>
          <CardTitle className="text-xl">Submit a New Convert</CardTitle>
          <CardDescription>
            Help us follow up with someone who just gave their life to Christ
          </CardDescription>
        </CardHeader>
      )}
      <CardContent className={compact ? 'p-0' : ''}>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Your Info Section */}
          <div className="space-y-4">
            <h3 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">
              Your Information (Optional)
            </h3>
            <div className="grid gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="submitterName" className="text-sm">Your Name</Label>
                <Input
                  id="submitterName"
                  value={submitterName}
                  onChange={e => setSubmitterName(e.target.value)}
                  placeholder="John Doe"
                  className="h-11"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="submitterPhone" className="text-sm flex items-center gap-1">
                    <Phone className="h-3 w-3" /> Your Phone
                  </Label>
                  <Input
                    id="submitterPhone"
                    value={submitterPhone}
                    onChange={e => setSubmitterPhone(e.target.value)}
                    placeholder="+234 801 234 5678"
                    type="tel"
                    className="h-11"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="submitterEmail" className="text-sm flex items-center gap-1">
                    <Mail className="h-3 w-3" /> Your Email
                  </Label>
                  <Input
                    id="submitterEmail"
                    value={submitterEmail}
                    onChange={e => setSubmitterEmail(e.target.value)}
                    placeholder="john@email.com"
                    type="email"
                    className="h-11"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">New Convert Info</span>
            </div>
          </div>

          {/* Convert Info Section */}
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="convertFirstName" className="text-sm">
                  First Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="convertFirstName"
                  value={convertFirstName}
                  onChange={e => setConvertFirstName(e.target.value)}
                  placeholder="Jane"
                  required
                  className="h-11"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="convertLastName" className="text-sm">
                  Last Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="convertLastName"
                  value={convertLastName}
                  onChange={e => setConvertLastName(e.target.value)}
                  placeholder="Smith"
                  required
                  className="h-11"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="convertPhone" className="text-sm flex items-center gap-1">
                  <Phone className="h-3 w-3" /> Phone
                </Label>
                <Input
                  id="convertPhone"
                  value={convertPhone}
                  onChange={e => setConvertPhone(e.target.value)}
                  placeholder="+234 801 234 5678"
                  type="tel"
                  className="h-11"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="convertWhatsapp" className="text-sm flex items-center gap-1">
                  <MessageSquare className="h-3 w-3" /> WhatsApp
                </Label>
                <Input
                  id="convertWhatsapp"
                  value={convertWhatsapp}
                  onChange={e => setConvertWhatsapp(e.target.value)}
                  placeholder="+234 801 234 5678"
                  type="tel"
                  className="h-11"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="convertEmail" className="text-sm flex items-center gap-1">
                <Mail className="h-3 w-3" /> Email
              </Label>
              <Input
                id="convertEmail"
                value={convertEmail}
                onChange={e => setConvertEmail(e.target.value)}
                placeholder="jane@email.com"
                type="email"
                className="h-11"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="convertAddress" className="text-sm flex items-center gap-1">
                <MapPin className="h-3 w-3" /> Address
              </Label>
              <Input
                id="convertAddress"
                value={convertAddress}
                onChange={e => setConvertAddress(e.target.value)}
                placeholder="123 Main St, City"
                className="h-11"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="convertNotes" className="text-sm">Additional Notes</Label>
              <Textarea
                id="convertNotes"
                value={convertNotes}
                onChange={e => setConvertNotes(e.target.value)}
                placeholder="Any additional information about the convert..."
                className="min-h-[80px] resize-none"
              />
            </div>
          </div>

          {duplicateInfo && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
              <p className="text-sm text-amber-800">
                <strong>Note:</strong> {duplicateInfo.name} is already in our system. 
                Our team is already following up with them.
              </p>
            </div>
          )}

          <Button 
            type="submit" 
            className="w-full h-12 text-base" 
            disabled={submitting}
          >
            {submitting ? (
              <>
                <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <Send className="h-5 w-5 mr-2" />
                Submit
              </>
            )}
          </Button>

          <p className="text-xs text-center text-muted-foreground">
            By submitting, you confirm that this person has consented to be contacted by our follow-up team.
          </p>
        </form>
      </CardContent>
    </Card>
  )
}

export default MemberSubmissionForm
