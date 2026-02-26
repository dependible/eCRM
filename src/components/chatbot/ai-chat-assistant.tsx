'use client'

import { useState, useRef, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Bot,
  Send,
  User,
  Sparkles,
  TrendingUp,
  AlertTriangle,
  Users,
  Phone,
  Calendar,
  BarChart,
  Lightbulb,
  Loader2,
  ChevronDown,
  ChevronUp,
  Copy,
  ThumbsUp,
  ThumbsDown,
} from 'lucide-react'

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  actions?: SuggestedAction[]
  feedback?: 'positive' | 'negative' | null
}

interface SuggestedAction {
  label: string
  action: string
  icon?: React.ReactNode
}

const suggestedQuestions = [
  { label: 'How many new converts this week?', icon: <Users className="h-4 w-4" /> },
  { label: 'Show me at-risk converts', icon: <AlertTriangle className="h-4 w-4" /> },
  { label: 'Generate a weekly report', icon: <BarChart className="h-4 w-4" /> },
  { label: 'Schedule follow-up calls', icon: <Phone className="h-4 w-4" /> },
]

export function AIChatAssistant() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Hello! I\'m your AI assistant for Dependify CRM. I can help you analyze data, generate reports, manage tasks, and provide recommendations for convert retention. How can I assist you today?',
      timestamp: new Date(),
      actions: [
        { label: 'Show dashboard summary', action: 'dashboard' },
        { label: 'List overdue tasks', action: 'tasks' },
        { label: 'Retention recommendations', action: 'retention' },
      ]
    }
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [expandedMessage, setExpandedMessage] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleSend = async () => {
    if (!input.trim() || isLoading) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    // Simulate AI response
    setTimeout(() => {
      const response = generateResponse(input)
      setMessages(prev => [...prev, response])
      setIsLoading(false)
    }, 1500)
  }

  const generateResponse = (query: string): ChatMessage => {
    const lowerQuery = query.toLowerCase()
    
    if (lowerQuery.includes('new convert') || lowerQuery.includes('this week')) {
      return {
        id: Date.now().toString(),
        role: 'assistant',
        content: `📊 **Weekly Convert Summary**

This week you received **23 new converts**, up 15% from last week. Here's the breakdown:

• **Sunday Service**: 12 converts (52%)
• **Crusade/Outreach**: 5 converts (22%)
• **Online/Social**: 4 converts (17%)
• **Referrals**: 2 converts (9%)

**Notable:**
- 18 converts have been assigned to follow-up workers
- 5 converts still need assignment
- Average health score: 72 (Good)

Would you like me to show the detailed list or create follow-up tasks?`,
        timestamp: new Date(),
        actions: [
          { label: 'View all new converts', action: 'view_new' },
          { label: 'Assign unassigned converts', action: 'assign' },
          { label: 'Create follow-up sequence', action: 'sequence' },
        ]
      }
    }
    
    if (lowerQuery.includes('at-risk') || lowerQuery.includes('risk')) {
      return {
        id: Date.now().toString(),
        role: 'assistant',
        content: `⚠️ **At-Risk Converts Alert**

I've identified **12 converts** who need immediate attention:

**Critical (Health Score < 40):**
1. Samuel Okoro - Score: 28, No contact in 21 days
2. Grace Adeyemi - Score: 35, Missed 4 services
3. Peter Okafor - Score: 38, Declining trend

**High Risk (Score 40-60):**
- 9 converts showing declining patterns

**Recommended Actions:**
1. Schedule home visits for critical cases
2. Send personalized WhatsApp messages
3. Assign mentors for long-term support

Shall I create intervention tasks for these converts?`,
        timestamp: new Date(),
        actions: [
          { label: 'Create intervention tasks', action: 'intervene' },
          { label: 'Schedule calls', action: 'schedule_calls' },
          { label: 'View detailed analysis', action: 'analysis' },
        ]
      }
    }
    
    if (lowerQuery.includes('report') || lowerQuery.includes('analytics')) {
      return {
        id: Date.now().toString(),
        role: 'assistant',
        content: `📈 **Weekly Performance Report Generated**

**Key Metrics:**
- Total Converts: 258 (+12%)
- Retention Rate: 73% (+5%)
- At-Risk: 23 (-8%)
- Tasks Completed: 156 (+22%)

**Top Performers:**
1. Adaeze Okonkwo - 92% retention
2. Blessing Ibrahim - 95% retention
3. Ngozi Okafor - 88% retention

**Areas of Concern:**
- Zone B response time increased by 40%
- Class enrollment rate dropped to 45%

**Recommendations:**
1. Add 2 workers to Zone B
2. Implement automated class reminders
3. Increase crusade follow-up intensity

I've prepared a downloadable PDF report. Would you like me to email it to the leadership team?`,
        timestamp: new Date(),
        actions: [
          { label: 'Download PDF', action: 'download' },
          { label: 'Email to leaders', action: 'email' },
          { label: 'Schedule recurring report', action: 'schedule' },
        ]
      }
    }
    
    if (lowerQuery.includes('overdue') || lowerQuery.includes('task')) {
      return {
        id: Date.now().toString(),
        role: 'assistant',
        content: `📋 **Overdue Tasks Summary**

You have **8 overdue tasks** requiring attention:

**Critical (2+ days overdue):**
1. 🔴 Call John Doe - 3 days overdue
2. 🔴 Visit Sarah Johnson - 2 days overdue

**Moderate (1 day overdue):**
3. 🟡 Send class details to Emmanuel - 1 day
4. 🟡 WhatsApp check-in with Grace - 1 day
5. 🟡 Follow-up with Peter - 1 day

**Suggested Priority Order:**
1. Call John Doe (highest churn risk)
2. Visit Sarah Johnson (critical health score)
3. Send WhatsApp messages (quick wins)

Would you like me to reorder your task list by priority?`,
        timestamp: new Date(),
        actions: [
          { label: 'Prioritize tasks', action: 'prioritize' },
          { label: 'Reassign overloaded tasks', action: 'reassign' },
          { label: 'Send reminder to workers', action: 'remind' },
        ]
      }
    }
    
    if (lowerQuery.includes('schedule') || lowerQuery.includes('call')) {
      return {
        id: Date.now().toString(),
        role: 'assistant',
        content: `📞 **Call Scheduling Assistant**

I can help you schedule AI-powered follow-up calls. Here are the recommended calls for today:

**Priority Calls (Best Time: 2-4pm):**
1. John Doe - Welcome call (New convert)
2. Sarah Johnson - Missed service follow-up
3. Emmanuel Okafor - Class enrollment invite

**AI Voice Profile:**
- Using: Grace (Nigerian Female)
- Script: Personalized welcome message
- Estimated duration: 3-5 minutes

Ready to schedule these calls?`,
        timestamp: new Date(),
        actions: [
          { label: 'Schedule all 3 calls', action: 'schedule_all' },
          { label: 'Customize script', action: 'customize' },
          { label: 'Preview call', action: 'preview' },
        ]
      }
    }

    // Default response
    return {
      id: Date.now().toString(),
      role: 'assistant',
      content: `I understand you're asking about "${query}". Let me help you with that.

Based on your church's data, here are some insights:

• Your retention rate is currently at 73%
• 23 converts need attention this week
• Top performing channel: WhatsApp (45% response rate)

How would you like me to proceed? I can:
1. Generate a detailed analysis
2. Create action items
3. Provide recommendations`,
      timestamp: new Date(),
      actions: [
        { label: 'Analyze further', action: 'analyze' },
        { label: 'Create action plan', action: 'plan' },
      ]
    }
  }

  const handleActionClick = (action: string) => {
    setInput(generateActionQuery(action))
    inputRef.current?.focus()
  }

  const generateActionQuery = (action: string): string => {
    const queries: Record<string, string> = {
      dashboard: 'Show me the dashboard summary',
      tasks: 'List all overdue tasks',
      retention: 'Give me retention improvement recommendations',
      view_new: 'Show details of new converts this week',
      assign: 'Help me assign unassigned converts',
      sequence: 'Create a follow-up sequence for new converts',
      intervene: 'Create intervention tasks for at-risk converts',
      schedule_calls: 'Schedule follow-up calls for at-risk converts',
      analysis: 'Show detailed risk analysis',
      download: 'Download the weekly report as PDF',
      email: 'Email report to leadership team',
      schedule: 'Schedule weekly recurring reports',
      prioritize: 'Prioritize my overdue tasks by impact',
      reassign: 'Reassign tasks from overloaded workers',
      remind: 'Send reminders to workers with overdue tasks',
      schedule_all: 'Schedule all 3 recommended calls',
      customize: 'Customize the call script',
      preview: 'Preview the voice call',
    }
    return queries[action] || action
  }

  const handleFeedback = (messageId: string, feedback: 'positive' | 'negative') => {
    setMessages(prev => prev.map(m => 
      m.id === messageId ? { ...m, feedback } : m
    ))
  }

  return (
    <Card className="h-[700px] flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
              <Bot className="h-5 w-5 text-white" />
            </div>
            <div>
              <CardTitle className="flex items-center gap-2">
                AI Assistant
                <Badge className="bg-green-500">
                  <Sparkles className="h-3 w-3 mr-1" />
                  Online
                </Badge>
              </CardTitle>
              <CardDescription>Powered by GPT-4o</CardDescription>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={() => setMessages(messages.slice(0, 1))}>
            Clear Chat
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="flex-1 flex flex-col overflow-hidden p-0">
        {/* Messages */}
        <ScrollArea className="flex-1 px-4" ref={scrollRef}>
          <div className="space-y-4 pb-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : ''}`}
              >
                {message.role === 'assistant' && (
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-gradient-to-br from-purple-500 to-blue-500 text-white">
                      <Bot className="h-4 w-4" />
                    </AvatarFallback>
                  </Avatar>
                )}
                
                <div className={`max-w-[80%] ${message.role === 'user' ? 'order-first' : ''}`}>
                  <div
                    className={`rounded-lg p-3 ${
                      message.role === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted'
                    }`}
                  >
                    <div className="text-sm whitespace-pre-wrap">{message.content}</div>
                  </div>
                  
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-muted-foreground">
                      {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    
                    {message.role === 'assistant' && (
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => handleFeedback(message.id, 'positive')}
                        >
                          <ThumbsUp className={`h-3 w-3 ${message.feedback === 'positive' ? 'text-green-500' : ''}`} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => handleFeedback(message.id, 'negative')}
                        >
                          <ThumbsDown className={`h-3 w-3 ${message.feedback === 'negative' ? 'text-red-500' : ''}`} />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-6 w-6">
                          <Copy className="h-3 w-3" />
                        </Button>
                      </div>
                    )}
                  </div>
                  
                  {/* Suggested Actions */}
                  {message.actions && message.actions.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {message.actions.map((action, i) => (
                        <Button
                          key={i}
                          variant="outline"
                          size="sm"
                          className="h-7 text-xs"
                          onClick={() => handleActionClick(action.action)}
                        >
                          {action.icon}
                          {action.label}
                        </Button>
                      ))}
                    </div>
                  )}
                </div>
                
                {message.role === 'user' && (
                  <Avatar className="h-8 w-8">
                    <AvatarFallback>
                      <User className="h-4 w-4" />
                    </AvatarFallback>
                  </Avatar>
                )}
              </div>
            ))}
            
            {isLoading && (
              <div className="flex gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-gradient-to-br from-purple-500 to-blue-500 text-white">
                    <Bot className="h-4 w-4" />
                  </AvatarFallback>
                </Avatar>
                <div className="bg-muted rounded-lg p-3">
                  <Loader2 className="h-4 w-4 animate-spin" />
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
        
        {/* Suggested Questions */}
        <div className="px-4 py-2 border-t bg-muted/50">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {suggestedQuestions.map((q, i) => (
              <Button
                key={i}
                variant="outline"
                size="sm"
                className="h-7 text-xs whitespace-nowrap"
                onClick={() => setInput(q.label)}
              >
                {q.icon}
                <span className="ml-1">{q.label}</span>
              </Button>
            ))}
          </div>
        </div>
        
        {/* Input */}
        <div className="p-4 border-t">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleSend()
            }}
            className="flex gap-2"
          >
            <Input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask me anything about your converts..."
              className="flex-1"
              disabled={isLoading}
            />
            <Button type="submit" disabled={isLoading || !input.trim()}>
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </form>
        </div>
      </CardContent>
    </Card>
  )
}
