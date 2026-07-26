"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardBody } from "@/components/ui/card";
import type { Persona } from "@/types";
import { FadeIn } from "@/components/motion/FadeIn";

export function PersonaCard({ persona }: { persona: Persona }) {
  return (
    <FadeIn distance={8} duration={0.4}>
      <Card hover={false}>
        <CardBody>
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-xl bg-primary-soft border border-primary/20 flex items-center justify-center font-semibold text-primary text-sm">
                {persona.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </div>
              <div>
                <p className="font-semibold text-text-primary">{persona.name}</p>
                <p className="text-xs text-text-secondary">
                  {persona.jobTitle} · {persona.industry}
                </p>
              </div>
            </div>
            <Badge>{persona.companySize} employees</Badge>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-4">
            <Stat label="Confidence" value={persona.confidence} />
            <Stat label="Decision Authority" value={persona.decisionAuthority} />
            <Stat label="Technical Knowledge" value={persona.technicalKnowledge} />
            <Stat label="Urgency" value={persona.urgency} />
          </div>

          <div className="space-y-2 text-sm">
            <Detail label="Communication Style" value={persona.communicationStyle} />
            <Detail label="Speaks In" value={persona.speakingStyle} />
            <Detail label="Pain Points" value={persona.painPoints.join(", ")} />
            <Detail label="Likely Objections" value={persona.objectionTypes.join(", ")} />
          </div>
        </CardBody>
      </Card>
    </FadeIn>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl bg-white/5 border border-surface-border px-3 py-2 shadow-sm">
      <p className="text-[11px] text-text-muted mb-0.5 font-medium">{label}</p>
      <p className="font-semibold tabular text-sm text-text-primary">{value}/100</p>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2">
      <span className="text-text-muted min-w-[130px] shrink-0 text-xs font-medium">{label}</span>
      <span className="text-text-secondary capitalize text-sm">{value}</span>
    </div>
  );
}
