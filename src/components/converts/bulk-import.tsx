'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Upload, FileSpreadsheet, CheckCircle, XCircle, Loader2, Download } from 'lucide-react'

interface ImportRow {
  row: number
  firstName: string
  lastName: string
  email?: string
  phone?: string
  source?: string
  errors?: string[]
}

const FIELD_MAPPING = [
  { systemField: 'firstName', label: 'First Name', required: true },
  { systemField: 'lastName', label: 'Last Name', required: true },
  { systemField: 'email', label: 'Email', required: false },
  { systemField: 'phone', label: 'Phone', required: false },
  { systemField: 'gender', label: 'Gender', required: false },
  { systemField: 'address', label: 'Address', required: false },
  { systemField: 'city', label: 'City', required: false },
  { systemField: 'source', label: 'Source', required: false },
]

type ImportStep = 'upload' | 'mapping' | 'preview' | 'importing' | 'complete'

export function BulkImport() {
  const [step, setStep] = useState<ImportStep>('upload')
  const [file, setFile] = useState<File | null>(null)
  const [data, setData] = useState<ImportRow[]>([])
  const [headers, setHeaders] = useState<string[]>([])
  const [mapping, setMapping] = useState<Record<string, string>>({})
  const [progress, setProgress] = useState(0)
  const [imported, setImported] = useState(0)
  const [errors, setErrors] = useState(0)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      setFile(selectedFile)
      parseFile(selectedFile)
    }
  }

  const parseFile = async (file: File) => {
    // Simulate CSV parsing
    const text = await file.text()
    const lines = text.split('\n').filter(line => line.trim())
    
    if (lines.length < 2) {
      toast.error('File must have headers and at least one data row')
      return
    }

    const fileHeaders = lines[0].split(',').map(h => h.trim().replace(/"/g, ''))
    setHeaders(fileHeaders)

    // Auto-map headers
    const autoMapping: Record<string, string> = {}
    fileHeaders.forEach(header => {
      const lower = header.toLowerCase()
      if (lower.includes('first') || lower === 'firstname') autoMapping['firstName'] = header
      else if (lower.includes('last') || lower === 'lastname') autoMapping['lastName'] = header
      else if (lower.includes('email')) autoMapping['email'] = header
      else if (lower.includes('phone') || lower.includes('mobile')) autoMapping['phone'] = header
      else if (lower.includes('gender')) autoMapping['gender'] = header
      else if (lower.includes('address')) autoMapping['address'] = header
      else if (lower.includes('city')) autoMapping['city'] = header
      else if (lower.includes('source')) autoMapping['source'] = header
    })
    setMapping(autoMapping)

    // Parse data rows
    const rows: ImportRow[] = []
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''))
      const rowErrors: string[] = []

      const row: ImportRow = {
        row: i,
        firstName: values[fileHeaders.indexOf(autoMapping['firstName'])] || '',
        lastName: values[fileHeaders.indexOf(autoMapping['lastName'])] || '',
        email: values[fileHeaders.indexOf(autoMapping['email'])] || undefined,
        phone: values[fileHeaders.indexOf(autoMapping['phone'])] || undefined,
        source: values[fileHeaders.indexOf(autoMapping['source'])] || undefined,
        errors: rowErrors
      }

      if (!row.firstName) rowErrors.push('First name required')
      if (!row.lastName) rowErrors.push('Last name required')

      rows.push(row)
    }

    setData(rows)
    setStep('mapping')
  }

  const handleMappingChange = (systemField: string, csvColumn: string) => {
    setMapping(prev => ({ ...prev, [systemField]: csvColumn }))
  }

  const handleStartImport = async () => {
    setStep('importing')
    setProgress(0)
    setImported(0)
    setErrors(0)

    // Simulate import
    for (let i = 0; i < data.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 100))
      setProgress(Math.round(((i + 1) / data.length) * 100))
      
      if (data[i].errors && data[i].errors!.length > 0) {
        setErrors(prev => prev + 1)
      } else {
        setImported(prev => prev + 1)
      }
    }

    setStep('complete')
  }

  const handleReset = () => {
    setStep('upload')
    setFile(null)
    setData([])
    setHeaders([])
    setMapping({})
    setProgress(0)
    setImported(0)
    setErrors(0)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Bulk Import Converts</CardTitle>
        <CardDescription>
          Import multiple converts from a CSV file
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* Step 1: Upload */}
        {step === 'upload' && (
          <div className="space-y-4">
            <div
              className="border-2 border-dashed rounded-lg p-12 text-center cursor-pointer hover:border-primary transition-colors"
              onClick={() => document.getElementById('file-input')?.click()}
            >
              <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="font-medium mb-1">Click to upload or drag and drop</p>
              <p className="text-sm text-muted-foreground">CSV files only (max 10MB)</p>
              <input
                id="file-input"
                type="file"
                accept=".csv"
                className="hidden"
                onChange={handleFileChange}
              />
            </div>

            <div className="flex justify-center">
              <Button variant="outline" asChild>
                <a href="/templates/converts-import.csv" download>
                  <Download className="h-4 w-4 mr-2" />
                  Download Template
                </a>
              </Button>
            </div>
          </div>
        )}

        {/* Step 2: Mapping */}
        {step === 'mapping' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5" />
              <span className="font-medium">{file?.name}</span>
              <Badge variant="secondary">{data.length} rows</Badge>
            </div>

            <div className="space-y-2">
              <h4 className="font-medium">Field Mapping</h4>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>System Field</TableHead>
                    <TableHead>CSV Column</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {FIELD_MAPPING.map(field => (
                    <TableRow key={field.systemField}>
                      <TableCell>
                        <span className={field.required ? 'font-medium' : ''}>
                          {field.label}
                          {field.required && <span className="text-destructive ml-1">*</span>}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Select
                          value={mapping[field.systemField] || ''}
                          onValueChange={(v) => handleMappingChange(field.systemField, v)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select column" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="">-- Skip --</SelectItem>
                            {headers.map(h => (
                              <SelectItem key={h} value={h}>{h}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div className="flex justify-between">
              <Button variant="outline" onClick={handleReset}>
                Cancel
              </Button>
              <Button onClick={() => setStep('preview')}>
                Preview Data
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Preview */}
        {step === 'preview' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Badge variant="default">{data.filter(d => !d.errors?.length).length} valid</Badge>
              <Badge variant="destructive">{data.filter(d => d.errors?.length).length} with errors</Badge>
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Row</TableHead>
                  <TableHead>First Name</TableHead>
                  <TableHead>Last Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.slice(0, 10).map(row => (
                  <TableRow key={row.row} className={row.errors?.length ? 'bg-red-50' : ''}>
                    <TableCell>{row.row}</TableCell>
                    <TableCell>{row.firstName}</TableCell>
                    <TableCell>{row.lastName}</TableCell>
                    <TableCell>{row.email || '-'}</TableCell>
                    <TableCell>{row.phone || '-'}</TableCell>
                    <TableCell>
                      {row.errors?.length ? (
                        <Badge variant="destructive">{row.errors.join(', ')}</Badge>
                      ) : (
                        <Badge variant="default" className="bg-green-500">Valid</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {data.length > 10 && (
              <p className="text-sm text-muted-foreground text-center">
                Showing first 10 of {data.length} rows
              </p>
            )}

            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setStep('mapping')}>
                Back
              </Button>
              <Button onClick={handleStartImport}>
                Start Import
              </Button>
            </div>
          </div>
        )}

        {/* Step 4: Importing */}
        {step === 'importing' && (
          <div className="space-y-4 text-center py-8">
            <Loader2 className="h-12 w-12 mx-auto animate-spin text-primary" />
            <h3 className="font-medium text-lg">Importing Converts...</h3>
            <Progress value={progress} className="w-full" />
            <p className="text-muted-foreground">{progress}% complete</p>
          </div>
        )}

        {/* Step 5: Complete */}
        {step === 'complete' && (
          <div className="space-y-4 text-center py-8">
            <CheckCircle className="h-12 w-12 mx-auto text-green-500" />
            <h3 className="font-medium text-lg">Import Complete</h3>
            <div className="flex justify-center gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">{imported}</p>
                <p className="text-sm text-muted-foreground">Imported</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-red-600">{errors}</p>
                <p className="text-sm text-muted-foreground">Errors</p>
              </div>
            </div>
            <Button onClick={handleReset}>
              Import More
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
