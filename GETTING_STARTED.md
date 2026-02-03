# Getting Started in 5 Minutes

Complete setup to your first API call in under 5 minutes.

---

## Step 1: Get Your API Key (1 minute)

1. Go to your dashboard
2. Click "API Keys"
3. Copy your API key (looks like: `key_1a2b3c4d5e6f...`)
4. Save it somewhere safe

```bash
export API_KEY="your-api-key-here"
```

---

## Step 2: Make Your First Request (2 minutes)

### Using cURL (Fastest)

```bash
curl -X POST https://api.example.com/upgrade/analyze \
  -H "Authorization: Bearer $API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "cpuId": "r5-3600",
    "gpuId": "gtx-1660",
    "ramGb": 16,
    "useCase": "gaming",
    "resolution": "1440p"
  }' | jq .
```

### Using JavaScript

```javascript
const response = await fetch("https://api.example.com/upgrade/analyze", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    cpuId: "r5-3600",
    gpuId: "gtx-1660",
    ramGb: 16,
    useCase: "gaming",
    resolution: "1440p",
  }),
});

const result = await response.json();
console.log(result);
```

### Using Python

```python
import requests

response = requests.post(
  'https://api.example.com/upgrade/analyze',
  headers={'Authorization': f'Bearer {api_key}'},
  json={
    'cpuId': 'r5-3600',
    'gpuId': 'gtx-1660',
    'ramGb': 16,
    'useCase': 'gaming',
    'resolution': '1440p'
  }
)

print(response.json())
```

---

## Step 3: Read the Response (2 minutes)

You'll get something like:

```json
{
  "limitingComponent": "gpu",
  "upgradePriority": ["gpu", "ram", "cpu"],
  "estimatedGainPercent": 35,
  "confidence": "high",
  "explanation": "Your GTX 1660 is the primary bottleneck for 1440p gaming. Upgrading to an RTX 2070 Super could yield ~35% performance improvement.",
  "recommendedPsuWattage": 650,
  "recommendedRamGb": null,
  "debug": {
    "cpuScore": 50,
    "gpuScore": 65,
    "cpuEffective": 20,
    "gpuEffective": 53.82,
    "resolutionMultiplier": 1.2,
    "gpuPressureApplied": true
  }
}
```

### What It Means:

| Field                   | Example               | Meaning                               |
| ----------------------- | --------------------- | ------------------------------------- |
| `limitingComponent`     | "gpu"                 | GPU is holding back performance       |
| `estimatedGainPercent`  | 35                    | Upgrading GPU = ~35% faster           |
| `upgradePriority`       | ["gpu", "ram", "cpu"] | Upgrade GPU first, then RAM, then CPU |
| `explanation`           | "Your GTX..."         | Human explanation of results          |
| `confidence`            | "high"                | Result is very accurate               |
| `recommendedPsuWattage` | 650                   | 650W power supply recommended         |

---

## What's Next?

### Integrate Into Your App?

👉 See [INTEGRATION_GUIDE.md](./docs/INTEGRATION_GUIDE.md)

### Need Code Examples?

👉 See [CODE_EXAMPLES.md](./docs/CODE_EXAMPLES.md)

### Want More Details?

👉 See [API_REFERENCE.md](./docs/API_REFERENCE.md)

### Have Questions?

👉 See [FAQ.md](./docs/FAQ.md)

### Still Stuck?

👉 Email support@example.com

---

## Common Errors & Fixes

### ❌ `401 Unauthorized`

**Problem**: API key is wrong or missing  
**Fix**: Check your API key is correct:

```bash
curl -H "Authorization: Bearer YOUR_KEY_HERE" ...
```

### ❌ `400 Bad Request`

**Problem**: You're missing a field or it's invalid  
**Fix**: Make sure you have all 5 fields:

- `cpuId` - Valid CPU ID
- `gpuId` - Valid GPU ID
- `ramGb` - Number between 4-128
- `useCase` - One of: gaming, editing, streaming
- `resolution` - One of: 1080p, 1440p, 4k

### ❌ `404 Not Found`

**Problem**: Invalid CPU or GPU ID  
**Fix**: Get list of valid IDs:

```bash
curl https://api.example.com/debug/models \
  -H "Authorization: Bearer $API_KEY" | jq .
```

---

## Pro Tips

### 1️⃣ Use jq for Pretty Output

```bash
curl ... | jq .
# or specific field
curl ... | jq '.limitingComponent'
```

### 2️⃣ Save Results to File

```bash
curl ... > result.json
```

