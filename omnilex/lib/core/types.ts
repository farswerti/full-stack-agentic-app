import { z } from "zod";
import type { DomainEventName } from "@/lib/core/events";

export type UniverseId = string;
export type LocaleId = string;
export type JurisdictionId = string;

export const PROVIDER_CAPABILITIES = [
  "reasoning",
  "fast",
  "translation",
  "embeddings",
  "speech",
] as const;
export type ProviderCapability = (typeof PROVIDER_CAPABILITIES)[number];

export const agentRoles = [
  "professor",
  "opposing-counsel",
  "judge",
  "witness",
  "client",
  "mediator",
] as const;
export type AgentRole = (typeof agentRoles)[number];

export interface RouteDescriptor {
  segment: string;
  labelKey: string;
}

export interface NavDescriptor {
  icon: string;
  labelKey: string;
  order: number;
}

export interface OmnilexModule {
  id: string;
  kind: "universe" | "module";
  universe: UniverseId;
  version: string;
  routes: RouteDescriptor[];
  nav?: NavDescriptor;
  capabilities: string[];
  requires: string[];
  jurisdictions: JurisdictionId[] | "*";
  languages: LocaleId[] | "*";
  events: DomainEventName[];
}

export const routeDescriptorSchema = z.object({
  segment: z.string().min(1),
  labelKey: z.string().min(1),
});

export const navDescriptorSchema = z.object({
  icon: z.string().min(1),
  labelKey: z.string().min(1),
  order: z.number().int(),
});

export const omnilexModuleSchema = z.object({
  id: z.string().min(1),
  kind: z.enum(["universe", "module"]),
  universe: z.string().min(1),
  version: z.string().min(1),
  routes: z.array(routeDescriptorSchema),
  nav: navDescriptorSchema.optional(),
  capabilities: z.array(z.string().min(1)),
  requires: z.array(z.string().min(1)),
  jurisdictions: z.union([z.literal("*"), z.array(z.string().min(1))]),
  languages: z.union([z.literal("*"), z.array(z.string().min(1))]),
  events: z.array(z.string().min(1)) as z.ZodType<DomainEventName[]>,
}) satisfies z.ZodType<OmnilexModule>;

export interface AgentDescriptor {
  id: string;
  role: AgentRole;
  personality: Record<string, number>;
  requiredProviderCapabilities: ProviderCapability[];
}

export const agentDescriptorSchema = z.object({
  id: z.string().min(1),
  role: z.enum(agentRoles),
  personality: z.record(z.number().min(0).max(1)),
  requiredProviderCapabilities: z.array(z.enum(PROVIDER_CAPABILITIES)),
}) satisfies z.ZodType<AgentDescriptor>;
