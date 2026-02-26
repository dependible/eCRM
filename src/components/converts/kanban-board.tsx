'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Plus, GripVertical } from 'lucide-react'
import { STAGE_LABELS, STAGE_COLORS, getHealthCategory, HEALTH_COLORS } from '@/types'
import type { ConvertStage } from '@prisma/client'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

interface Convert {
  id: string
  firstName: string
  lastName: string
  phone?: string | null
  stage: ConvertStage
  healthScore: number
  source?: { id: string; name: string; color: string } | null
  tags?: { id: string; name: string; color: string }[]
}

interface SortableConvertCardProps {
  convert: Convert
}

function SortableConvertCard({ convert }: SortableConvertCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: convert.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  const healthCategory = getHealthCategory(convert.healthScore)
  const healthColor = HEALTH_COLORS[healthCategory]

  return (
    <div ref={setNodeRef} style={style} {...attributes}>
      <Card className="mb-2 cursor-grab hover:shadow-md transition-shadow">
        <CardContent className="p-3">
          <div className="flex items-start gap-2">
            <button {...listeners} className="mt-1 cursor-grab">
              <GripVertical className="h-4 w-4 text-muted-foreground" />
            </button>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <Avatar className="h-6 w-6">
                  <AvatarFallback className="text-[10px] bg-primary/10 text-primary">
                    {convert.firstName.charAt(0)}{convert.lastName.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <p className="font-medium text-sm truncate">
                  {convert.firstName} {convert.lastName}
                </p>
              </div>
              
              <div className="flex items-center gap-2 mb-2">
                <span className={`text-xs font-bold ${healthColor.text}`}>
                  {convert.healthScore}
                </span>
                <Progress value={convert.healthScore} className="flex-1 h-1.5" />
              </div>

              {convert.tags && convert.tags.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {convert.tags.slice(0, 2).map(tag => (
                    <Badge 
                      key={tag.id} 
                      variant="outline" 
                      className="text-[9px] px-1 py-0"
                      style={{ borderColor: tag.color }}
                    >
                      {tag.name}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

interface KanbanColumnProps {
  stage: ConvertStage
  converts: Convert[]
  onAddConvert?: () => void
}

function KanbanColumn({ stage, converts, onAddConvert }: KanbanColumnProps) {
  return (
    <div className="flex flex-col min-w-[280px] max-w-[280px] bg-muted/30 rounded-lg">
      <div className={`p-3 rounded-t-lg ${STAGE_COLORS[stage]}`}>
        <div className="flex items-center justify-between">
          <h3 className="font-medium text-white">{STAGE_LABELS[stage]}</h3>
          <Badge variant="secondary" className="bg-white/20 text-white">
            {converts.length}
          </Badge>
        </div>
      </div>
      
      <ScrollArea className="flex-1 p-2">
        <SortableContext items={converts.map(c => c.id)} strategy={verticalListSortingStrategy}>
          {converts.map(convert => (
            <SortableConvertCard key={convert.id} convert={convert} />
          ))}
        </SortableContext>
        
        {converts.length === 0 && (
          <div className="text-center py-8 text-muted-foreground text-sm">
            No converts
          </div>
        )}
      </ScrollArea>
      
      <div className="p-2">
        <Button 
          variant="ghost" 
          size="sm" 
          className="w-full"
          onClick={onAddConvert}
        >
          <Plus className="h-4 w-4 mr-2" />
          Add
        </Button>
      </div>
    </div>
  )
}

interface KanbanBoardProps {
  converts: Convert[]
  onStageChange?: (convertId: string, newStage: ConvertStage) => void
}

export function KanbanBoard({ converts, onStageChange }: KanbanBoardProps) {
  const [items, setItems] = useState(converts)
  
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const stages: ConvertStage[] = [
    'new',
    'in_follow_up',
    'in_classes',
    'in_department',
    'in_fellowship',
    'established',
    'inactive',
    'transferred'
  ]

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (over && active.id !== over.id) {
      const activeConvert = items.find(c => c.id === active.id)
      const overStage = stages.find(stage => {
        const stageConverts = items.filter(c => c.stage === stage)
        return stageConverts.some(c => c.id === over.id)
      })

      if (activeConvert && overStage && activeConvert.stage !== overStage) {
        setItems(items.map(c => 
          c.id === active.id ? { ...c, stage: overStage } : c
        ))
        onStageChange?.(active.id as string, overStage)
      }
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Kanban Board</CardTitle>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Convert
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-4 overflow-x-auto pb-4">
            {stages.map(stage => (
              <KanbanColumn
                key={stage}
                stage={stage}
                converts={items.filter(c => c.stage === stage)}
              />
            ))}
          </div>
        </DndContext>
      </CardContent>
    </Card>
  )
}