### 3️⃣ Test Before Integrating

```bash
# Make sure it works
curl -X POST ... -H "Authorization: Bearer $API_KEY" ...
# Then integrate into your app
```

### 4️⃣ Cache Results

Same input always gives same output - save API calls!

```javascript
const cache = {};
function analyze(config) {
  const key = JSON.stringify(config);
  if (cache[key]) return cache[key];
  // ... call API ...
  cache[key] = result;
  return result;
}
```

---

## Available Component IDs

### CPUs

| ID        | Model                |
| --------- | -------------------- |
| i5-12400  | Intel Core i5-12400  |
| i7-12700k | Intel Core i7-12700K |
| i9-12900k | Intel Core i9-12900K |
| r5-3600   | AMD Ryzen 5 3600     |
| r7-5700x  | AMD Ryzen 7 5700X    |
| r9-5950x  | AMD Ryzen 9 5950X    |

Get full list:

```bash
curl https://api.example.com/debug/models \
  -H "Authorization: Bearer $API_KEY" | jq '.cpus'
```

### GPUs

| ID       | Model           |
| -------- | --------------- |
| gtx-1660 | NVIDIA GTX 1660 |
| rtx-2060 | NVIDIA RTX 2060 |
| rtx-3080 | NVIDIA RTX 3080 |
| rx-6700  | AMD RX 6700     |
| rx-6800  | AMD RX 6800     |

Get full list:

```bash
curl https://api.example.com/debug/models \
  -H "Authorization: Bearer $API_KEY" | jq '.gpus'
```

---

## Testing Different Scenarios

### High-End Gaming PC

```bash
curl -X POST https://api.example.com/upgrade/analyze \
  -H "Authorization: Bearer $API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "cpuId": "i9-12900k",
    "gpuId": "rtx-3090-ti",
    "ramGb": 64,
    "useCase": "gaming",
    "resolution": "4k"
  }'
```

### Budget Gaming Build

```bash
curl -X POST https://api.example.com/upgrade/analyze \
  -H "Authorization: Bearer $API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "cpuId": "r5-3600",
    "gpuId": "gtx-1660",
    "ramGb": 16,
    "useCase": "gaming",
    "resolution": "1440p"
  }'
```

### Content Creation Workstation

```bash
curl -X POST https://api.example.com/upgrade/analyze \
  -H "Authorization: Bearer $API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "cpuId": "i9-12900k",
    "gpuId": "rtx-3090-ti",
    "ramGb": 64,
    "useCase": "editing",
    "resolution": "1440p"
  }'
```

### Streaming Setup

```bash
curl -X POST https://api.example.com/upgrade/analyze \
  -H "Authorization: Bearer $API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "cpuId": "r9-5950x",
    "gpuId": "rtx-3060",
    "ramGb": 32,
    "useCase": "streaming",
    "resolution": "1080p"
  }'
```

---

## Documentation Quick Links

| Need              | Document                                                                                          |
| ----------------- | ------------------------------------------------------------------------------------------------- |
| Quick lookup      | [QUICK_REFERENCE.md](./docs/QUICK_REFERENCE.md)                                                   |
| Technical details | [API_REFERENCE.md](./docs/API_REFERENCE.md)                                                       |
| Integration code  | [INTEGRATION_GUIDE.md](./docs/INTEGRATION_GUIDE.md) + [CODE_EXAMPLES.md](./docs/CODE_EXAMPLES.md) |
| Deployment        | [DEPLOYMENT_GUIDE.md](./docs/DEPLOYMENT_GUIDE.md)                                                 |
| Common questions  | [FAQ.md](./docs/FAQ.md)                                                                           |
| All guides        | [INDEX.md](./docs/INDEX.md)                                                                       |

---

## You're Done! 🎉

✅ Made your first API call  
✅ Got a successful response  
✅ Understood what it means

### What's Next?

- **Integrate it**: See [INTEGRATION_GUIDE.md](./docs/INTEGRATION_GUIDE.md)
- **Deploy it**: See [DEPLOYMENT_GUIDE.md](./docs/DEPLOYMENT_GUIDE.md)
- **Build with it**: See [CODE_EXAMPLES.md](./docs/CODE_EXAMPLES.md)
- **Learn more**: See [API_REFERENCE.md](./docs/API_REFERENCE.md)
- **Get help**: See [FAQ.md](./docs/FAQ.md)

---

**Questions?** Email support@example.com  
**Status?** Check https://status.example.com  
**Blog?** Visit https://blog.example.com
