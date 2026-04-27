import { describe, it, expect } from 'vitest'
import { marketingAgents } from '@/lib/agents'

describe('Dashboard data sources', () => {
  it('marketingAgents has at least 4 agents with required fields', () => {
    expect(marketingAgents.length).toBeGreaterThanOrEqual(4)
    for (const agent of marketingAgents) {
      expect(agent.id).toBeTruthy()
      expect(agent.name).toBeTruthy()
      expect(agent.role).toBeTruthy()
      expect(agent.icon).toBeTruthy()
    }
  })

  it('all agents have color defined', () => {
    for (const agent of marketingAgents) {
      expect(agent.color).toBeTruthy()
    }
  })
})
