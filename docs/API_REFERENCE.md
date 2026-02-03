# API Reference

Complete technical documentation for all endpoints.

---

## Overview

| Endpoint            | Method | Auth | Purpose                          |
| ------------------- | ------ | ---- | -------------------------------- |
| `/upgrade/analyze`  | POST   | ✓    | Analyze bottleneck and upgrades  |
| `/upgrade/docs`     | GET    | ✗    | API documentation                |
| `/pricing/insights` | POST   | ✓    | Get price insights (coming soon) |
| `/pricing/docs`     | GET    | ✗    | Pricing API docs                 |
| `/debug/models`     | GET    | ✗    | CPU/GPU model counts             |
| `/`                 | GET    | ✗    | Health check                     |

---

## POST /upgrade/analyze

Analyzes a PC configuration and identifies bottlenecks.

### Request

**Headers**:

```
Authorization: Bearer <API_KEY>
Content-Type: application/json
```

**Body** (JSON):

```typescript
{
  cpuId: string; // CPU model ID (required)
  gpuId: string; // GPU model ID (required)
  ramGb: number; // RAM in GB, 4-128 (required)
  useCase: string; // "gaming", "editing", "streaming" (required)
  resolution: string; // "1080p", "1440p", "4k" (required)
}
```

### Example Request

```bash
curl -X POST http://localhost:3000/upgrade/analyze \
  -H "Authorization: Bearer secret-key-123" \
  -H "Content-Type: application/json" \
  -d '{
    "cpuId": "r5-3600",
    "gpuId": "gtx-1660",
    "ramGb": 16,
    "useCase": "gaming",
    "resolution": "1440p"
  }'
```

### Response

**Status**: 200 OK

**Body** (JSON):

```typescript
{
  limitingComponent: "gpu" | "cpu" | "balanced"
  upgradePriority: ("gpu" | "cpu" | "ram")[]
  estimatedGainPercent: number
  confidence: "low" | "medium" | "high"
  explanation: string
  recommendedPsuWattage: number
  recommendedRamGb: number | null
  debug: {
    cpuScore: number
    gpuScore: number
    cpuEffective: number
    gpuEffective: number
    resolutionMultiplier: number
    gpuPressureApplied: boolean
  }
}
```

### Example Response

```json
{
  "limitingComponent": "gpu",
  "upgradePriority": ["gpu"],
  "estimatedGainPercent": 28,
  "confidence": "high",
  "explanation": "GPU performance is significantly lower than CPU for gaming at 1440p gaming. Upgrading your GPU could yield approximately 28% performance improvement.",
  "recommendedPsuWattage": 550,
  "recommendedRamGb": null,
  "debug": {
    "cpuScore": 680,
    "gpuScore": 390,
    "cpuEffective": 272,
    "gpuEffective": 322.92,
    "resolutionMultiplier": 1.2,
    "gpuPressureApplied": true
  }
}
```

### Response Fields Explained

| Field                        | Type         | Description                                                                      |
| ---------------------------- | ------------ | -------------------------------------------------------------------------------- |
| `limitingComponent`          | string       | Which component limits performance (CPU, GPU, or balanced)                       |
| `upgradePriority`            | array        | Components to upgrade in order of priority                                       |
| `estimatedGainPercent`       | number       | Expected FPS/performance increase (0-60%)                                        |
| `confidence`                 | string       | Confidence level of recommendation (high=1 priority, medium=multiple priorities) |
| `explanation`                | string       | Human-readable explanation of the analysis                                       |
| `recommendedPsuWattage`      | number       | Recommended PSU wattage for the setup                                            |
| `recommendedRamGb`           | number\|null | RAM upgrade recommendation (null = sufficient)                                   |
| `debug.cpuScore`             | number       | Raw CPU performance score                                                        |
| `debug.gpuScore`             | number       | Raw GPU performance score                                                        |
| `debug.cpuEffective`         | number       | CPU score after applying weights                                                 |
| `debug.gpuEffective`         | number       | GPU score after applying weights & pressure                                      |
| `debug.resolutionMultiplier` | number       | GPU load multiplier for selected resolution                                      |
| `debug.gpuPressureApplied`   | boolean      | Whether gaming pressure (+15%) was applied                                       |

### Error Responses

#### 400 Bad Request - Invalid Input

