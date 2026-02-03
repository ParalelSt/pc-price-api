# PC Upgrade Advisor API

> **Production-Grade, Deterministic Analysis Engine for PC Hardware Bottleneck Detection**

The PC Upgrade Advisor API provides real-time analysis of CPU/GPU bottlenecks, performance predictions, and upgrade recommendations with explainable, deterministic logic suitable for monetized platforms.

## 🎯 What This API Does

- **Bottleneck Detection**: Identifies which component (CPU or GPU) is limiting performance
- **Performance Prediction**: Calculates realistic upgrade gains (never negative)
- **Use-Case Optimization**: Tailors analysis for gaming, video editing, or streaming
- **Resolution-Aware**: Accounts for 1080p, 1440p, and 4K scenarios
- **Human-Readable Explanations**: Every response includes plain-English reasoning
- **Explainable Analysis**: Complete debug information for transparency

## 📊 Real-World Example

```
Input: GTX 1660 + Ryzen 5 3600 (Gaming @ 1440p)
Output:
  - GPU is the bottleneck
  - Upgrading GPU → ~28% performance improvement
  - Explanation: "GPU performance is significantly lower than CPU
    for gaming at 1440p. Upgrading your GPU could yield
    approximately 28% performance improvement."
```

## ✨ Key Features

### 🔍 Intelligent Bottleneck Detection

- Compares effective CPU/GPU scores using weighted formulas
- Applies use-case specific weights (gaming weights GPU more heavily)
- Adds resolution multipliers (4K requires stronger GPU)
- Gaming-specific GPU pressure adjustment (+15%)

### 📈 Realistic Upgrade Predictions

- Different formulas for CPU vs GPU bottlenecks
- Bias adjustment (+15% for GPU, +10% for CPU)
- Maximum caps (60% for GPU, 50% for CPU)
- Never produces negative values

### 🛡️ Production Security

- API key authentication (Bearer token)
- Strict input validation via Zod
- Clear, non-leaking error messages
- Type-safe TypeScript implementation

### 🧠 Full Explainability

- Human-readable component analysis
- Use-case context (gaming, editing, streaming)
- Resolution-specific explanations
- Complete debug information for auditing

## 🚀 Quick Start

### 0. Ingest Component Data (NEW!)

The API uses a **cached data ingestion system** instead of hardcoded JSON:

```bash
# Fetch and cache component data (run once before starting API)
npm run ingest

# This creates data-cache/ with CPUs, GPUs, and price data
```

For details on scheduling updates, see [Data Ingestion Quick Start](docs/DATA_INGESTION_QUICKSTART.md).

### 1. Installation

```bash
# Clone or download the project
cd pc-price-api

# Install dependencies
npm install

# Set your API key
export API_KEY="your-secret-key-here"

# Start the server
npm run dev
```

Server runs on `http://localhost:3000`

### 2. Basic API Call

**Analyze a PC configuration:**

```bash
curl -X POST http://localhost:3000/upgrade/analyze \
  -H "Authorization: Bearer your-secret-key-here" \
  -H "Content-Type: application/json" \
  -d '{
    "cpuId": "r5-3600",
    "gpuId": "gtx-1660",
    "ramGb": 16,
    "useCase": "gaming",
    "resolution": "1440p"
  }'
```

**Response:**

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

## 📚 API Documentation

### Endpoint: Analyze Upgrade Potential

**POST** `/upgrade/analyze`

**Authentication**: Required (Bearer token)

**Request Schema**:

```json
{
  "cpuId": "string (required)",
  "gpuId": "string (required)",
  "ramGb": "number (required, 4-128)",
  "useCase": "string ('gaming' | 'editing' | 'streaming')",
  "resolution": "string ('1080p' | '1440p' | '4k')"
}
```

**Response Schema**:

```json
{
  "limitingComponent": "string ('cpu' | 'gpu' | 'balanced')",
  "upgradePriority": "array of strings",
  "estimatedGainPercent": "number (0-60)",
  "confidence": "string ('low' | 'medium' | 'high')",
  "explanation": "string (human-readable)",
  "recommendedPsuWattage": "number",
  "recommendedRamGb": "number | null",
  "debug": {
    "cpuScore": "number",
    "gpuScore": "number",
    "cpuEffective": "number",
    "gpuEffective": "number",
    "resolutionMultiplier": "number",
    "gpuPressureApplied": "boolean"
  }
}
```

### Supported Components

**CPUs**:

- `r5-3600` - Ryzen 5 3600
- `r5-5600` - Ryzen 5 5600

**GPUs**:

- `gtx-1660` - GTX 1660
- _(easily extensible with new components)_

### Error Responses

**Invalid Input** (HTTP 400):

```json
{
  "error": "Validation failed",
  "details": [
    {
      "field": "ramGb",
      "message": "ramGb must be at least 4 GB"
    }
  ]
}
```

**Missing API Key** (HTTP 401):

```json
{
  "error": "Missing Authorization header",
  "message": "Include: Authorization: Bearer <API_KEY>"
}
```

**Invalid API Key** (HTTP 401):

```json
{
  "error": "Invalid API key",
  "message": "The provided API key is not authorized"
}
```

## 🔌 Integration Examples

### JavaScript / Node.js

```javascript
const response = await fetch("http://localhost:3000/upgrade/analyze", {
  method: "POST",
  headers: {
    Authorization: "Bearer your-api-key",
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
console.log(`Recommendation: Upgrade ${result.limitingComponent}`);
console.log(`Expected gain: ${result.estimatedGainPercent}%`);
console.log(`Explanation: ${result.explanation}`);
```

