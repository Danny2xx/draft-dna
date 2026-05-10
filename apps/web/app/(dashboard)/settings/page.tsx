"use client";
import { useEffect, useState } from "react";
import { User, Shield, CreditCard, Loader2, Save } from "lucide-react";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import { authApi } from "@/lib/api";
import { setAuth, getUser } from "@/lib/auth";

export default function SettingsPage() {
  const { toast } = useToast();
  const [user, setUser] = useState<any>(null);
  const [name, setName] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    authApi.me().then(u => {
      setUser(u);
      setName(u.name);
    }).catch(() => {
      const cached = getUser();
      if (cached) { setUser(cached); setName(cached.name); }
    });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload: any = {};
      if (name !== user?.name) payload.name = name;
      if (newPassword) {
        if (!currentPassword) { toast("Enter your current password to set a new one", "warning"); setSaving(false); return; }
        payload.current_password = currentPassword;
        payload.new_password = newPassword;
      }
      if (!Object.keys(payload).length) { toast("No changes to save", "warning"); setSaving(false); return; }
      const updated = await authApi.updateMe(payload);
      setUser(updated);
      setAuth(localStorage.getItem("draftdna_token") || "", updated);
      setCurrentPassword("");
      setNewPassword("");
      toast("Account updated");
    } catch (e: any) {
      toast(e?.response?.data?.detail || "Failed to update account", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <TopBar title="Settings" subtitle="Manage your account" />
      <div className="p-6 max-w-2xl mx-auto space-y-6 animate-fade-in">
        {/* Account */}
        <div className="bg-white rounded-xl border shadow-sm p-6">
          <div className="flex items-center gap-2 mb-5">
            <User className="w-4 h-4 text-slate-500" />
            <h3 className="font-semibold">Account details</h3>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Full name</label>
              <Input value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
              <Input value={user?.email || ""} disabled className="bg-slate-50 text-slate-500" />
              <p className="text-xs text-slate-400 mt-1">Email cannot be changed</p>
            </div>
            <div className="pt-3 border-t">
              <p className="text-sm font-medium text-slate-700 mb-3">Change password</p>
              <div className="space-y-3">
                <Input type="password" placeholder="Current password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} />
                <Input type="password" placeholder="New password (min 8 characters)" value={newPassword} onChange={e => setNewPassword(e.target.value)} />
              </div>
            </div>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />Saving...</> : <><Save className="w-4 h-4 mr-2" />Save changes</>}
            </Button>
          </div>
        </div>

        {/* Plan */}
        <div className="bg-white rounded-xl border shadow-sm p-6">
          <div className="flex items-center gap-2 mb-4">
            <CreditCard className="w-4 h-4 text-slate-500" />
            <h3 className="font-semibold">Plan & billing</h3>
          </div>
          <div className="bg-purple-50 border border-purple-200 rounded-xl p-4 mb-4">
            <div className="flex items-center justify-between mb-2">
              <p className="font-semibold text-purple-800">{user?.plan === "free" ? "Free Plan" : user?.plan}</p>
              <Badge variant="default">Active</Badge>
            </div>
            <div className="space-y-1 text-sm text-purple-700">
              <p>• 2 projects per month</p>
              <p>• 1 writing style profile</p>
              <p>• Basic export (DOCX)</p>
            </div>
          </div>
          <Button variant="outline" className="w-full">Upgrade to Student Plan — £8/month</Button>
        </div>

        {/* Responsible AI */}
        <div className="bg-white rounded-xl border shadow-sm p-6">
          <div className="flex items-center gap-2 mb-4">
            <Shield className="w-4 h-4 text-slate-500" />
            <h3 className="font-semibold">Responsible AI commitment</h3>
          </div>
          <div className="space-y-3 text-sm text-slate-600">
            {[
              "DraftDNA does not bypass Turnitin, AI detectors, or plagiarism tools",
              "We do not generate fake references or invent sources",
              "Academic mode requires your own ideas and notes before drafting",
              "We do not use your uploaded documents to train AI models",
              "All your documents are private and accessible only to you",
            ].map(p => (
              <div key={p} className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-purple-500 mt-2 flex-shrink-0" />
                {p}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
