# Feature Ideas

## API Credits Display

**Status:** 💡 Idea
**Priority:** Medium
**Complexity:** Medium

### Concept

Display remaining API credits for OpenAI and Anthropic in the top-right corner of the UI. This would be visible to all users (user-agnostic) and show platform-wide credit balance.

### Problem

Neither OpenAI nor Anthropic provide public APIs to check remaining credit balances. The only way to see credits is through their dashboards.

### Proposed Solution

Track API spending locally using TokenLens cost data that's already being collected per-request.

**Formula:** `Remaining Credits = Initial Credits - Total Spent`

### Implementation Plan

#### 1. Database Schema

Add `platform_spending` table:

```sql
CREATE TABLE platform_spending (
  id SERIAL PRIMARY KEY,
  provider TEXT NOT NULL, -- 'openai' or 'anthropic'
  initial_credits_usd DECIMAL(10, 2) NOT NULL,
  total_spent_usd DECIMAL(10, 6) NOT NULL DEFAULT 0,
  last_reset_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);
```

#### 2. Cost Tracking

Modify `src/app/(chat)/api/chat/route.ts:233-241` to save costs after each request:

```typescript
const summary = getUsage({ modelId, usage, providers });
finalMergedUsage = { ...usage, ...summary, modelId } as AppUsage;

// Save cost to platform spending
if (finalMergedUsage.costUSD?.totalUSD) {
  await incrementPlatformSpending({
    provider: modelId.startsWith('gpt') ? 'openai' : 'anthropic',
    costUSD: finalMergedUsage.costUSD.totalUSD
  });
}
```

#### 3. API Endpoint

Create `GET /api/credits`:

```json
{
  "openai": {
    "initial": 100.00,
    "spent": 23.45,
    "remaining": 76.55,
    "percentUsed": 23.45
  },
  "anthropic": {
    "initial": 50.00,
    "spent": 12.30,
    "remaining": 37.70,
    "percentUsed": 24.60
  }
}
```

#### 4. UI Component

Add to header/navbar:

```tsx
<CreditsDisplay>
  <div>OpenAI: $76.55 remaining</div>
  <div>Anthropic: $37.70 remaining</div>
  <Progress value={23.45} /> {/* % used */}
</CreditsDisplay>
```

#### 5. Configuration

Add to `.env.local`:

```bash
# Set these when adding credits to provider accounts
OPENAI_INITIAL_CREDITS=100.00
ANTHROPIC_INITIAL_CREDITS=50.00
```

### Advantages

- ✅ Accurate per-request costs via TokenLens
- ✅ Real-time updates after each API call
- ✅ User-agnostic (platform-wide visibility)
- ✅ No external API dependencies
- ✅ Works with both OpenAI and Anthropic

### Limitations

- ⚠️ **Not 100% accurate** - estimates based on token pricing
- ⚠️ Doesn't account for:
  - Failed requests that still incurred charges
  - Direct API calls outside this app
  - Batch API discounts
  - Special pricing tiers
- ⚠️ Requires manual reset when adding credits
- ⚠️ Can drift over time (recommend monthly sync with dashboard)

### Estimated Effort

**Time:** 2-3 hours
**Tasks:**
1. Database migration (15 min)
2. Database queries (20 min)
3. Modify chat route (15 min)
4. Create API endpoint (30 min)
5. UI component (45 min)
6. Testing (30 min)

### Notes

The app already uses TokenLens to calculate per-request costs (visible in the context dropdown during chat). This feature would aggregate those costs and display them globally.

---
