import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/use-toast";
import { Loader2, Save, Eye, EyeOff, Copy, Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const APISetup = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showSecret, setShowSecret] = useState(false);
  const [copied, setCopied] = useState<Record<string, boolean>>({});
  const [formData, setFormData] = useState({
    provider_name: "Uddokta API",
    api_key: "",
    api_secret: "",
    base_url: "https://api.uddokta.com/v1",
    webhook_url: "",
    is_active: true,
  });
  const { toast } = useToast();

  useEffect(() => {
    // In a real implementation, you would fetch existing API configurations
    // For now, we'll just simulate loading
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 500);
    
    return () => clearTimeout(timer);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    
    // In a real implementation, you would save to the database
    // For now, we'll just show a success message
    setTimeout(() => {
      toast({ title: "API configuration saved successfully" });
      setIsSaving(false);
    }, 1000);
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(prev => ({
      ...prev,
      [id]: true
    }));
    setTimeout(() => {
      setCopied(prev => ({
        ...prev,
        [id]: false
      }));
    }, 2000);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Uddokta API Integration */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg sm:text-xl">Uddokta API Integration</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Setup Uddokta API</h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label>Provider Name</Label>
                  <Input
                    value={formData.provider_name}
                    onChange={(e) => setFormData({ ...formData, provider_name: e.target.value })}
                    placeholder="e.g., Uddokta API"
                    required
                  />
                </div>
                <div>
                  <Label>API Key</Label>
                  <Input
                    value={formData.api_key}
                    onChange={(e) => setFormData({ ...formData, api_key: e.target.value })}
                    placeholder="Enter your API key"
                    required
                  />
                </div>
                <div>
                  <Label>API Secret</Label>
                  <div className="relative">
                    <Input
                      type={formData.api_secret && !showSecret ? "password" : "text"}
                      value={formData.api_secret}
                      onChange={(e) => setFormData({ ...formData, api_secret: e.target.value })}
                      placeholder="Enter your API secret"
                      required
                    />
                    {formData.api_secret && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-2 top-1/2 transform -translate-y-1/2"
                        onClick={() => setShowSecret(!showSecret)}
                      >
                        {showSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    )}
                  </div>
                </div>
                <div>
                  <Label>Base URL</Label>
                  <Input
                    value={formData.base_url}
                    onChange={(e) => setFormData({ ...formData, base_url: e.target.value })}
                    placeholder="https://api.uddokta.com/v1"
                    required
                  />
                </div>
                <div>
                  <Label>Webhook URL</Label>
                  <Input
                    value={formData.webhook_url}
                    onChange={(e) => setFormData({ ...formData, webhook_url: e.target.value })}
                    placeholder="https://yourdomain.com/webhook/uddokta"
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={formData.is_active}
                    onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                  />
                  <Label>Active</Label>
                </div>
                <Button type="submit" disabled={isSaving} className="w-full">
                  {isSaving ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Save Configuration
                    </>
                  )}
                </Button>
              </form>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold mb-4">API Endpoints</h3>
              <div className="space-y-4">
                <div className="border rounded-lg p-4">
                  <h4 className="font-medium mb-2">Create Payment</h4>
                  <code className="text-sm bg-muted p-2 rounded block break-all">
                    POST {formData.base_url}/payments
                  </code>
                  <p className="text-sm text-muted-foreground mt-2">
                    Create a new payment request with customer details and amount.
                  </p>
                </div>
                
                <div className="border rounded-lg p-4">
                  <h4 className="font-medium mb-2">Verify Payment</h4>
                  <code className="text-sm bg-muted p-2 rounded block break-all">
                    GET {formData.base_url}/payments/:id
                  </code>
                  <p className="text-sm text-muted-foreground mt-2">
                    Verify the status of a payment using its transaction ID.
                  </p>
                </div>
                
                <div className="border rounded-lg p-4">
                  <h4 className="font-medium mb-2">Webhook</h4>
                  <code className="text-sm bg-muted p-2 rounded block break-all">
                    POST {formData.webhook_url || 'https://yourdomain.com/webhook/uddokta'}
                  </code>
                  <p className="text-sm text-muted-foreground mt-2">
                    Receive real-time payment notifications and updates.
                  </p>
                </div>
              </div>
              
              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <h4 className="font-medium text-blue-800 mb-2">Setup Instructions</h4>
                <ol className="list-decimal list-inside text-sm text-blue-700 space-y-1">
                  <li>Sign up for a Uddokta account at uddokta.com</li>
                  <li>Navigate to Developer/API section</li>
                  <li>Generate API credentials</li>
                  <li>Copy the API Key and Secret</li>
                  <li>Fill in the form on the left with your credentials</li>
                  <li>Set your webhook URL in Uddokta dashboard</li>
                </ol>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Information about API Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg sm:text-xl">About API Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            API configurations are stored securely in your application settings. 
            The Uddokta API integration allows you to process payments directly through their platform.
          </p>
          <div className="mt-4 p-4 bg-yellow-50 rounded-lg">
            <h4 className="font-medium text-yellow-800 mb-2">Note</h4>
            <p className="text-sm text-yellow-700">
              In a production environment, API credentials would be encrypted and stored securely in your database.
              This demo version stores configuration in component state only.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default APISetup;