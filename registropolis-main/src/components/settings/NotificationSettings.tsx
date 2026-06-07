import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Bell, MessageSquare, AlertCircle, Users, Save, Send, Phone, Info } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const API = '/api';

const NotificationSettings: React.FC = () => {
  const { user, updateUser } = useAuth();

  const [notificationsEnabled, setNotificationsEnabled] = useState(
    user?.notificationsEnabled ?? false
  );
  const [notificationPhone, setNotificationPhone] = useState(
    user?.notificationPhone || user?.phoneNumber || ''
  );
  const [isSaving, setIsSaving] = useState(false);
  const [isTesting, setIsTesting] = useState(false);

  const token = () => localStorage.getItem('auth_token');

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const res = await fetch(`${API}/users/me`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token()}`,
        },
        body: JSON.stringify({ notificationsEnabled, notificationPhone }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to save');
      updateUser({ notificationsEnabled, notificationPhone });
      toast.success('Notification settings saved!');
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleTestNotification = async () => {
    setIsTesting(true);
    try {
      const res = await fetch(`${API}/users/me/test-notification`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token()}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Test failed');
      toast.success(data.message || 'Test WhatsApp sent! Check your phone.');
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Notification Settings</CardTitle>
        <CardDescription>Receive WhatsApp alerts when you get messages or marketplace inquiries</CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">

        {/* WhatsApp Notifications master toggle */}
        <div className="rounded-xl border p-4 space-y-4" style={{ borderColor: notificationsEnabled ? '#25D36633' : undefined, backgroundColor: notificationsEnabled ? '#25D36608' : undefined }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg flex items-center justify-center text-lg" style={{ backgroundColor: '#25D36618' }}>
                💬
              </div>
              <div>
                <Label htmlFor="notificationsEnabled" className="text-sm font-semibold">WhatsApp Notifications</Label>
                <p className="text-xs text-muted-foreground mt-0.5">Buzzer sends you a message on WhatsApp when you're away</p>
              </div>
            </div>
            <Switch
              id="notificationsEnabled"
              checked={notificationsEnabled}
              onCheckedChange={setNotificationsEnabled}
            />
          </div>

          {notificationsEnabled && (
            <div className="space-y-3 pt-1">
              <div>
                <Label htmlFor="notificationPhone" className="text-xs font-semibold text-muted-foreground">WhatsApp Number</Label>
                <div className="relative mt-1.5">
                  <Phone size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="notificationPhone"
                    value={notificationPhone}
                    onChange={e => setNotificationPhone(e.target.value)}
                    placeholder="+1 (868) 555-0100"
                    className="pl-9 text-sm"
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-1">Must be in international format, e.g. +18681234567</p>
              </div>

              {/* Sandbox join instructions */}
              <div className="flex gap-2 rounded-lg p-3 text-xs" style={{ backgroundColor: '#FEF9C3', color: '#854D0E' }}>
                <Info size={13} className="shrink-0 mt-0.5" />
                <span>
                  <strong>First time?</strong> You must join the Twilio WhatsApp sandbox first. Send <strong>"join &lt;sandbox-word&gt;"</strong> to <strong>+1 (415) 523-8886</strong> on WhatsApp, then save and test below.
                </span>
              </div>
            </div>
          )}
        </div>

        {/* What triggers notifications */}
        <div className="space-y-3">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">What triggers alerts</p>

          <div className="flex items-center gap-3 py-2">
            <div className="h-8 w-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#F0F4FF' }}>
              <MessageSquare size={15} className="text-blue-500" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium">New direct messages</p>
              <p className="text-xs text-muted-foreground">When someone sends you a message while you're offline</p>
            </div>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ backgroundColor: '#DCFCE7', color: '#166534' }}>Always</span>
          </div>

          <div className="flex items-center gap-3 py-2">
            <div className="h-8 w-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#FFF7ED' }}>
              <AlertCircle size={15} className="text-orange-500" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium">Marketplace inquiries</p>
              <p className="text-xs text-muted-foreground">When a buyer messages about one of your listings</p>
            </div>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ backgroundColor: '#DCFCE7', color: '#166534' }}>Always</span>
          </div>

          <div className="flex items-center gap-3 py-2">
            <div className="h-8 w-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#F5F3FF' }}>
              <Bell size={15} className="text-violet-500" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium">Rate limit</p>
              <p className="text-xs text-muted-foreground">Max one alert per chat every 5 minutes — no spam</p>
            </div>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ backgroundColor: '#F3F4F6', color: '#374151' }}>5 min cooldown</span>
          </div>
        </div>

      </CardContent>

      <CardFooter className="flex flex-col gap-2 sm:flex-row">
        <Button onClick={handleSave} disabled={isSaving} className="flex-1">
          <Save className="h-4 w-4 mr-2" />
          {isSaving ? 'Saving…' : 'Save Settings'}
        </Button>
        {notificationsEnabled && (
          <Button variant="outline" onClick={handleTestNotification} disabled={isTesting} className="flex-1">
            <Send className="h-4 w-4 mr-2" />
            {isTesting ? 'Sending…' : 'Send Test Message'}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
};

export default NotificationSettings;
