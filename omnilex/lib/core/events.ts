export interface DomainEventMap {
  "answer.graded": { answerId: string; score: number };
  "mistake.recorded": { mistakeId: string; conceptId?: string };
  "resource.ingested": { resourceId: string };
  "case.completed": { caseId: string; outcome: string };
  "mastery.changed": { userId: string; competencyId: string; score: number };
}

export const DOMAIN_EVENT_NAMES = [
  "answer.graded",
  "mistake.recorded",
  "resource.ingested",
  "case.completed",
  "mastery.changed",
] as const;
export type DomainEventName = keyof DomainEventMap;
export function isDomainEventName(value: string): value is DomainEventName {
  return (DOMAIN_EVENT_NAMES as readonly string[]).includes(value);
}
export type EventHandler<K extends DomainEventName> = (
  payload: DomainEventMap[K],
) => void | Promise<void>;

export type EventHandlerErrorReporter = (error: unknown, event: DomainEventName) => void;

export class DomainEventBus {
  private readonly handlers = new Map<DomainEventName, Set<EventHandler<DomainEventName>>>();
  private readonly reportHandlerError: EventHandlerErrorReporter;

  constructor(
    options: { onHandlerError?: EventHandlerErrorReporter } = {},
  ) {
    this.reportHandlerError = options.onHandlerError ?? ((error, event) => console.error(
      `Domain event handler failed for "${event}"`,
      error,
    ));
  }

  subscribe<K extends DomainEventName>(event: K, handler: EventHandler<K>): () => void {
    const eventHandlers = this.handlers.get(event) ?? new Set<EventHandler<DomainEventName>>();
    eventHandlers.add(handler as EventHandler<DomainEventName>);
    this.handlers.set(event, eventHandlers);
    return () => eventHandlers.delete(handler as EventHandler<DomainEventName>);
  }

  async publish<K extends DomainEventName>(event: K, payload: DomainEventMap[K]): Promise<void> {
    const handlers = Array.from(this.handlers.get(event) ?? []);
    await Promise.all(
      handlers.map(async (handler) => {
        try {
          await handler(payload);
        } catch (error) {
          this.reportHandlerError(error, event);
        }
      }),
    );
  }
}
