import { useState, useEffect } from 'react';
import PageHeader from '@/components/layout/PageHeader';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Info } from 'lucide-react';

export default function Settings() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);

  // Notification settings
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [desktopNotifications, setDesktopNotifications] = useState(false);
  const [notificationFrequency, setNotificationFrequency] = useState('immediate');

  // Display settings
  const [darkMode, setDarkMode] = useState(false);
  const [language, setLanguage] = useState('it');
  const [dateFormat, setDateFormat] = useState('DD/MM/YYYY');

  // Export settings
  const [defaultExportFormat, setDefaultExportFormat] = useState('excel');
  const [includeRuleDetails, setIncludeRuleDetails] = useState(true);

  // Simulate loading
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 300);
    return () => clearTimeout(timer);
  }, []);

  const handleSave = () => {
    toast({
      title: "Impostazioni Salvate",
      description: "Le tue preferenze sono state aggiornate con successo (mock)",
    });
  };

  const handleReset = () => {
    setEmailNotifications(true);
    setDesktopNotifications(false);
    setNotificationFrequency('immediate');
    setDarkMode(false);
    setLanguage('it');
    setDateFormat('DD/MM/YYYY');
    setDefaultExportFormat('excel');
    setIncludeRuleDetails(true);

    toast({
      title: "Impostazioni Ripristinate",
      description: "Tutte le impostazioni sono state ripristinate ai valori predefiniti",
    });
  };

  if (isLoading) {
    return (
      <div>
        <PageHeader 
          title="Impostazioni"
          subtitle="Configurazione dell'applicazione"
          breadcrumb={[
            { label: 'Home', href: '/' },
            { label: 'Impostazioni' }
          ]}
        />
        <div className="p-6 space-y-6 max-w-4xl">
          <LoadingSkeleton type="card" />
          <LoadingSkeleton type="card" />
          <LoadingSkeleton type="card" />
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Impostazioni"
        subtitle="Configurazione dell'applicazione"
        breadcrumb={[
          { label: 'Home', href: '/' },
          { label: 'Impostazioni' }
        ]}
      />

      <div className="p-6 space-y-6 max-w-4xl">
        {/* Notifications Card */}
        <Card>
          <CardHeader>
            <CardTitle>Notifiche</CardTitle>
            <CardDescription>
              Gestisci come ricevere le notifiche sull'elaborazione dei documenti
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="email-notifications" className="text-base">
                  Notifiche email
                </Label>
                <p className="text-sm text-slate-500">
                  Ricevi avvisi email per i risultati della validazione documenti
                </p>
              </div>
              <Switch
                id="email-notifications"
                checked={emailNotifications}
                onCheckedChange={setEmailNotifications}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="desktop-notifications" className="text-base">
                  Notifiche desktop
                </Label>
                <p className="text-sm text-slate-500">
                  Mostra notifiche del browser per aggiornamenti in tempo reale
                </p>
              </div>
              <Switch
                id="desktop-notifications"
                checked={desktopNotifications}
                onCheckedChange={setDesktopNotifications}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="notification-frequency">Frequenza notifiche</Label>
              <Select value={notificationFrequency} onValueChange={setNotificationFrequency}>
                <SelectTrigger id="notification-frequency">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="immediate">Immediata</SelectItem>
                  <SelectItem value="daily">Riepilogo giornaliero</SelectItem>
                  <SelectItem value="weekly">Riepilogo settimanale</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-sm text-slate-500">
                Con quale frequenza vuoi ricevere i riepiloghi delle notifiche
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Display Card */}
        <Card>
          <CardHeader>
            <CardTitle>Visualizzazione</CardTitle>
            <CardDescription>
              Personalizza l'aspetto e la lingua dell'applicazione
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5 flex items-center gap-2">
                <div>
                  <Label htmlFor="dark-mode" className="text-base">
                    Modalità scura
                  </Label>
                  <p className="text-sm text-slate-500">
                    Abilita il tema scuro per l'interfaccia
                  </p>
                </div>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className="h-4 w-4 text-slate-400" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Disponibile prossimamente</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              <Switch
                id="dark-mode"
                checked={darkMode}
                onCheckedChange={setDarkMode}
                disabled
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="language">Lingua</Label>
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger id="language">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="it">Italiano</SelectItem>
                  <SelectItem value="en">English</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-sm text-slate-500">
                Seleziona la lingua preferita per l'interfaccia
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="date-format">Formato data</Label>
              <Select value={dateFormat} onValueChange={setDateFormat}>
                <SelectTrigger id="date-format">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DD/MM/YYYY">GG/MM/AAAA (31/12/2024)</SelectItem>
                  <SelectItem value="MM/DD/YYYY">MM/GG/AAAA (12/31/2024)</SelectItem>
                  <SelectItem value="YYYY-MM-DD">AAAA-MM-GG (2024-12-31)</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-sm text-slate-500">
                Scegli come visualizzare le date nell'applicazione
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Export Card */}
        <Card>
          <CardHeader>
            <CardTitle>Esportazione</CardTitle>
            <CardDescription>
              Configura le impostazioni predefinite per l'esportazione dei dati
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="export-format">Formato esportazione predefinito</Label>
              <Select value={defaultExportFormat} onValueChange={setDefaultExportFormat}>
                <SelectTrigger id="export-format">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="csv">CSV (Valori separati da virgola)</SelectItem>
                  <SelectItem value="excel">Excel (.xlsx)</SelectItem>
                  <SelectItem value="pdf">Documento PDF</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-sm text-slate-500">
                Il formato file predefinito per l'esportazione dei dati
              </p>
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="include-rule-details" className="text-base">
                  Includi dettagli regole nelle esportazioni
                </Label>
                <p className="text-sm text-slate-500">
                  Aggiungi informazioni dettagliate sulla validazione delle regole nei file esportati
                </p>
              </div>
              <Switch
                id="include-rule-details"
                checked={includeRuleDetails}
                onCheckedChange={setIncludeRuleDetails}
              />
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex justify-between items-center pt-4">
          <Button variant="outline" onClick={handleReset}>
            Ripristina Predefiniti
          </Button>
          <Button onClick={handleSave}>
            Salva Impostazioni
          </Button>
        </div>

        {/* Info Notice */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex gap-3">
            <Info className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-900">
              <p className="font-medium mb-1">Impostazioni Mock</p>
              <p className="text-blue-700">
                Queste impostazioni sono solo a scopo dimostrativo. Le modifiche non vengono salvate e verranno ripristinate al ricaricamento della pagina.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Made with Bob
