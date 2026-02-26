'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Globe,
  Languages,
  Save,
  Plus,
  Edit,
  Trash2,
  Search,
  Download,
  Upload,
  CheckCircle,
  AlertCircle,
  Clock,
} from 'lucide-react'

interface Language {
  code: string
  name: string
  nativeName: string
  status: 'active' | 'partial' | 'inactive'
  progress: number
  lastUpdated: string
}

interface TranslationKey {
  key: string
  category: string
  translations: Record<string, string>
}

const languages: Language[] = [
  { code: 'en', name: 'English', nativeName: 'English', status: 'active', progress: 100, lastUpdated: '2026-02-03' },
  { code: 'yo', name: 'Yoruba', nativeName: 'Yorùbá', status: 'active', progress: 85, lastUpdated: '2026-02-02' },
  { code: 'ig', name: 'Igbo', nativeName: 'Igbo', status: 'active', progress: 78, lastUpdated: '2026-02-01' },
  { code: 'ha', name: 'Hausa', nativeName: 'Hausa', status: 'partial', progress: 45, lastUpdated: '2026-01-28' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', status: 'partial', progress: 30, lastUpdated: '2026-01-25' },
  { code: 'fr', name: 'French', nativeName: 'Français', status: 'inactive', progress: 15, lastUpdated: '2026-01-15' },
]

const translationKeys: TranslationKey[] = [
  { key: 'common.welcome', category: 'Common', translations: { en: 'Welcome', yo: 'Kaabo', ig: 'Nnoo', ha: 'Barka da zuwa' } },
  { key: 'common.save', category: 'Common', translations: { en: 'Save', yo: 'Fi pamọ', ig: 'Dobe', ha: 'Ajiye' } },
  { key: 'common.cancel', category: 'Common', translations: { en: 'Cancel', yo: 'Nù kúrò', ig: 'Kagbuo', ha: 'Soke' } },
  { key: 'convert.stage.new', category: 'Converts', translations: { en: 'New Convert', yo: 'Alábàáṣe Tuntun', ig: 'Ohụrụ Kwere', ha: 'Sabuwar Musulunci' } },
  { key: 'convert.stage.followup', category: 'Converts', translations: { en: 'In Follow-Up', yo: 'Ní Ìlọsíwájú', ig: 'Na-achụso', ha: 'Bincike' } },
  { key: 'health.score.title', category: 'Health', translations: { en: 'Health Score', yo: 'Iwọn Ilera', ig: 'Akara Ahụike', ha: 'Matsayin Lafiya' } },
  { key: 'health.score.healthy', category: 'Health', translations: { en: 'Healthy', yo: 'Aláàrẹ', ig: 'Dị mma', ha: 'Lafiya' } },
  { key: 'health.score.atRisk', category: 'Health', translations: { en: 'At Risk', yo: 'Ní Ewú', ig: "N'ihe ize ndụ", ha: 'Cikin Hadari' } },
  { key: 'message.welcome.sms', category: 'Messages', translations: { en: 'Welcome to {churchName}! We are glad you visited.', yo: 'Kaabo si {churchName}! A yọ̀ àyọ̀ pé o wá.', ig: 'Nnoo na {churchName}! Anyị ji obi ụtọ na ị bịara.' } },
  { key: 'task.type.call', category: 'Tasks', translations: { en: 'Call', yo: 'Pe', ig: 'Kpọọ', ha: 'Kira' } },
  { key: 'task.type.visit', category: 'Tasks', translations: { en: 'Visit', yo: 'Ra', ig: 'Gaa leta', ha: 'Ziyara' } },
]

const categories = ['Common', 'Converts', 'Health', 'Messages', 'Tasks', 'Alerts', 'Settings']

export function I18nManagement() {
  const [selectedLanguage, setSelectedLanguage] = useState('en')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [showAddLanguage, setShowAddLanguage] = useState(false)
  const [showEditTranslation, setShowEditTranslation] = useState(false)
  const [editingKey, setEditingKey] = useState<TranslationKey | null>(null)

  const filteredKeys = translationKeys.filter(key => {
    const matchesSearch = key.key.toLowerCase().includes(searchQuery.toLowerCase()) ||
      Object.values(key.translations).some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchesCategory = selectedCategory === 'all' || key.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const getLanguageBadge = (status: string) => {
    switch (status) {
      case 'active': return <Badge className="bg-green-500">Active</Badge>
      case 'partial': return <Badge className="bg-yellow-500">Partial</Badge>
      case 'inactive': return <Badge variant="secondary">Inactive</Badge>
      default: return <Badge variant="outline">Unknown</Badge>
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Globe className="h-6 w-6" />
            Multi-Language Support
          </h2>
          <p className="text-muted-foreground">Manage translations and localization settings</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button variant="outline">
            <Upload className="h-4 w-4 mr-2" />
            Import
          </Button>
          <Dialog open={showAddLanguage} onOpenChange={setShowAddLanguage}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Language
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Language</DialogTitle>
                <DialogDescription>Add support for a new language</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Language Code</Label>
                  <Input placeholder="e.g., es, de, zh" />
                </div>
                <div className="space-y-2">
                  <Label>Language Name</Label>
                  <Input placeholder="e.g., Spanish, German, Chinese" />
                </div>
                <div className="space-y-2">
                  <Label>Native Name</Label>
                  <Input placeholder="e.g., Español, Deutsch, 中文" />
                </div>
                <Button className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Language
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs defaultValue="languages" className="space-y-6">
        <TabsList>
          <TabsTrigger value="languages">Languages</TabsTrigger>
          <TabsTrigger value="translations">Translations</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        {/* Languages Tab */}
        <TabsContent value="languages">
          <div className="grid gap-4 md:grid-cols-3">
            {languages.map((lang) => (
              <Card key={lang.code} className={lang.status === 'active' ? 'ring-2 ring-green-500' : ''}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-lg font-bold">
                        {lang.code.toUpperCase()}
                      </div>
                      <div>
                        <CardTitle className="text-base">{lang.name}</CardTitle>
                        <CardDescription>{lang.nativeName}</CardDescription>
                      </div>
                    </div>
                    {getLanguageBadge(lang.status)}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Translation Progress</span>
                        <span className="font-medium">{lang.progress}%</span>
                      </div>
                      <Progress value={lang.progress} className="h-2" />
                    </div>
                    
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        Updated: {lang.lastUpdated}
                      </span>
                      <Button variant="ghost" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Language Comparison */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Language Coverage Comparison</CardTitle>
              <CardDescription>See which features are translated in each language</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Feature Category</TableHead>
                    {languages.filter(l => l.status !== 'inactive').map(lang => (
                      <TableHead key={lang.code} className="text-center">
                        {lang.code.toUpperCase()}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {categories.map((category) => (
                    <TableRow key={category}>
                      <TableCell className="font-medium">{category}</TableCell>
                      {languages.filter(l => l.status !== 'inactive').map(lang => {
                        const progress = Math.random() > 0.5
                        return (
                          <TableCell key={lang.code} className="text-center">
                            {progress ? (
                              <CheckCircle className="h-5 w-5 text-green-500 mx-auto" />
                            ) : (
                              <AlertCircle className="h-5 w-5 text-yellow-500 mx-auto" />
                            )}
                          </TableCell>
                        )
                      })}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Translations Tab */}
        <TabsContent value="translations">
          <div className="flex items-center gap-4 mb-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search translations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map(cat => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Language" />
              </SelectTrigger>
              <SelectContent>
                {languages.map(lang => (
                  <SelectItem key={lang.code} value={lang.code}>{lang.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Key</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>English (Base)</TableHead>
                    <TableHead>Translation</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredKeys.map((key) => (
                    <TableRow key={key.key}>
                      <TableCell className="font-mono text-sm">{key.key}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{key.category}</Badge>
                      </TableCell>
                      <TableCell>{key.translations['en'] || '-'}</TableCell>
                      <TableCell>
                        {key.translations[selectedLanguage] || (
                          <span className="text-muted-foreground italic">Not translated</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => {
                              setEditingKey(key)
                              setShowEditTranslation(true)
                            }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Edit Translation Dialog */}
          <Dialog open={showEditTranslation} onOpenChange={setShowEditTranslation}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Edit Translation</DialogTitle>
                <DialogDescription>
                  Key: <code className="text-sm bg-muted px-1 rounded">{editingKey?.key}</code>
                </DialogDescription>
              </DialogHeader>
              {editingKey && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>English (Base)</Label>
                    <Input value={editingKey.translations['en']} disabled />
                  </div>
                  <div className="space-y-2">
                    <Label>Translation ({languages.find(l => l.code === selectedLanguage)?.name})</Label>
                    <Input 
                      defaultValue={editingKey.translations[selectedLanguage] || ''}
                      placeholder="Enter translation"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" className="flex-1" onClick={() => setShowEditTranslation(false)}>
                      Cancel
                    </Button>
                    <Button className="flex-1">
                      <Save className="h-4 w-4 mr-2" />
                      Save
                    </Button>
                  </div>
                </div>
              )}
            </DialogContent>
          </Dialog>
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Default Language Settings</CardTitle>
                <CardDescription>Configure default language behavior</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Default Language</Label>
                  <Select defaultValue="en">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {languages.filter(l => l.status === 'active').map(lang => (
                        <SelectItem key={lang.code} value={lang.code}>{lang.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Fallback Language</Label>
                  <Select defaultValue="en">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {languages.map(lang => (
                        <SelectItem key={lang.code} value={lang.code}>{lang.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Auto-detect User Language</p>
                    <p className="text-sm text-muted-foreground">Detect from browser settings</p>
                  </div>
                  <Switch defaultChecked />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Allow Language Selection</p>
                    <p className="text-sm text-muted-foreground">Show language selector in UI</p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Message Localization</CardTitle>
                <CardDescription>Settings for automated message translations</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Auto-translate Messages</p>
                    <p className="text-sm text-muted-foreground">Use AI to translate automated messages</p>
                  </div>
                  <Switch defaultChecked />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Store Original Text</p>
                    <p className="text-sm text-muted-foreground">Keep original language for reference</p>
                  </div>
                  <Switch defaultChecked />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Right-to-Left Support</p>
                    <p className="text-sm text-muted-foreground">Enable for Arabic, Hebrew, etc.</p>
                  </div>
                  <Switch />
                </div>

                <div className="space-y-2">
                  <Label>Translation Quality Threshold</Label>
                  <Select defaultValue="high">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="high">High (Manual review required)</SelectItem>
                      <SelectItem value="medium">Medium (AI suggestions)</SelectItem>
                      <SelectItem value="low">Low (Auto-approve all)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
