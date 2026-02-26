'use client'

import { useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { FileText, Play, Search } from 'lucide-react'

interface TranscriptionViewerProps {
  voiceNoteId: string
}

export function TranscriptionViewer({ voiceNoteId }: TranscriptionViewerProps) {
  const transcription = useMemo(() => 
    "Had a great conversation with John today. He's interested in joining the Bible study group on Thursday evenings. Mentioned he works late on Wednesdays. Follow up next week about baptism class.",
    [voiceNoteId]
  )

  const keywords = ['Bible study', 'Thursday', 'baptism', 'follow up']

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Voice Transcription
        </CardTitle>
        <CardDescription>AI-transcribed voice note content</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {transcription ? (
          <>
            <div className="flex gap-2 flex-wrap">
              {keywords.map((kw, i) => (
                <Badge key={i} variant="secondary">{kw}</Badge>
              ))}
            </div>
            <div className="p-4 bg-muted rounded-lg">
              <p className="text-sm">{transcription}</p>
            </div>
            <div className="flex gap-2">
              <Button size="sm"><Play className="h-4 w-4 mr-2" />Play Audio</Button>
              <Button size="sm" variant="outline"><Search className="h-4 w-4 mr-2" />Search</Button>
            </div>
          </>
        ) : (
          <div className="text-center py-8">
            <p className="text-muted-foreground">No transcription available</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
