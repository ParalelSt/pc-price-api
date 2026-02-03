# Code Examples

Ready-to-use code snippets for common use cases.

---

## Table of Contents

- [JavaScript/Node.js](#javascriptnode-js)
- [Python](#python)
- [React](#react)
- [Vue 3](#vue-3)
- [TypeScript](#typescript)
- [cURL](#curl)
- [Postman](#postman)
- [Webhook Handler](#webhook-handler)
- [Dashboard Widget](#dashboard-widget)

---

## JavaScript/Node.js

### Basic Usage

```javascript
const fetch = require("node-fetch");

async function analyzePC() {
  const response = await fetch("https://api.example.com/upgrade/analyze", {
    method: "POST",
    headers: {
      Authorization: "Bearer YOUR_API_KEY",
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
  console.log(`Bottleneck: ${result.limitingComponent}`);
  console.log(`Recommended upgrade: ${result.upgradePriority[0]}`);
  console.log(`Expected gain: ${result.estimatedGainPercent}%`);
  console.log(`Why: ${result.explanation}`);
}

analyzePC();
```

### With Error Handling

```javascript
async function analyzePC(config) {
  try {
    const response = await fetch("https://api.example.com/upgrade/analyze", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(config),
    });

    if (response.status === 400) {
      const error = await response.json();
      console.error("Validation error:", error.details);
      return null;
    }

    if (response.status === 401) {
      console.error("Invalid API key");
      return null;
    }

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Request failed:", error.message);
    return null;
  }
}

// Usage
const result = await analyzePC({
  cpuId: "r5-3600",
  gpuId: "gtx-1660",
  ramGb: 16,
  useCase: "gaming",
  resolution: "1440p",
});

if (result) {
  console.log("Analysis complete:", result);
}
```

### Reusable Client Class

```javascript
class UpgradeAnalyzerClient {
  constructor(apiKey, endpoint = "https://api.example.com") {
    this.apiKey = apiKey;
    this.endpoint = endpoint;
  }

  async analyze(config) {
    const response = await fetch(`${this.endpoint}/upgrade/analyze`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(config),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || `HTTP ${response.status}`);
    }

    return await response.json();
  }

  async getComponentsList() {
    const response = await fetch(`${this.endpoint}/debug/models`);
    return await response.json();
  }

  async getDocumentation() {
    const response = await fetch(`${this.endpoint}/upgrade/docs`);
    return await response.json();
  }
}

// Usage
const client = new UpgradeAnalyzerClient(process.env.API_KEY);

try {
  const result = await client.analyze({
    cpuId: "r5-3600",
    gpuId: "gtx-1660",
    ramGb: 16,
    useCase: "gaming",
    resolution: "1440p",
  });
  console.log(result);
} catch (error) {
  console.error("Error:", error.message);
}
```

---

## Python

### Basic Usage

```python
import requests
import os

API_KEY = os.environ.get('UPGRADE_API_KEY')
ENDPOINT = 'https://api.example.com'

def analyze_pc(cpu_id, gpu_id, ram_gb, use_case, resolution):
    headers = {
        'Authorization': f'Bearer {API_KEY}',
        'Content-Type': 'application/json'
    }

    data = {
        'cpuId': cpu_id,
        'gpuId': gpu_id,
        'ramGb': ram_gb,
        'useCase': use_case,
        'resolution': resolution
    }

    response = requests.post(
        f'{ENDPOINT}/upgrade/analyze',
        json=data,
        headers=headers,
        timeout=5
    )

    response.raise_for_status()
    return response.json()

# Usage
result = analyze_pc('r5-3600', 'gtx-1660', 16, 'gaming', '1440p')
print(f"Bottleneck: {result['limitingComponent']}")
print(f"Expected gain: {result['estimatedGainPercent']}%")
print(f"Explanation: {result['explanation']}")
```

### With Error Handling

```python
import requests
import json
from typing import Optional, Dict

class UpgradeAnalyzer:
    def __init__(self, api_key: str, endpoint: str = 'https://api.example.com'):
        self.api_key = api_key
        self.endpoint = endpoint
        self.session = requests.Session()
        self.session.headers.update({
            'Authorization': f'Bearer {api_key}',
            'Content-Type': 'application/json'
        })

    def analyze(self, config: Dict) -> Optional[Dict]:
        """Analyze a PC configuration for bottlenecks."""
        try:
            response = self.session.post(
                f'{self.endpoint}/upgrade/analyze',
                json=config,
                timeout=5
            )

            if response.status_code == 400:
                error = response.json()
                print(f"Validation error: {error.get('details')}")
                return None

            if response.status_code == 401:
                print("Invalid API key")
                return None

            response.raise_for_status()
            return response.json()

        except requests.exceptions.Timeout:
            print("Request timeout")
            return None
        except requests.exceptions.RequestException as e:
            print(f"Request failed: {e}")
            return None

    def get_models(self) -> Dict:
        """Get available CPU and GPU models."""
        response = self.session.get(f'{self.endpoint}/debug/models')
        return response.json()

# Usage
analyzer = UpgradeAnalyzer(os.environ.get('API_KEY'))

result = analyzer.analyze({
    'cpuId': 'r5-3600',
    'gpuId': 'gtx-1660',
    'ramGb': 16,
    'useCase': 'gaming',
    'resolution': '1440p'
})

if result:
    print(json.dumps(result, indent=2))
```

### Flask Integration

```python
from flask import Flask, request, jsonify
import requests
import os

app = Flask(__name__)

API_KEY = os.environ.get('UPGRADE_API_KEY')
UPGRADE_API = 'https://api.example.com'

@app.route('/api/analyze', methods=['POST'])
def analyze():
    try:
        config = request.json

        # Validate required fields
        required = ['cpuId', 'gpuId', 'ramGb', 'useCase', 'resolution']
        if not all(k in config for k in required):
            return jsonify({'error': 'Missing required fields'}), 400

        # Call upgrade analyzer API
        response = requests.post(
            f'{UPGRADE_API}/upgrade/analyze',
            json=config,
            headers={'Authorization': f'Bearer {API_KEY}'},
            timeout=5
        )

        if response.status_code != 200:
            return jsonify({'error': 'Analysis failed'}), 500

        return jsonify(response.json())

    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True)
```

---

## React

### Component with Hooks

```typescript
import React, { useState } from 'react';

export function PCAnalyzer() {
  const [cpu, setCpu] = useState('r5-3600');
  const [gpu, setGpu] = useState('gtx-1660');
  const [ram, setRam] = useState(16);
  const [useCase, setUseCase] = useState('gaming');
  const [resolution, setResolution] = useState('1440p');

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/upgrade/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          cpuId: cpu,
          gpuId: gpu,
          ramGb: parseInt(ram),
          useCase,
          resolution
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <h1>PC Upgrade Analyzer</h1>

      <form onSubmit={handleAnalyze} style={styles.form}>
        <div>
          <label>CPU ID:</label>
          <input
            value={cpu}
            onChange={(e) => setCpu(e.target.value)}
            placeholder="e.g., r5-3600"
          />
        </div>

        <div>
          <label>GPU ID:</label>
          <input
            value={gpu}
            onChange={(e) => setGpu(e.target.value)}
            placeholder="e.g., gtx-1660"
          />
        </div>

        <div>
          <label>RAM (GB):</label>
          <input
            type="number"
            min="4"
            max="128"
            value={ram}
            onChange={(e) => setRam(e.target.value)}
          />
        </div>

        <div>
          <label>Use Case:</label>
          <select value={useCase} onChange={(e) => setUseCase(e.target.value)}>
            <option>gaming</option>
            <option>editing</option>
            <option>streaming</option>
          </select>
        </div>

        <div>
          <label>Resolution:</label>
          <select value={resolution} onChange={(e) => setResolution(e.target.value)}>
            <option>1080p</option>
            <option>1440p</option>
            <option>4k</option>
          </select>
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Analyzing...' : 'Analyze'}
        </button>
      </form>

      {error && <div style={styles.error}>{error}</div>}

      {result && (
        <div style={styles.result}>
          <h2>Results</h2>
          <p><strong>Bottleneck:</strong> {result.limitingComponent}</p>
          <p><strong>Priority:</strong> {result.upgradePriority.join(', ')}</p>
          <p><strong>Expected Gain:</strong> {result.estimatedGainPercent}%</p>
          <p><strong>Confidence:</strong> {result.confidence}</p>
          <p><strong>Explanation:</strong> {result.explanation}</p>
          <p><strong>PSU Recommendation:</strong> {result.recommendedPsuWattage}W</p>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '600px',
    margin: '0 auto',
    padding: '20px'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px'
  },
  error: {
    background: '#fee',
    border: '1px solid #fcc',
    padding: '10px',
    borderRadius: '4px',
    color: '#c00'
  },
  result: {
    background: '#efe',
    border: '1px solid #cfc',
    padding: '15px',
    borderRadius: '4px',
    marginTop: '20px'
  }
};
```

---

## Vue 3

### Component

```vue
<template>
  <div class="analyzer">
    <h1>PC Upgrade Analyzer</h1>

    <form @submit.prevent="analyze" class="form">
      <input v-model="cpu" placeholder="CPU ID (e.g., r5-3600)" class="input" />
      <input
        v-model="gpu"
        placeholder="GPU ID (e.g., gtx-1660)"
        class="input"
      />
      <input
        v-model.number="ram"
        type="number"
        min="4"
        max="128"
        placeholder="RAM in GB"
        class="input"
      />
      <select v-model="useCase" class="input">
        <option>gaming</option>
        <option>editing</option>
        <option>streaming</option>
      </select>
      <select v-model="resolution" class="input">
        <option>1080p</option>
        <option>1440p</option>
        <option>4k</option>
      </select>

      <button type="submit" :disabled="loading" class="button">
        {{ loading ? "Analyzing..." : "Analyze" }}
      </button>
    </form>

    <div v-if="error" class="error">
      {{ error }}
    </div>

    <div v-if="result" class="result">
      <h2>Results</h2>
      <p><strong>Bottleneck:</strong> {{ result.limitingComponent }}</p>
      <p><strong>Priority:</strong> {{ result.upgradePriority.join(", ") }}</p>
      <p><strong>Expected Gain:</strong> {{ result.estimatedGainPercent }}%</p>
      <p><strong>Confidence:</strong> {{ result.confidence }}</p>
      <p>{{ result.explanation }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";

const cpu = ref("r5-3600");
const gpu = ref("gtx-1660");
const ram = ref(16);
const useCase = ref("gaming");
const resolution = ref("1440p");

const result = ref(null);
const loading = ref(false);
const error = ref(null);

async function analyze() {
  loading.value = true;
  error.value = null;

  try {
    const response = await fetch("/api/upgrade/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        cpuId: cpu.value,
        gpuId: gpu.value,
        ramGb: ram.value,
        useCase: useCase.value,
        resolution: resolution.value,
      }),
    });

    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    result.value = await response.json();
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.analyzer {
  max-width: 600px;
  margin: 0 auto;
  padding: 20px;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.input {
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 16px;
}

.button {
  padding: 10px 20px;
  background: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
}

.button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.error {
  background: #fee;
  border: 1px solid #fcc;
  padding: 10px;
  border-radius: 4px;
  color: #c00;
  margin-top: 20px;
}

.result {
  background: #efe;
  border: 1px solid #cfc;
  padding: 15px;
  border-radius: 4px;
  margin-top: 20px;
}
</style>
```

---

## TypeScript

### Typed Client

```typescript
interface AnalysisConfig {
  cpuId: string;
  gpuId: string;
  ramGb: number;
  useCase: "gaming" | "editing" | "streaming";
  resolution: "1080p" | "1440p" | "4k";
}

interface AnalysisResult {
  limitingComponent: "cpu" | "gpu" | "balanced";
  upgradePriority: Array<"cpu" | "gpu" | "ram">;
  estimatedGainPercent: number;
  confidence: "low" | "medium" | "high";
  explanation: string;
  recommendedPsuWattage: number;
  recommendedRamGb: number | null;
  debug: {
    cpuScore: number;
    gpuScore: number;
    cpuEffective: number;
    gpuEffective: number;
    resolutionMultiplier: number;
    gpuPressureApplied: boolean;
  };
}

class UpgradeAnalyzerClient {
  private apiKey: string;
  private endpoint: string;

  constructor(apiKey: string, endpoint = "https://api.example.com") {
    this.apiKey = apiKey;
    this.endpoint = endpoint;
  }

  async analyze(config: AnalysisConfig): Promise<AnalysisResult> {
    const response = await fetch(`${this.endpoint}/upgrade/analyze`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(config),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return await response.json();
  }
}

// Usage
const client = new UpgradeAnalyzerClient(process.env.API_KEY);
const result = await client.analyze({
  cpuId: "r5-3600",
  gpuId: "gtx-1660",
  ramGb: 16,
  useCase: "gaming",
  resolution: "1440p",
});

console.log(`Recommended: ${result.upgradePriority[0]}`);
```

---

## cURL

### Basic Request

```bash
curl -X POST https://api.example.com/upgrade/analyze \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "cpuId": "r5-3600",
    "gpuId": "gtx-1660",
    "ramGb": 16,
    "useCase": "gaming",
    "resolution": "1440p"
  }' | jq .
```

### Pretty Print Response

```bash
curl -X POST https://api.example.com/upgrade/analyze \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"cpuId":"r5-3600","gpuId":"gtx-1660","ramGb":16,"useCase":"gaming","resolution":"1440p"}' \
  | jq '{bottleneck: .limitingComponent, gain: .estimatedGainPercent, explanation: .explanation}'
```

### Save to File

```bash
curl -X POST https://api.example.com/upgrade/analyze \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{...}' \
  > analysis-result.json
```

---

## Postman

### Setup

1. Create new request
2. Method: POST
3. URL: `https://api.example.com/upgrade/analyze`
4. Headers tab:
   - Key: `Authorization`
   - Value: `Bearer YOUR_API_KEY`
   - Key: `Content-Type`
   - Value: `application/json`
5. Body tab (raw, JSON):

```json
{
  "cpuId": "r5-3600",
  "gpuId": "gtx-1660",
  "ramGb": 16,
  "useCase": "gaming",
  "resolution": "1440p"
}
```

### Pre-request Script

```javascript
pm.environment.set("api_key", "YOUR_API_KEY");
```

### Test Script

```javascript
pm.test("Status is 200", function () {
  pm.response.to.have.status(200);
});

pm.test("Has bottleneck component", function () {
  var jsonData = pm.response.json();
  pm.expect(jsonData).to.have.property("limitingComponent");
});

pm.test("Gain is not negative", function () {
  var jsonData = pm.response.json();
  pm.expect(jsonData.estimatedGainPercent).to.be.at.least(0);
});
```

---

## Webhook Handler

### Node.js Express Handler

```typescript
import express from "express";
import crypto from "crypto";

app.post("/webhook/analysis", (req, res) => {
  const signature = req.headers["x-signature"];
  const payload = JSON.stringify(req.body);

  // Verify webhook signature
  const hash = crypto
    .createHmac("sha256", process.env.WEBHOOK_SECRET)
    .update(payload)
    .digest("hex");

  if (signature !== hash) {
    return res.status(401).json({ error: "Invalid signature" });
  }

  const { analysisId, result, timestamp } = req.body;

  // Process analysis result
  console.log(`Analysis ${analysisId} completed`);
  console.log(`Bottleneck: ${result.limitingComponent}`);
  console.log(`Completed at: ${timestamp}`);

  // Save to database, send email, etc.
  saveAnalysisResult(analysisId, result);

  res.json({ received: true });
});
```

---

## Dashboard Widget

### React Component

```typescript
import { useState, useEffect } from 'react';

export function AnalysisDashboard() {
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalyses();
  }, []);

  async function fetchAnalyses() {
    try {
      const response = await fetch('/api/analyses/recent', {
        headers: { 'Authorization': `Bearer ${process.env.API_KEY}` }
      });
      setAnalyses(await response.json());
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <div>Loading...</div>;

  return (
    <div className="dashboard">
      <h2>Recent Analyses</h2>
      <table>
        <thead>
          <tr>
            <th>CPU</th>
            <th>GPU</th>
            <th>Bottleneck</th>
            <th>Gain %</th>
            <th>Confidence</th>
          </tr>
        </thead>
        <tbody>
          {analyses.map((a) => (
            <tr key={a.id}>
              <td>{a.cpuId}</td>
              <td>{a.gpuId}</td>
              <td className={`bottleneck-${a.result.limitingComponent}`}>
                {a.result.limitingComponent}
              </td>
              <td>{a.result.estimatedGainPercent}%</td>
              <td>{a.result.confidence}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

---

**Need more examples?** Check the main [Integration Guide](./INTEGRATION_GUIDE.md)
