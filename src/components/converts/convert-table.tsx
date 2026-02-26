'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Search, Plus, Phone, Mail, MoreHorizontal, Eye, Edit, ArrowUpDown } from 'lucide-react'
import { STAGE_LABELS, STAGE_COLORS, getHealthCategory, HEALTH_COLORS } from '@/types'
import type { ConvertStage } from '@prisma/client'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface Convert {
  id: string
  firstName: string
  lastName: string
  email?: string | null
  phone?: string | null
  stage: ConvertStage
  healthScore: number
  source?: { id: string; name: string; color: string } | null
  assignedWorker?: { id: string; name: string } | null
  tags?: { id: string; name: string; color: string }[]
  createdAt: Date | string
}

interface ConvertTableProps {
  converts: Convert[]
  onSelect?: (id: string) => void
  onEdit?: (id: string) => void
}

export function ConvertTable({ converts, onSelect, onEdit }: ConvertTableProps) {
  const [search, setSearch] = useState('')
  const [stageFilter, setStageFilter] = useState<string>('all')
  const [sortField, setSortField] = useState<string>('createdAt')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc')

  const filteredConverts = converts
    .filter(c => {
      const matchesSearch = search === '' || 
        c.firstName.toLowerCase().includes(search.toLowerCase()) ||
        c.lastName.toLowerCase().includes(search.toLowerCase()) ||
        c.email?.toLowerCase().includes(search.toLowerCase()) ||
        c.phone?.includes(search)
      const matchesStage = stageFilter === 'all' || c.stage === stageFilter
      return matchesSearch && matchesStage
    })
    .sort((a, b) => {
      let aVal: any = a[sortField as keyof Convert]
      let bVal: any = b[sortField as keyof Convert]
      if (sortField === 'name') {
        aVal = `${a.firstName} ${a.lastName}`
        bVal = `${b.firstName} ${b.lastName}`
      }
      if (sortDirection === 'asc') {
        return aVal > bVal ? 1 : -1
      }
      return aVal < bVal ? 1 : -1
    })

  const toggleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(d => d === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('desc')
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Convert Management</CardTitle>
            <CardDescription>{converts.length} total converts</CardDescription>
          </div>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Convert
          </Button>
        </div>
        
        {/* Filters */}
        <div className="flex gap-4 mt-4">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, email, phone..."
              className="pl-8"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={stageFilter} onValueChange={setStageFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by stage" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Stages</SelectItem>
              {Object.entries(STAGE_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[500px]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>
                  <Button variant="ghost" onClick={() => toggleSort('name')} className="h-auto p-0 font-medium">
                    Name <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead>Stage</TableHead>
                <TableHead>
                  <Button variant="ghost" onClick={() => toggleSort('healthScore')} className="h-auto p-0 font-medium">
                    Health Score <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Worker</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredConverts.map((convert) => {
                const healthCategory = getHealthCategory(convert.healthScore)
                const healthColor = HEALTH_COLORS[healthCategory]
                
                return (
                  <TableRow key={convert.id} className="cursor-pointer hover:bg-muted/50">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="bg-primary/10 text-primary text-xs">
                            {convert.firstName.charAt(0)}{convert.lastName.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{convert.firstName} {convert.lastName}</p>
                          {convert.tags && convert.tags.length > 0 && (
                            <div className="flex gap-1 mt-1">
                              {convert.tags.slice(0, 2).map(tag => (
                                <Badge key={tag.id} variant="outline" className="text-[10px] px-1" style={{ borderColor: tag.color }}>
                                  {tag.name}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={`${STAGE_COLORS[convert.stage]} text-white`}>
                        {STAGE_LABELS[convert.stage]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className={`text-sm font-bold ${healthColor.text}`}>
                          {convert.healthScore}
                        </div>
                        <Progress 
                          value={convert.healthScore} 
                          className="w-16 h-2"
                        />
                      </div>
                    </TableCell>
                    <TableCell>
                      {convert.source && (
                        <Badge variant="outline" style={{ borderColor: convert.source.color }}>
                          {convert.source.name}
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      {convert.assignedWorker?.name || '-'}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        {convert.phone && (
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Phone className="h-4 w-4" />
                          </Button>
                        )}
                        {convert.email && (
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Mail className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => onSelect?.(convert.id)}>
                            <Eye className="mr-2 h-4 w-4" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => onEdit?.(convert.id)}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
