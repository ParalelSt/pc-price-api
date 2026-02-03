# Integration Guide

Step-by-step instructions for integrating the PC Upgrade Advisor API into your platform.

---

## Table of Contents

1. [Before You Start](#before-you-start)
2. [Setup](#setup)
3. [Web Integration](#web-integration)
4. [Mobile Integration](#mobile-integration)
5. [Backend Integration](#backend-integration)
6. [Testing](#testing)
7. [Error Handling](#error-handling)
8. [Performance](#performance)

---

## Before You Start

### Prerequisites

- API endpoint URL (e.g., `https://api.example.com`)
- API key (provided by your account manager)
- Target platform (web, mobile, backend)
- Basic knowledge of HTTP requests

### What You'll Need

- Ability to make HTTP POST requests
- JSON parsing capability
- Error handling for HTTP status codes

---

## Setup

### 1. Store Your API Key Securely

**❌ WRONG** - Never hardcode in frontend:

```javascript
const API_KEY = "sk-12345"; // EXPOSED!
const response = await fetch(endpoint, {
  headers: { Authorization: `Bearer ${API_KEY}` },
});
```

**✅ CORRECT** - Store in backend environment variables:

```javascript
// .env (never commit to git)
API_KEY = sk - 12345;

// app.js
const API_KEY = process.env.API_KEY;
```

### 2. Configure CORS (if using from browser)

If calling API from browser JavaScript, configure CORS headers on your server:

```javascript
// Node.js / Express
app.use(cors({
  origin: 'https://yourapp.com',
  credentials: true
}));

// Or use proxy
// Next.js: next.config.js
async rewrites() {
  return {
    fallback: [
      {
        source: '/api/:path*',
        destination: 'https://api.example.com/:path*',
      }
    ]
  }
}
```

### 3. Handle API Responses

Create a wrapper function for consistency:

```javascript
async function analyzePC(config) {
  try {
    const response = await fetch("/api/upgrade/analyze", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(config),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error);
    }

    return await response.json();
  } catch (error) {
    console.error("API call failed:", error);
    throw error;
  }
}
```

---

## Web Integration

### React

**1. Create a custom hook:**

```typescript
// hooks/useUpgradeAnalysis.ts
import { useState, useCallback } from "react";

interface AnalysisResult {
  limitingComponent: "cpu" | "gpu" | "balanced";
  estimatedGainPercent: number;
  explanation: string;
  confidence: "low" | "medium" | "high";
}

export function useUpgradeAnalysis() {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const analyze = useCallback(async (config) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/upgrade/analyze", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.REACT_APP_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(config),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      setResult(data);
      return data;
    } catch (err) {
      setError(err as Error);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { result, loading, error, analyze };
}
```

**2. Use in components:**

```typescript
// components/PCAnalyzer.tsx
import { useUpgradeAnalysis } from '../hooks/useUpgradeAnalysis';

export function PCAnalyzer() {
  const { result, loading, error, analyze } = useUpgradeAnalysis();

  const handleAnalyze = async () => {
    try {
      await analyze({
        cpuId: 'r5-3600',
        gpuId: 'gtx-1660',
        ramGb: 16,
        useCase: 'gaming',
        resolution: '1440p'
      });
    } catch (err) {
      console.error('Analysis failed', err);
    }
  };

  return (
    <div className="analyzer">
      <button onClick={handleAnalyze} disabled={loading}>
        {loading ? 'Analyzing...' : 'Analyze My PC'}
      </button>

      {error && (
        <div className="error">Error: {error.message}</div>
      )}

      {result && (
        <div className="result">
          <h3>Results</h3>
          <p className="bottleneck">
            <strong>Bottleneck:</strong> {result.limitingComponent}
          </p>
          <p className="gain">
            <strong>Expected Gain:</strong> {result.estimatedGainPercent}%
          </p>
          <p className="confidence">
            <strong>Confidence:</strong> {result.confidence}
          </p>
          <p className="explanation">{result.explanation}</p>
        </div>
      )}
    </div>
  );
}
```

### Vue 3

```typescript
// composables/useUpgradeAnalysis.ts
import { ref } from "vue";

export function useUpgradeAnalysis() {
  const result = ref(null);
  const loading = ref(false);
  const error = ref(null);

  const analyze = async (config) => {
    loading.value = true;
    error.value = null;

    try {
      const response = await fetch("/api/upgrade/analyze", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${import.meta.env.VITE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(config),
      });

      if (!response.ok) throw new Error(`API error: ${response.status}`);
      result.value = await response.json();
    } catch (err) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  };

  return { result, loading, error, analyze };
}
```

**In template:**

```vue
<template>
  <div class="analyzer">
    <button @click="analyze(config)" :disabled="loading">
      {{ loading ? "Analyzing..." : "Analyze" }}
    </button>

    <div v-if="error" class="error">{{ error }}</div>

    <div v-if="result" class="result">
      <h3>{{ result.limitingComponent }} is limiting</h3>
      <p>Expected gain: {{ result.estimatedGainPercent }}%</p>
      <p>{{ result.explanation }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useUpgradeAnalysis } from "../composables/useUpgradeAnalysis";

const { result, loading, error, analyze } = useUpgradeAnalysis();

const config = ref({
  cpuId: "r5-3600",
  gpuId: "gtx-1660",
  ramGb: 16,
  useCase: "gaming",
  resolution: "1440p",
});
</script>
```

### Vanilla JavaScript

```javascript
class UpgradeAnalyzer {
  constructor(apiKey, endpoint = "/api") {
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
      throw new Error(error.error || "Analysis failed");
    }

    return await response.json();
  }
}

// Usage
const analyzer = new UpgradeAnalyzer("your-api-key");

document.getElementById("analyze-btn").addEventListener("click", async () => {
  const result = await analyzer.analyze({
    cpuId: "r5-3600",
    gpuId: "gtx-1660",
    ramGb: 16,
    useCase: "gaming",
    resolution: "1440p",
  });

  document.getElementById("result").innerHTML = `
    <h3>${result.limitingComponent} bottleneck</h3>
    <p>Gain: ${result.estimatedGainPercent}%</p>
    <p>${result.explanation}</p>
  `;
});
```

---

## Mobile Integration

### React Native

```typescript
// services/upgradeAPI.ts
export const analyzeUpgrade = async (config) => {
  const API_KEY = process.env.UPGRADE_API_KEY;

  try {
    const response = await fetch("https://api.example.com/upgrade/analyze", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(config),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    throw new Error(`Failed to analyze: ${error.message}`);
  }
};
```

**In component:**

```typescript
// screens/AnalyzerScreen.tsx
import { useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { analyzeUpgrade } from '../services/upgradeAPI';

export function AnalyzerScreen() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleAnalyze = async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await analyzeUpgrade({
        cpuId: 'r5-3600',
        gpuId: 'gtx-1660',
        ramGb: 16,
        useCase: 'gaming',
        resolution: '1440p'
      });
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={handleAnalyze}
        disabled={loading}
        style={styles.button}
      >
        <Text>{loading ? 'Analyzing...' : 'Analyze PC'}</Text>
      </TouchableOpacity>

      {error && <Text style={styles.error}>{error}</Text>}

      {result && (
        <View style={styles.result}>
          <Text style={styles.bottleneck}>
            Bottleneck: {result.limitingComponent}
          </Text>
          <Text style={styles.gain}>
            Expected Gain: {result.estimatedGainPercent}%
          </Text>
          <Text>{result.explanation}</Text>
        </View>
      )}
    </View>
  );
}
```

### Swift (iOS)

```swift
import Foundation

struct UpgradeConfig: Codable {
  let cpuId: String
  let gpuId: String
  let ramGb: Int
  let useCase: String
  let resolution: String
}

struct AnalysisResult: Codable {
  let limitingComponent: String
  let estimatedGainPercent: Int
  let explanation: String
  let confidence: String
}

class UpgradeAPI {
  let apiKey: String
  let baseURL: String

  init(apiKey: String, baseURL: String = "https://api.example.com") {
    self.apiKey = apiKey
    self.baseURL = baseURL
  }

  func analyze(_ config: UpgradeConfig) async throws -> AnalysisResult {
    var request = URLRequest(url: URL(string: "\(baseURL)/upgrade/analyze")!)
    request.httpMethod = "POST"
    request.setValue("Bearer \(apiKey)", forHTTPHeaderField: "Authorization")
    request.setValue("application/json", forHTTPHeaderField: "Content-Type")
    request.httpBody = try JSONEncoder().encode(config)

    let (data, response) = try await URLSession.shared.data(for: request)

    guard let httpResponse = response as? HTTPURLResponse,
          httpResponse.statusCode == 200 else {
      throw URLError(.badServerResponse)
    }

    return try JSONDecoder().decode(AnalysisResult.self, from: data)
  }
}

// Usage
@main
struct ContentView: View {
  @State var result: AnalysisResult?
  @State var isLoading = false
  @State var error: String?

  let api = UpgradeAPI(apiKey: "your-api-key")

  var body: some View {
    VStack {
      Button(action: analyze) {
        if isLoading {
          ProgressView()
        } else {
          Text("Analyze PC")
        }
      }
      .disabled(isLoading)

      if let error = error {
        Text("Error: \(error)").foregroundColor(.red)
      }

      if let result = result {
        VStack(alignment: .leading) {
          Text("Bottleneck: \(result.limitingComponent)")
            .fontWeight(.bold)
          Text("Expected Gain: \(result.estimatedGainPercent)%")
          Text(result.explanation)
        }
      }
    }
  }

  func analyze() {
    isLoading = true
    Task {
      do {
        result = try await api.analyze(
          UpgradeConfig(
            cpuId: "r5-3600",
            gpuId: "gtx-1660",
            ramGb: 16,
            useCase: "gaming",
            resolution: "1440p"
          )
        )
      } catch {
        self.error = error.localizedDescription
      }
      isLoading = false
    }
  }
}
```

---

## Backend Integration

### Node.js / Express

```typescript
// routes/upgrade.ts
import express from "express";

const router = express.Router();
const API_KEY = process.env.UPGRADE_API_KEY;

router.post("/analyze", async (req, res) => {
  try {
    const config = req.body;

    // Validate input
    if (!config.cpuId || !config.gpuId || !config.ramGb) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const response = await fetch("https://api.example.com/upgrade/analyze", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(config),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const result = await response.json();
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: "Analysis failed" });
  }
});

export default router;
```

### Python / Flask

```python
from flask import Flask, request, jsonify
import requests
import os

app = Flask(__name__)
API_KEY = os.environ.get('UPGRADE_API_KEY')
API_ENDPOINT = 'https://api.example.com'

@app.route('/upgrade/analyze', methods=['POST'])
def analyze_upgrade():
    try:
        config = request.json

        # Validate input
        required_fields = ['cpuId', 'gpuId', 'ramGb', 'useCase', 'resolution']
        if not all(field in config for field in required_fields):
            return jsonify({'error': 'Missing required fields'}), 400

        # Call external API
        response = requests.post(
            f'{API_ENDPOINT}/upgrade/analyze',
            headers={
                'Authorization': f'Bearer {API_KEY}',
                'Content-Type': 'application/json'
            },
            json=config,
            timeout=5
        )

        if response.status_code != 200:
            return jsonify({'error': 'Analysis failed'}), 500

        return jsonify(response.json())

    except requests.exceptions.Timeout:
        return jsonify({'error': 'Request timeout'}), 504
    except Exception as error:
        return jsonify({'error': str(error)}), 500

if __name__ == '__main__':
    app.run(debug=True)
```

### Ruby / Rails

```ruby
# app/services/upgrade_api.rb
class UpgradeAPI
  def initialize(api_key = ENV['UPGRADE_API_KEY'])
    @api_key = api_key
    @endpoint = 'https://api.example.com'
  end

  def analyze(config)
    uri = URI("#{@endpoint}/upgrade/analyze")
    http = Net::HTTP.new(uri.host, uri.port)
    http.use_ssl = true

    request = Net::HTTP::Post.new(uri)
    request['Authorization'] = "Bearer #{@api_key}"
    request['Content-Type'] = 'application/json'
    request.body = config.to_json

    response = http.request(request)

    if response.code.to_i == 200
      JSON.parse(response.body)
    else
      raise "API error: #{response.code}"
    end
  end
end

# app/controllers/upgrades_controller.rb
class UpgradesController < ApplicationController
  def analyze
    api = UpgradeAPI.new
    result = api.analyze(upgrade_params)
    render json: result
  rescue => e
    render json: { error: e.message }, status: :bad_request
  end

  private

  def upgrade_params
    params.require(:upgrade).permit(
      :cpuId, :gpuId, :ramGb, :useCase, :resolution
    )
  end
end
```

---

## Testing

### Manual Testing with cURL

```bash
# Test valid request
curl -X POST http://localhost:3000/upgrade/analyze \
  -H "Authorization: Bearer your-api-key" \
  -H "Content-Type: application/json" \
  -d '{
    "cpuId": "r5-3600",
    "gpuId": "gtx-1660",
    "ramGb": 16,
    "useCase": "gaming",
    "resolution": "1440p"
  }'

# Test invalid input
curl -X POST http://localhost:3000/upgrade/analyze \
  -H "Authorization: Bearer your-api-key" \
  -H "Content-Type: application/json" \
  -d '{
    "cpuId": "invalid",
    "gpuId": "gtx-1660",
    "ramGb": 2,
    "useCase": "unknown",
    "resolution": "8k"
  }'

# Test missing auth
curl -X POST http://localhost:3000/upgrade/analyze \
  -H "Content-Type: application/json" \
  -d '{"cpuId": "r5-3600", "gpuId": "gtx-1660", "ramGb": 16, "useCase": "gaming", "resolution": "1440p"}'
```

### Jest Tests (JavaScript)

```typescript
// __tests__/upgradeAPI.test.ts
import { analyzePC } from "../api/upgradeAPI";

describe("UpgradeAPI", () => {
  const mockAPIKey = "test-key-123";

  test("should return analysis for valid config", async () => {
    const result = await analyzePC(
      {
        cpuId: "r5-3600",
        gpuId: "gtx-1660",
        ramGb: 16,
        useCase: "gaming",
        resolution: "1440p",
      },
      mockAPIKey,
    );

    expect(result).toHaveProperty("limitingComponent");
    expect(result).toHaveProperty("estimatedGainPercent");
    expect(result.estimatedGainPercent).toBeGreaterThanOrEqual(0);
  });

  test("should throw on invalid component", async () => {
    await expect(
      analyzePC(
        {
          cpuId: "invalid-cpu",
          gpuId: "gtx-1660",
          ramGb: 16,
          useCase: "gaming",
          resolution: "1440p",
        },
        mockAPIKey,
      ),
    ).rejects.toThrow();
  });

  test("should throw on low RAM", async () => {
    await expect(
      analyzePC(
        {
          cpuId: "r5-3600",
          gpuId: "gtx-1660",
          ramGb: 2,
          useCase: "gaming",
          resolution: "1440p",
        },
        mockAPIKey,
      ),
    ).rejects.toThrow();
  });
});
```

---

## Error Handling

### Common Errors and Solutions

| Error                   | Cause                   | Solution                                                      |
| ----------------------- | ----------------------- | ------------------------------------------------------------- |
| 401 Unauthorized        | Missing/invalid API key | Check environment variables, request headers                  |
| 400 Bad Request         | Invalid input           | Validate cpuId, gpuId exist; ramGb is 4-128; useCase is valid |
| 404 Not Found           | Wrong endpoint          | Check API documentation for correct endpoint URL              |
| 503 Service Unavailable | API down                | Implement retry logic with exponential backoff                |
| Network timeout         | Slow connection         | Increase timeout; implement caching                           |

### Retry Logic

```typescript
async function analyzeWithRetry(config, maxRetries = 3) {
  let lastError: Error;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await analyzePC(config);
    } catch (error) {
      lastError = error;

      // Exponential backoff: 1s, 2s, 4s
      const delay = Math.pow(2, attempt) * 1000;
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  throw lastError;
}
```

### Logging

```typescript
function logAnalysis(config, result, duration) {
  console.log("[ANALYSIS]", {
    timestamp: new Date().toISOString(),
    cpu: config.cpuId,
    gpu: config.gpuId,
    useCase: config.useCase,
    bottleneck: result.limitingComponent,
    gain: result.estimatedGainPercent,
    confidence: result.confidence,
    durationMs: duration,
  });
}
```

---

## Performance

### Caching Results

```typescript
const analysisCache = new Map();

async function analyzeWithCache(config) {
  const key = JSON.stringify(config);

  if (analysisCache.has(key)) {
    return analysisCache.get(key);
  }

  const result = await analyzePC(config);
  analysisCache.set(key, result);

  // Cache for 1 hour
  setTimeout(() => analysisCache.delete(key), 3600000);

  return result;
}
```

### Batch Processing

```typescript
async function analyzeBatch(configs) {
  const results = await Promise.all(configs.map((config) => analyzePC(config)));
  return results;
}
```

---

## Next Steps

1. **Choose your platform** - Web, mobile, or backend
2. **Copy relevant code examples** from this guide
3. **Test with cURL** to verify API connectivity
4. **Implement error handling** for your use case
5. **Set up monitoring/logging** in production
6. **Read API Reference** for complete endpoint details

---

Need help? Check [Code Examples](./CODE_EXAMPLES.md) for more detailed samples.
