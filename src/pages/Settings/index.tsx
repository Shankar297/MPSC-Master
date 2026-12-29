import { useEffect, useState, useRef } from "react"
import { StorageService } from "@/services/storage"
import type { UserSettings } from "@/types"
import { useTheme } from "@/contexts/ThemeProvider"
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { Settings as SettingsIcon, Bell, Palette, Globe, HardDrive, Download, Upload } from "lucide-react"

export default function Settings() {
  const { setTheme } = useTheme()
  const { toast } = useToast()
  const [settings, setLocalSettings] = useState<UserSettings>({
    language: 'en',
    theme: 'system',
    notifications: true
  })

  useEffect(() => {
    setLocalSettings(StorageService.getSettings())
  }, [])

  const saveSettings = (newSettings: UserSettings) => {
    setLocalSettings(newSettings)
    StorageService.saveSettings(newSettings)
    
    // Also apply theme immediately
    if (newSettings.theme === 'dark' || newSettings.theme === 'light' || newSettings.theme === 'system') {
      setTheme(newSettings.theme)
    }

    toast({
      title: "Settings Saved",
      description: "Your preferences have been updated.",
    })
  }

  const handleClearData = () => {
    if (confirm("Are you sure you want to delete all offline progress? This cannot be undone.")) {
      StorageService.clear()
      toast({
        title: "Data Cleared",
        description: "All offline progress and bookmarks have been deleted.",
        variant: "destructive"
      })
      // Reload page to reset state
      setTimeout(() => window.location.reload(), 1000)
    }
  }

  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleExport = () => {
    const dataString = StorageService.exportData()
    const blob = new Blob([dataString], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    
    const a = document.createElement("a")
    a.href = url
    a.download = `mpsc_master_backup_${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    
    toast({
      title: "Export Successful",
      description: "Your data backup has been downloaded.",
    })
  }

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const content = event.target?.result as string
      if (content) {
        const success = StorageService.importData(content)
        if (success) {
          toast({
            title: "Import Successful",
            description: "Your data has been restored. The app will now reload.",
          })
          setTimeout(() => window.location.reload(), 1500)
        } else {
          toast({
            title: "Import Failed",
            description: "The file you selected is invalid or corrupted.",
            variant: "destructive"
          })
        }
      }
    }
    reader.readAsText(file)
    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  return (
    <div className="p-4 md:p-8 max-w-3xl mx-auto space-y-8">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-primary/10 rounded-lg text-primary">
          <SettingsIcon className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground">Manage your app preferences and offline data.</p>
        </div>
      </div>

      <div className="space-y-6">
        
        {/* Appearance */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="h-5 w-5 text-muted-foreground" /> Appearance
            </CardTitle>
            <CardDescription>Customize how MPSC Master looks on your device.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="theme">Theme</Label>
              <Select 
                value={settings.theme} 
                onValueChange={(val: any) => saveSettings({ ...settings, theme: val })}
              >
                <SelectTrigger className="w-[180px]" id="theme">
                  <SelectValue placeholder="Select Theme" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">Light</SelectItem>
                  <SelectItem value="dark">Dark</SelectItem>
                  <SelectItem value="system">System Default</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Language & Notifications */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-muted-foreground" /> Preferences
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="language">Content Language</Label>
                <p className="text-sm text-muted-foreground">Select your preferred language for lessons.</p>
              </div>
              <Select 
                value={settings.language} 
                onValueChange={(val: any) => saveSettings({ ...settings, language: val })}
              >
                <SelectTrigger className="w-[180px]" id="language">
                  <SelectValue placeholder="Select Language" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="mr">Marathi (मराठी)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="notifications" className="flex items-center gap-2">
                  <Bell className="h-4 w-4" /> Daily Reminders
                </Label>
                <p className="text-sm text-muted-foreground">Get reminded to maintain your streak.</p>
              </div>
              <Switch 
                id="notifications" 
                checked={settings.notifications} 
                onCheckedChange={(checked) => saveSettings({ ...settings, notifications: checked })}
              />
            </div>
          </CardContent>
        </Card>

        {/* Data Backup & Restore */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Download className="h-5 w-5 text-muted-foreground" /> Backup & Restore
            </CardTitle>
            <CardDescription>Export your progress to a file, or import from a previous backup.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <Button className="w-full sm:w-auto" variant="outline" onClick={handleExport}>
                <Download className="mr-2 h-4 w-4" /> Export Data
              </Button>
              <Button className="w-full sm:w-auto" variant="outline" onClick={() => fileInputRef.current?.click()}>
                <Upload className="mr-2 h-4 w-4" /> Import Data
              </Button>
              <input 
                type="file" 
                accept=".json" 
                className="hidden" 
                ref={fileInputRef}
                onChange={handleImport}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Transfer your data between devices by exporting here and importing on your other device.
            </p>
          </CardContent>
        </Card>

        {/* Storage */}
        <Card className="border-destructive/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <HardDrive className="h-5 w-5" /> Danger Zone
            </CardTitle>
            <CardDescription>Manage your locally saved data.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="destructive" onClick={handleClearData}>
              Clear All Data
            </Button>
            <p className="text-xs text-muted-foreground mt-2">
              This will permanently delete your progress, bookmarks, and settings from this device.
            </p>
          </CardContent>
        </Card>

      </div>
    </div>
  )
}
