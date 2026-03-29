import type { BaseAgent } from "./base-agent.js";
import { logger } from "../utils/logger.js";

/**
 * Simple agent registry that maps agent names to their instances.
 * Used by the pipeline to look up agents by name at runtime.
 */
export class AgentRegistry {
  private agents = new Map<string, BaseAgent<unknown, unknown>>();

  /**
   * Register an agent instance under its name.
   */
  register(agent: BaseAgent<unknown, unknown>): void {
    if (this.agents.has(agent.name)) {
      logger.warn({ agent: agent.name }, "Overwriting existing agent registration");
    }
    this.agents.set(agent.name, agent);
    logger.debug({ agent: agent.name }, "Agent registered");
  }

  /**
   * Retrieve a registered agent by name.
   * Throws if the agent is not found.
   */
  get<TInput, TOutput>(name: string): BaseAgent<TInput, TOutput> {
    const agent = this.agents.get(name);
    if (!agent) {
      throw new Error(`Agent "${name}" is not registered`);
    }
    return agent as BaseAgent<TInput, TOutput>;
  }

  /**
   * Check whether an agent is registered.
   */
  has(name: string): boolean {
    return this.agents.has(name);
  }

  /**
   * List all registered agent names.
   */
  names(): string[] {
    return Array.from(this.agents.keys());
  }
}