### Python

```python
import requests

url = 'http://localhost:3000/upgrade/analyze'
headers = {
    'Authorization': 'Bearer your-api-key',
    'Content-Type': 'application/json'
}
payload = {
    'cpuId': 'r5-3600',
    'gpuId': 'gtx-1660',
    'ramGb': 16,
    'useCase': 'gaming',
    'resolution': '1440p'
}

response = requests.post(url, json=payload, headers=headers)
result = response.json()

print(f"Limiting component: {result['limitingComponent']}")
print(f"Estimated gain: {result['estimatedGainPercent']}%")
print(f"Explanation: {result['explanation']}")
```

### cURL

```bash
curl -X POST http://localhost:3000/upgrade/analyze \
  -H "Authorization: Bearer your-api-key" \
  -H "Content-Type: application/json" \
  -d '{
    "cpuId": "r5-3600",
    "gpuId": "gtx-1660",
    "ramGb": 16,
    "useCase": "gaming",
    "resolution": "1440p"
  }' | jq '.explanation'
```

### React

```jsx
import { useState } from "react";

export function UpgradeAnalyzer() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const analyzePC = async (cpuId, gpuId, ramGb, useCase, resolution) => {
    setLoading(true);
    try {
      const response = await fetch("/api/upgrade/analyze", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.REACT_APP_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ cpuId, gpuId, ramGb, useCase, resolution }),
      });
      const data = await response.json();
      setResult(data);
    } catch (error) {
      console.error("Analysis failed:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {result && (
        <div className="recommendation">
          <h3>Analysis Result</h3>
          <p>
            <strong>Bottleneck:</strong> {result.limitingComponent}
          </p>
          <p>
            <strong>Expected Gain:</strong> {result.estimatedGainPercent}%
          </p>
          <p>
            <strong>Explanation:</strong> {result.explanation}
          </p>
        </div>
      )}
    </div>
  );
}
```

## 📖 Documentation Links

- **[API Reference](./docs/API_REFERENCE.md)** - Complete endpoint documentation
- **[Integration Guide](./docs/INTEGRATION_GUIDE.md)** - Step-by-step integration instructions
- **[Setup & Deployment](./docs/SETUP_DEPLOYMENT.md)** - Installation and deployment guide
- **[Code Examples](./docs/CODE_EXAMPLES.md)** - Real-world usage examples

## 🔧 Configuration

### Environment Variables

```bash
# API Key for authentication
API_KEY=your-secret-key-here

# Server port (optional, default 3000)
PORT=3000

# Database URL (for future price data)
DATABASE_URL=postgresql://...
```

### Supported Components

Components are defined in:

- `src/data/cpu.ts` - CPU models and scores
- `src/data/gpu.ts` - GPU models and scores

To add components, edit these files:

```typescript
// src/data/cpu.ts
export const CPUs: CPU[] = [
  {
    id: "r5-3600",
    name: "Ryzen 5 3600",
    score: 680,
    tdp: 65,
    cores: 6,
    threads: 12,
    socket: "AM4",
  },
  // Add your CPU here
];
```

## 🧪 Testing

Run unit tests:

```bash
npm test
```

Tests verify:

- ✓ Correct bottleneck identification
- ✓ Non-negative gain percentages
- ✓ Real-world scenarios (GTX 1660 + Ryzen 5 3600)
- ✓ All debug fields present

## 📊 Monetization Ready

This API is built for commercial platforms:

- **Deterministic Logic**: Same input always produces same output (no AI)
- **Explainable Results**: Every recommendation includes clear reasoning
- **Audit Trail**: Complete debug information for compliance
- **No Randomness**: Safe for paid subscriptions and SLAs
- **Input Validation**: Never crashes on user input
- **Authentication**: Ready for multi-user/API key management

## 🚀 Deployment

### Docker (Coming Soon)

```bash
docker build -t pc-upgrade-api .
docker run -e API_KEY=your-key -p 3000:3000 pc-upgrade-api
```

### Production Checklist

- [ ] Set `API_KEY` environment variable
- [ ] Configure CORS headers for your domain
- [ ] Set up API rate limiting
- [ ] Enable HTTPS/TLS
- [ ] Run `npm run build` to compile TypeScript
- [ ] Start with `npm start`
- [ ] Monitor error logs
- [ ] Set up uptime monitoring

## 📞 Support & Customization

### Available for Customization

- Add more CPU/GPU models
- Custom weight formulas per industry
- Price Intelligence integration
- User analytics and history
- Multi-API-key management
- Custom metrics and scoring

### Contact for Custom Integration

This codebase is designed to be extended. Common customizations:

1. **Add Components**: Edit `src/data/` files
2. **Change Weights**: Edit `src/logic/upgrade/constants.ts`
3. **Add Routes**: Create new files in `src/routes/`
4. **Database Integration**: Add migrations for pricing data

## 📄 License

Proprietary Software - All Rights Reserved

## ⚖️ Terms of Service

This API is provided as-is for commercial use. Customers are responsible for:

- Securing their API keys
- Implementing rate limiting on their end
- Complying with terms of service in their end-user agreements

---

**Ready to integrate?** Start with [Integration Guide](./docs/INTEGRATION_GUIDE.md)

**Need help?** Check [Code Examples](./docs/CODE_EXAMPLES.md) for your language
