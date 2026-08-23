import { describe, expect, it } from "vitest";
import { DomainEventBus } from "@/lib/core/events";

describe("DomainEventBus", () => {
  it("delivers typed events and supports unsubscribe", async () => {
    const bus = new DomainEventBus();
    const received: string[] = [];
    const unsubscribe = bus.subscribe("answer.graded", ({ answerId, score }) => {
      received.push(`${answerId}:${score}`);
    });

    await bus.publish("answer.graded", { answerId: "a-1", score: 0.9 });
    unsubscribe();
    await bus.publish("answer.graded", { answerId: "a-2", score: 0.8 });

    expect(received).toEqual(["a-1:0.9"]);
  });

  it("isolates handler errors from other subscribers and publisher", async () => {
    const received: string[] = [];
    const errors: Array<{ event: string; message: string }> = [];
    const reportingBus = new DomainEventBus({
      onHandlerError: (error, event) => {
        errors.push({ event, message: error instanceof Error ? error.message : String(error) });
      },
    });
    reportingBus.subscribe("mistake.recorded", () => {
      throw new Error("broken subscriber");
    });
    reportingBus.subscribe("mistake.recorded", ({ mistakeId }) => {
      received.push(mistakeId);
    });

    await expect(
      reportingBus.publish("mistake.recorded", { mistakeId: "m-1", conceptId: "c-1" }),
    ).resolves.toBeUndefined();
    expect(received).toEqual(["m-1"]);
    expect(errors).toEqual([{ event: "mistake.recorded", message: "broken subscriber" }]);
  });
});
