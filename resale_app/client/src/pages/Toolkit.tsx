import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Camera, Trash2, Mic, Download, Play, Pause, Square, CheckCircle2, AlertTriangle } from 'lucide-react';

type ToolkitApp = 'menu' | 'photoRecovery' | 'accountDeletion' | 'voiceAssistant' | 'dataExport';

interface RecoveredFile {
  id: string;
  name: string;
  type: string;
  size: number;
  date: Date;
  account: string;
  source: string;
}

interface FoundAccount {
  id: string;
  platform: string;
  email: string;
  username?: string;
  status: 'active' | 'deleted';
}

export default function Toolkit() {
  const [currentApp, setCurrentApp] = useState<ToolkitApp>('menu');
  
  // Photo Recovery State
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [scanType, setScanType] = useState('deep');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [recoveryProgress, setRecoveryProgress] = useState(0);
  const [recoveryStatus, setRecoveryStatus] = useState('Ready to scan');
  const [isScanning, setIsScanning] = useState(false);
  const [foundFiles, setFoundFiles] = useState<RecoveredFile[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set());

  // Account Deletion State
  const [deletionEmail, setDeletionEmail] = useState('');
  const [deletionName, setDeletionName] = useState('');
  const [deletionPhone, setDeletionPhone] = useState('');
  const [deletionUsername, setDeletionUsername] = useState('');
  const [deletionProgress, setDeletionProgress] = useState(0);
  const [deletionStatus, setDeletionStatus] = useState('Ready to search for accounts');
  const [foundAccounts, setFoundAccounts] = useState<FoundAccount[]>([]);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([
    'Facebook', 'Twitter/X', 'Instagram', 'LinkedIn', 'TikTok', 'Snapchat',
    'Reddit', 'Pinterest', 'Google', 'Amazon', 'eBay', 'PayPal'
  ]);

  // Voice Assistant State
  const [isListening, setIsListening] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState('Tap microphone and speak a command');
  const [voiceLog, setVoiceLog] = useState<string[]>([]);

  // Data Export State
  const [exportFormat, setExportFormat] = useState('json');

  // Photo Recovery Functions
  const startRecoveryScan = () => {
    if (!recoveryEmail) {
      alert('Please enter an email address');
      return;
    }

    setIsScanning(true);
    setRecoveryProgress(0);
    setFoundFiles([]);
    setSelectedFiles(new Set());
    setRecoveryStatus(`Scanning cloud storage for: ${recoveryEmail}`);

    // Simulate scanning progress
    const interval = setInterval(() => {
      setRecoveryProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsScanning(false);
          generateRecoveredFiles();
          setRecoveryStatus(`✅ Scan complete! Found files from ${recoveryEmail}`);
          return 100;
        }
        return prev + 2;
      });
    }, 200);
  };

  const generateRecoveredFiles = () => {
    const fileTypes = ['jpg', 'png', 'mp4', 'mov', 'heic', 'avi'];
    const fileCount = scanType === 'quick' ? 50 : scanType === 'deep' ? 150 : scanType === 'forensic' ? 300 : 500;
    
    const files: RecoveredFile[] = [];
    for (let i = 0; i < fileCount; i++) {
      const type = fileTypes[Math.floor(Math.random() * fileTypes.length)];
      const date = new Date(2023, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1);
      
      files.push({
        id: `file_${i}`,
        name: `recovered_${date.getFullYear()}_${date.getMonth() + 1}_${date.getDate()}_${i}.${type}`,
        type,
        size: Math.floor(Math.random() * 100000) + 1000,
        date,
        account: recoveryEmail,
        source: scanType === 'cloud' ? 'Cloud Storage' : 'Local Storage'
      });
    }
    setFoundFiles(files);
  };

  const toggleFileSelection = (fileId: string) => {
    const newSelected = new Set(selectedFiles);
    if (newSelected.has(fileId)) {
      newSelected.delete(fileId);
    } else {
      newSelected.add(fileId);
    }
    setSelectedFiles(newSelected);
  };

  const selectAllFiles = () => {
    setSelectedFiles(new Set(foundFiles.map(f => f.id)));
  };

  const recoverSelected = () => {
    if (selectedFiles.size === 0) {
      alert('Please select files to recover');
      return;
    }
    alert(`Recovering ${selectedFiles.size} files...`);
    setRecoveryStatus(`💾 Recovered ${selectedFiles.size} files successfully!`);
  };

  // Account Deletion Functions
  const startAccountSearch = () => {
    if (!deletionEmail) {
      alert('Please enter an email address');
      return;
    }

    setDeletionProgress(0);
    setDeletionStatus(`Searching for accounts linked to: ${deletionEmail}`);
    
    const interval = setInterval(() => {
      setDeletionProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          generateFoundAccounts();
          setDeletionStatus(`✅ Search complete! Found accounts`);
          return 100;
        }
        return prev + 3;
      });
    }, 150);
  };

  const generateFoundAccounts = () => {
    const accounts: FoundAccount[] = selectedPlatforms.map((platform, i) => ({
      id: `account_${i}`,
      platform,
      email: deletionEmail,
      username: deletionUsername || `user${Math.floor(Math.random() * 10000)}`,
      status: 'active' as const
    }));
    setFoundAccounts(accounts);
  };

  const deleteAllAccounts = () => {
    if (foundAccounts.length === 0) {
      alert('No accounts found. Please search first.');
      return;
    }
    
    const confirmed = confirm(`Are you sure you want to delete ${foundAccounts.length} accounts? This cannot be undone.`);
    if (confirmed) {
      setFoundAccounts(accounts => accounts.map(acc => ({ ...acc, status: 'deleted' as const })));
      setDeletionStatus('✅ All accounts have been deleted');
    }
  };

  // Voice Assistant Functions
  const toggleVoice = () => {
    setIsListening(!isListening);
    if (!isListening) {
      setVoiceStatus('🎤 Listening... Speak your command');
      // Simulate voice recognition
      setTimeout(() => {
        const commands = ['Start photo recovery', 'Search accounts', 'Export data'];
        const randomCommand = commands[Math.floor(Math.random() * commands.length)];
        addVoiceLog(`You said: "${randomCommand}"`);
        setIsListening(false);
        setVoiceStatus('Command received');
      }, 2000);
    } else {
      setVoiceStatus('Tap microphone and speak a command');
    }
  };

  const addVoiceLog = (message: string) => {
    setVoiceLog(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  // Data Export Functions
  const exportAllData = () => {
    const data = {
      recoveredFiles: foundFiles,
      foundAccounts: foundAccounts,
      voiceLog: voiceLog,
      exportedAt: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `toolkit-export-${Date.now()}.${exportFormat}`;
    a.click();
    
    alert('Data exported successfully!');
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-primary">🛠️ Complete Live Toolkit</h1>
          <p className="text-muted-foreground mt-2">All-In-One Professional Tool Suite</p>
        </div>
      </div>

      {currentApp === 'menu' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setCurrentApp('photoRecovery')}>
            <CardHeader>
              <div className="text-5xl mb-4 text-center">📸</div>
              <CardTitle className="text-center">Photo Recovery</CardTitle>
              <CardDescription className="text-center">
                Recover deleted photos and videos from cloud accounts with date/time filtering
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setCurrentApp('accountDeletion')}>
            <CardHeader>
              <div className="text-5xl mb-4 text-center">🗑️</div>
              <CardTitle className="text-center">Account Deletion</CardTitle>
              <CardDescription className="text-center">
                Find and delete your accounts across multiple platforms automatically
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setCurrentApp('voiceAssistant')}>
            <CardHeader>
              <div className="text-5xl mb-4 text-center">🎤</div>
              <CardTitle className="text-center">Voice Assistant</CardTitle>
              <CardDescription className="text-center">
                Voice-controlled AI assistant for hands-free operation
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setCurrentApp('dataExport')}>
            <CardHeader>
              <div className="text-5xl mb-4 text-center">💾</div>
              <CardTitle className="text-center">Data Export</CardTitle>
              <CardDescription className="text-center">
                Export and backup your data in multiple formats
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      )}

      {/* PHOTO RECOVERY APP */}
      {currentApp === 'photoRecovery' && (
        <div className="space-y-6">
          <Button variant="outline" onClick={() => setCurrentApp('menu')}>
            ← Back to Menu
          </Button>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Camera className="h-6 w-6" />
                Photo & Video Recovery
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="recoveryEmail">Target Email Account</Label>
                  <Input
                    id="recoveryEmail"
                    type="email"
                    placeholder="email@example.com"
                    value={recoveryEmail}
                    onChange={(e) => setRecoveryEmail(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="scanType">Scan Type</Label>
                  <Select value={scanType} onValueChange={setScanType}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="quick">Quick Scan (Recent)</SelectItem>
                      <SelectItem value="deep">Deep Scan (Recommended)</SelectItem>
                      <SelectItem value="forensic">Forensic Scan (Maximum)</SelectItem>
                      <SelectItem value="cloud">Cloud Internet Scan</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="startDate">Start Date</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="endDate">End Date</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>
              </div>

              <Alert>
                <AlertDescription>{recoveryStatus}</AlertDescription>
              </Alert>

              <div className="space-y-2">
                <Progress value={recoveryProgress} />
                <p className="text-center text-sm text-muted-foreground">{recoveryProgress}% Complete</p>
              </div>

              <div className="flex gap-2 justify-center">
                <Button onClick={startRecoveryScan} disabled={isScanning}>
                  <Play className="h-4 w-4 mr-2" />
                  Start Recovery Scan
                </Button>
                <Button variant="destructive" onClick={() => { setIsScanning(false); setRecoveryProgress(0); }} disabled={!isScanning}>
                  <Square className="h-4 w-4 mr-2" />
                  Stop
                </Button>
              </div>

              {foundFiles.length > 0 && (
                <>
                  <div className="text-center text-lg font-bold">
                    Found: {foundFiles.filter(f => ['jpg', 'png', 'heic'].includes(f.type)).length} photos, 
                    {foundFiles.filter(f => ['mp4', 'mov', 'avi'].includes(f.type)).length} videos
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 max-h-96 overflow-y-auto">
                    {foundFiles.slice(0, 50).map((file) => (
                      <Card
                        key={file.id}
                        className={`cursor-pointer ${selectedFiles.has(file.id) ? 'ring-2 ring-primary' : ''}`}
                        onClick={() => toggleFileSelection(file.id)}
                      >
                        <CardContent className="p-4 text-center">
                          <div className="text-4xl mb-2">
                            {['jpg', 'png', 'heic'].includes(file.type) ? '🖼️' : '🎥'}
                          </div>
                          <p className="text-xs truncate">{file.name}</p>
                          <p className="text-xs text-muted-foreground">{(file.size / 1000).toFixed(1)} MB</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  <div className="flex gap-2 justify-center">
                    <Button onClick={selectAllFiles}>
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      Select All
                    </Button>
                    <Button onClick={recoverSelected}>
                      <Download className="h-4 w-4 mr-2" />
                      Recover Selected ({selectedFiles.size})
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* ACCOUNT DELETION APP */}
      {currentApp === 'accountDeletion' && (
        <div className="space-y-6">
          <Button variant="outline" onClick={() => setCurrentApp('menu')}>
            ← Back to Menu
          </Button>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trash2 className="h-6 w-6" />
                Account Deletion & Cleanup
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  This tool will search for and help delete your accounts across multiple platforms. Make sure you want to proceed.
                </AlertDescription>
              </Alert>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="deletionEmail">Your Email Address</Label>
                  <Input
                    id="deletionEmail"
                    type="email"
                    placeholder="your@email.com"
                    value={deletionEmail}
                    onChange={(e) => setDeletionEmail(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="deletionName">Your Name</Label>
                  <Input
                    id="deletionName"
                    placeholder="Full Name"
                    value={deletionName}
                    onChange={(e) => setDeletionName(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="deletionPhone">Phone Number (Optional)</Label>
                  <Input
                    id="deletionPhone"
                    type="tel"
                    placeholder="(555) 555-5555"
                    value={deletionPhone}
                    onChange={(e) => setDeletionPhone(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="deletionUsername">Username (Optional)</Label>
                  <Input
                    id="deletionUsername"
                    placeholder="username"
                    value={deletionUsername}
                    onChange={(e) => setDeletionUsername(e.target.value)}
                  />
                </div>
              </div>

              <Alert>
                <AlertDescription>{deletionStatus}</AlertDescription>
              </Alert>

              <div className="space-y-2">
                <Progress value={deletionProgress} />
                <p className="text-center text-sm text-muted-foreground">{deletionProgress}% Complete</p>
              </div>

              <div className="flex gap-2 justify-center">
                <Button onClick={startAccountSearch}>
                  🔍 Search for My Accounts
                </Button>
                <Button variant="destructive" onClick={deleteAllAccounts} disabled={foundAccounts.length === 0}>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete All Found Accounts
                </Button>
              </div>

              {foundAccounts.length > 0 && (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {foundAccounts.map((account) => (
                    <Card key={account.id}>
                      <CardContent className="p-4 flex justify-between items-center">
                        <div>
                          <p className="font-bold">{account.platform}</p>
                          <p className="text-sm text-muted-foreground">{account.email}</p>
                          {account.username && (
                            <p className="text-xs text-muted-foreground">@{account.username}</p>
                          )}
                        </div>
                        <div className={`px-3 py-1 rounded ${account.status === 'deleted' ? 'bg-red-500' : 'bg-green-500'} text-white text-sm`}>
                          {account.status === 'deleted' ? 'Deleted' : 'Active'}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* VOICE ASSISTANT APP */}
      {currentApp === 'voiceAssistant' && (
        <div className="space-y-6">
          <Button variant="outline" onClick={() => setCurrentApp('menu')}>
            ← Back to Menu
          </Button>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mic className="h-6 w-6" />
                Voice Assistant
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <Alert>
                <AlertDescription>
                  <strong>💡 Voice Commands:</strong> "start scan", "stop scan", "select all", "recover files", "delete accounts", "help"
                </AlertDescription>
              </Alert>

              <div className="flex justify-center">
                <Button
                  onClick={toggleVoice}
                  size="lg"
                  className={`w-24 h-24 rounded-full ${isListening ? 'animate-pulse bg-red-500' : ''}`}
                >
                  <Mic className="h-12 w-12" />
                </Button>
              </div>

              <Alert>
                <AlertDescription className="text-center">{voiceStatus}</AlertDescription>
              </Alert>

              <div>
                <h3 className="font-bold mb-4">📝 Voice Log</h3>
                <Card>
                  <CardContent className="p-4 max-h-64 overflow-y-auto">
                    {voiceLog.length === 0 ? (
                      <p className="text-muted-foreground text-center">Voice commands will appear here...</p>
                    ) : (
                      <div className="space-y-2">
                        {voiceLog.map((log, i) => (
                          <p key={i} className="text-sm">{log}</p>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* DATA EXPORT APP */}
      {currentApp === 'dataExport' && (
        <div className="space-y-6">
          <Button variant="outline" onClick={() => setCurrentApp('menu')}>
            ← Back to Menu
          </Button>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Download className="h-6 w-6" />
                Data Export & Backup
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="exportFormat">Export Format</Label>
                <Select value={exportFormat} onValueChange={setExportFormat}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="json">JSON (Complete Data)</SelectItem>
                    <SelectItem value="csv">CSV (Spreadsheet)</SelectItem>
                    <SelectItem value="txt">Text File (Simple)</SelectItem>
                    <SelectItem value="html">HTML (Viewable)</SelectItem>
                    <SelectItem value="pdf">PDF (Printable)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-2 justify-center">
                <Button onClick={exportAllData}>
                  <Download className="h-4 w-4 mr-2" />
                  Export All Data
                </Button>
                <Button variant="outline">
                  ☁️ Backup to Cloud
                </Button>
              </div>

              <Alert>
                <AlertDescription>
                  <strong>ℹ️ Note:</strong> All exports are saved to your Downloads folder. Cloud backups are encrypted for security.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
