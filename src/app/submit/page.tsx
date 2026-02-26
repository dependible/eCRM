'use client'

import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import dynamic from 'next/dynamic'

// Dynamically import the form to avoid SSR issues
const MemberSubmissionForm = dynamic(
  () => import('@/components/submissions/member-submission-form').then(mod => ({ default: mod.MemberSubmissionForm })),
  { 
    loading: () => (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-primary/5 to-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    ),
    ssr: false 
  }
)

function SubmitPageContent() {
  const searchParams = useSearchParams()
  const clientId = searchParams.get('client') || searchParams.get('clientId') || ''

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/5 to-background py-8 px-4">
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold mb-2">New Convert Submission</h1>
          <p className="text-muted-foreground">
            Help us welcome someone new to the family of God
          </p>
        </div>

        {/* Form */}
        {clientId ? (
          <MemberSubmissionForm clientId={clientId} />
        ) : (
          <div className="text-center p-8 bg-muted rounded-lg">
            <p className="text-muted-foreground">
              Invalid submission link. Please contact your church administrator.
            </p>
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 text-center text-xs text-muted-foreground">
          <p>Powered by Dependify CRM</p>
        </div>
      </div>
    </div>
  )
}

export default function SubmitPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-primary/5 to-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    }>
      <SubmitPageContent />
    </Suspense>
  )
}
