"use client";

import { Button } from "@/components/ui/button";
import { useState } from "react";
import { User, Mail, Copy, RotateCcw, ToggleLeft, ToggleRight, Webhook, KeyRound } from "lucide-react";

export default function DashboardSettings() {
  const [name, setName] = useState("Jane Doe");
  const [email, setEmail] = useState("jane@example.com");
  const [coachingStyle, setCoachingStyle] = useState("Supportive");
  const [voiceOutput, setVoiceOutput] = useState("Professional Female");
  const [crmSync, setCrmSync] = useState(false);
  const [webhookUrl, setWebhookUrl] = useState("");
  const apiKey = "sk-••••••••••••••••";

  return (
    <div className="max-w-3xl">
      <div className="mb-8">
        <h1 className="text-xl font-semibold text-white">Settings</h1>
        <p className="text-xs text-zinc-500">Manage your account preferences and configuration.</p>
      </div>

      <div className="space-y-6">
        <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-6">
          <h2 className="text-sm font-semibold mb-4 text-white">Personal Profile</h2>
          <div className="flex items-start gap-6">
            <div className="shrink-0">
              <div className="w-16 h-16 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 font-bold text-xl">
                JD
              </div>
            </div>
            <div className="flex-1 space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1.5 text-zinc-400">
                  <User className="w-3.5 h-3.5 inline mr-1" /> Full Name
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm outline-none transition-all duration-200 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 text-white placeholder-zinc-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5 text-zinc-400">
                  <Mail className="w-3.5 h-3.5 inline mr-1" /> Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm outline-none transition-all duration-200 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 text-white placeholder-zinc-500"
                />
              </div>
              <Button size="sm">Update Profile</Button>
            </div>
          </div>
        </div>

        <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-6">
          <h2 className="text-sm font-semibold mb-4 text-white">AI Coach Configuration</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1.5 text-zinc-400">Coaching Style</label>
              <select
                value={coachingStyle}
                onChange={(e) => setCoachingStyle(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm outline-none transition-all duration-200 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 appearance-none text-zinc-300"
              >
                <option className="bg-zinc-900 text-white">Supportive</option>
                <option className="bg-zinc-900 text-white">Direct / Strict</option>
                <option className="bg-zinc-900 text-white">Analytical</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5 text-zinc-400">Voice Output</label>
              <select
                value={voiceOutput}
                onChange={(e) => setVoiceOutput(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm outline-none transition-all duration-200 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 appearance-none text-zinc-300"
              >
                <option className="bg-zinc-900 text-white">Professional Female</option>
                <option className="bg-zinc-900 text-white">Casual Male</option>
                <option className="bg-zinc-900 text-white">Neutral</option>
              </select>
            </div>
          </div>
        </div>

        <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-6">
          <h2 className="text-sm font-semibold mb-4 text-white">Integrations &amp; Developers</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-white">Sync with CRM</p>
                <p className="text-xs mt-0.5 text-zinc-500">Push call summaries and scores to your CRM.</p>
              </div>
              <button
                onClick={() => setCrmSync(!crmSync)}
                className="transition-colors"
                style={{ color: crmSync ? "#3b82f6" : "#71717a" }}
              >
                {crmSync ? <ToggleRight className="w-8 h-8" /> : <ToggleLeft className="w-8 h-8" />}
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5 flex items-center gap-1.5 text-zinc-400">
                <Webhook className="w-3.5 h-3.5" /> Webhook URL
              </label>
              <input
                value={webhookUrl}
                onChange={(e) => setWebhookUrl(e.target.value)}
                placeholder="https://your-api.com/webhook"
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm outline-none transition-all duration-200 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 text-white placeholder-zinc-500"
              />
              <p className="text-xs mt-1 text-zinc-500">Receive automated call summaries and analytics payloads.</p>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5 flex items-center gap-1.5 text-zinc-400">
                <KeyRound className="w-3.5 h-3.5" /> API Key
              </label>
              <div className="flex items-center gap-2">
                <input
                  readOnly
                  value={apiKey}
                  className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm outline-none select-all cursor-text text-zinc-500"
                />
                <button
                  className="rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm font-medium transition-colors hover:bg-white/10 flex items-center gap-1.5 text-zinc-400"
                >
                  <Copy className="w-4 h-4" />
                  Copy
                </button>
                <button
                  className="rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm font-medium transition-colors hover:bg-white/10 flex items-center gap-1.5 text-zinc-400"
                >
                  <RotateCcw className="w-4 h-4" />
                  Regenerate
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