```json
{
  "error": "Validation failed",
  "details": [
    {
      "field": "ramGb",
      "message": "ramGb must be at least 4 GB"
    },
    {
      "field": "useCase",
      "message": "useCase must be 'gaming', 'editing', or 'streaming'"
    }
  ]
}
```

**Common validation errors**:

- `cpuId` or `gpuId`: Component ID not found in database
- `ramGb`: Not an integer, less than 4, or greater than 128
- `useCase`: Invalid value (must be gaming, editing, streaming)
- `resolution`: Invalid value (must be 1080p, 1440p, 4k)

#### 401 Unauthorized - Missing/Invalid API Key

```json
{
  "error": "Missing Authorization header",
  "message": "Include: Authorization: Bearer <API_KEY>"
}
```

or

```json
{
  "error": "Invalid API key",
  "message": "The provided API key is not authorized"
}
```

---

## GET /upgrade/docs

Returns OpenAPI-style documentation for the upgrade analysis endpoint.

### Request

```bash
curl http://localhost:3000/upgrade/docs
```

### Response

```json
{
  "endpoint": "POST /upgrade/analyze",
  "method": "POST",
  "authentication": "Bearer token in Authorization header",
  "requestSchema": { ... },
  "exampleRequest": { ... },
  "exampleResponse": { ... }
}
```

---

## GET /debug/models

Returns count of available CPU and GPU models.

### Request

```bash
curl http://localhost:3000/debug/models
```

### Response

```json
{
  "cpus": 2,
  "gpus": 1
}
```

---

## GET /

Health check endpoint.

### Request

```bash
curl http://localhost:3000/
```

### Response

```json
{
  "status": "ok"
}
```

---

## Available Components

### CPUs

| ID        | Name         | Score | TDP | Cores | Threads |
| --------- | ------------ | ----- | --- | ----- | ------- |
| `r5-3600` | Ryzen 5 3600 | 680   | 65W | 6     | 12      |
| `r5-5600` | Ryzen 5 5600 | 680   | 65W | 6     | 12      |

### GPUs

| ID         | Name     | Score | TDP  |
| ---------- | -------- | ----- | ---- |
| `gtx-1660` | GTX 1660 | 390   | 120W |

**Note**: More components can be added to `src/data/cpu.ts` and `src/data/gpu.ts`

---

## Use Case Weights

The analysis applies different weights based on the use case:

| Use Case  | CPU Weight | GPU Weight |
| --------- | ---------- | ---------- |
| Gaming    | 40%        | 60%        |
| Editing   | 60%        | 40%        |
| Streaming | 50%        | 50%        |

Gaming gives GPU more weight because games are typically GPU-bound. Editing gives CPU more weight for encoding/processing.

---

## Resolution Multipliers

GPU load increases with resolution:

| Resolution | Multiplier |
| ---------- | ---------- |
| 1080p      | 1.0x       |
| 1440p      | 1.2x       |
| 4K         | 1.5x       |

Higher resolutions stress the GPU more, so it gets a higher effective score.

---

## Gaming Pressure Adjustment

For gaming workloads, GPU score is multiplied by **1.15** to reflect the reality that games stress GPUs significantly.

This affects:

- Bottleneck detection (easier to identify GPU bottleneck)
- Gain calculations (GPU upgrades show higher gains)
- Only applies when `useCase === "gaming"`

---

## Rate Limiting

**Current**: No built-in rate limiting (implement at proxy/firewall level)

**Recommended for production**:

- 100 requests per minute per API key
- 1,000 requests per day per API key
- Return 429 Too Many Requests when limit exceeded

---

## Response Latency

**Expected**: < 50ms per request (no database calls)

**Bottlenecks** (if any):

- Component lookup (array search) - O(n)
- Validation - O(1)
- Calculation - O(1)

---

## Changelog

### v1.0.0 (Current)

- ✓ Bottleneck analysis
- ✓ Upgrade recommendations
- ✓ Human-readable explanations
- ✓ API key authentication
- ✓ Input validation
- ✓ Debug information

### Future (Planned)

- [ ] Price Intelligence API
- [ ] Historical pricing data
- [ ] Component database expansion
- [ ] Rate limiting
- [ ] Usage analytics
- [ ] Webhook notifications

---

## Support

For issues or questions:

1. Check [Code Examples](./CODE_EXAMPLES.md)
2. Review [Integration Guide](./INTEGRATION_GUIDE.md)
3. Inspect debug fields in response for troubleshooting
