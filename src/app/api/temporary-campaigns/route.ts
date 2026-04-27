import { NextRequest, NextResponse } from 'next/server'
import { readTemporaryCampaigns, saveTemporaryCampaign } from '@/lib/persistence'
import type { TemporaryCampaign } from '@/lib/repository'

// GET /api/temporary-campaigns
export async function GET() {
  const campaigns = await readTemporaryCampaigns()
  return NextResponse.json(campaigns)
}

// POST /api/temporary-campaigns
export async function POST(request: NextRequest) {
  const body = (await request.json()) as Partial<TemporaryCampaign>

  if (!body.name) {
    return NextResponse.json({ error: 'name is required' }, { status: 400 })
  }
  if (!body.validUntil || body.validUntil <= Date.now()) {
    return NextResponse.json({ error: 'validUntil must be a future timestamp' }, { status: 400 })
  }

  const campaign: TemporaryCampaign = {
    id: body.id ?? `tc-${Date.now()}`,
    name: body.name,
    description: body.description ?? '',
    validUntil: body.validUntil,
    createdAt: Date.now(),
  }

  await saveTemporaryCampaign(campaign)
  return NextResponse.json(campaign, { status: 201 })
}
