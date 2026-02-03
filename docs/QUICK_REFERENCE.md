# Quick Reference & API Cheat Sheet

Fast lookup for common tasks and API operations.

---

## Quick Start (30 seconds)

```bash
# 1. Get your API key
API_KEY="your-api-key-here"

# 2. Make a request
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

# 3. Check the bottleneck and gain
# Look for: limitingComponent, estimatedGainPercent, explanation
```

---

## API Endpoints

| Endpoint            | Method | Purpose                               |
| ------------------- | ------ | ------------------------------------- |
| `/upgrade/analyze`  | POST   | Analyze PC bottleneck & upgrades      |
| `/upgrade/docs`     | GET    | API documentation                     |
| `/pricing/insights` | POST   | Get pricing recommendations (stubbed) |
| `/debug/models`     | GET    | List available components             |
| `/health`           | GET    | Health check                          |

---

## Request/Response at a Glance

### Analysis Request

```json
{
  "cpuId": "r5-3600",
  "gpuId": "gtx-1660",
  "ramGb": 16,
  "useCase": "gaming",
  "resolution": "1440p"
}
```

### Analysis Response

```json
{
  "limitingComponent": "gpu",
  "upgradePriority": ["gpu", "ram", "cpu"],
  "estimatedGainPercent": 35,
  "confidence": "high",
  "explanation": "Your RTX 2060 is the primary bottleneck in 1440p gaming. Upgrading to a GTX 1660 could yield ~35% performance gains.",
  "recommendedPsuWattage": 650,
  "recommendedRamGb": null,
  "debug": {
    "cpuScore": 50,
    "gpuScore": 65,
    "cpuEffective": 50,
    "gpuEffective": 78,
    "resolutionMultiplier": 1.2,
    "gpuPressureApplied": true
  }
}
```

---

## Use Cases

### Gaming

```json
{
  "cpuId": "r7-5700x",
  "gpuId": "rtx-3080",
  "ramGb": 32,
  "useCase": "gaming",
  "resolution": "4k"
}
```

**Weights**: 40% CPU, 60% GPU  
**Multiplier**: 1.5x for 4K resolution

### Content Editing (Video/Photo)

```json
{
  "cpuId": "i9-12900k",
  "gpuId": "rtx-3090-ti",
  "ramGb": 64,
  "useCase": "editing",
  "resolution": "1440p"
}
```

**Weights**: 60% CPU, 40% GPU  
**Ideal RAM**: 32+ GB

### Streaming

```json
{
  "cpuId": "r9-5950x",
  "gpuId": "rtx-3060",
  "ramGb": 32,
  "useCase": "streaming",
  "resolution": "1080p"
}
```

**Weights**: 50% CPU, 50% GPU  
**PSU**: 750W+ recommended

---

## Component IDs

### CPUs

| ID          | Model                | Price |
| ----------- | -------------------- | ----- |
| `i5-12400`  | Intel Core i5-12400  | ~$200 |
| `i7-12700k` | Intel Core i7-12700K | ~$400 |
| `i9-12900k` | Intel Core i9-12900K | ~$600 |
| `r5-3600`   | AMD Ryzen 5 3600     | ~$180 |
| `r7-5700x`  | AMD Ryzen 7 5700X    | ~$300 |
| `r9-5950x`  | AMD Ryzen 9 5950X    | ~$550 |

### GPUs

| ID            | Model              | Price  |
| ------------- | ------------------ | ------ |
| `gtx-1660`    | NVIDIA GTX 1660    | ~$200  |
| `rtx-2060`    | NVIDIA RTX 2060    | ~$250  |
| `rtx-3060`    | NVIDIA RTX 3060    | ~$330  |
| `rtx-3080`    | NVIDIA RTX 3080    | ~$700  |
| `rtx-3090-ti` | NVIDIA RTX 3090 Ti | ~$1500 |
| `rx-6700`     | AMD RX 6700        | ~$280  |
| `rx-6800`     | AMD RX 6800        | ~$430  |

---

## Error Codes & Solutions

| Code | Error                   | Solution                                     |
| ---- | ----------------------- | -------------------------------------------- |
| 400  | Invalid request         | Check field types and ranges (RAM: 4-128 GB) |
| 401  | Missing/invalid API key | Verify `Authorization: Bearer` header        |
| 404  | Component not found     | Use valid CPU/GPU IDs from `/debug/models`   |
| 429  | Rate limited            | Wait before making more requests             |
| 500  | Server error            | Retry after 30 seconds or contact support    |

---

## Common Tasks

### Get List of Components

```bash
curl https://api.example.com/debug/models \
  -H "Authorization: Bearer $API_KEY" | jq '.components'
```

### Analyze Multiple Configurations

```bash
for config in gaming editing streaming; do
  curl -X POST https://api.example.com/upgrade/analyze \
    -H "Authorization: Bearer $API_KEY" \
    -H "Content-Type: application/json" \
    -d "{\"cpuId\":\"r5-3600\",\"gpuId\":\"gtx-1660\",\"ramGb\":16,\"useCase\":\"$config\",\"resolution\":\"1440p\"}"
  echo ""
done
```

### Check API Health

```bash
curl -i https://api.example.com/health
# 200 OK = healthy
# 503 Service Unavailable = down
```

### Extract Specific Fields

```bash
curl -s -X POST https://api.example.com/upgrade/analyze \
  -H "Authorization: Bearer $API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"cpuId":"r5-3600","gpuId":"gtx-1660","ramGb":16,"useCase":"gaming","resolution":"1440p"}' \
  | jq '{bottleneck: .limitingComponent, gain: .estimatedGainPercent, psu: .recommendedPsuWattage}'
```

---

## Authentication

### Bearer Token Format

```
Authorization: Bearer YOUR_API_KEY_HERE
```

### Example with Different Tools

**cURL**:

```bash
curl -H "Authorization: Bearer key123" https://api.example.com/upgrade/analyze
```

**JavaScript**:

```javascript
fetch(url, {
  headers: { Authorization: `Bearer ${apiKey}` },
});
```

**Python**:

```python
headers = {'Authorization': f'Bearer {api_key}'}
requests.post(url, headers=headers)
```

**Postman**:

- Type: Bearer Token
- Token: paste your API key

---

## Response Codes

```
2xx - Success
  200 OK                  - Request processed successfully
  201 Created             - Resource created

4xx - Client Error
  400 Bad Request         - Invalid input format
  401 Unauthorized        - Missing or invalid API key
  404 Not Found           - Component ID doesn't exist
  429 Too Many Requests   - Rate limit exceeded

5xx - Server Error
  500 Internal Error      - Server-side issue
  503 Unavailable         - Maintenance or overloaded
```

---

## Rate Limiting

- **Default**: 100 requests per 15 minutes
- **Headers returned**:

  ```
  X-RateLimit-Limit: 100
  X-RateLimit-Remaining: 95
  X-RateLimit-Reset: 1234567890
  ```

- **Hit limit?** Wait until `X-RateLimit-Reset` timestamp

---

## Field Validation

| Field        | Type    | Range                      | Required |
| ------------ | ------- | -------------------------- | -------- |
| `cpuId`      | string  | Valid CPU ID               | ✓        |
| `gpuId`      | string  | Valid GPU ID               | ✓        |
| `ramGb`      | integer | 4-128                      | ✓        |
| `useCase`    | enum    | gaming, editing, streaming | ✓        |
| `resolution` | enum    | 1080p, 1440p, 4k           | ✓        |

---

## Response Fields Explained

| Field                   | Type         | Description                                         |
| ----------------------- | ------------ | --------------------------------------------------- |
| `limitingComponent`     | string       | Which part is the bottleneck: cpu, gpu, or balanced |
| `upgradePriority`       | array        | Priority order for upgrades [most important first]  |
| `estimatedGainPercent`  | number       | Expected performance improvement (0-60%)            |
| `confidence`            | string       | Accuracy level: low, medium, high                   |
| `explanation`           | string       | Human-readable explanation of results               |
| `recommendedPsuWattage` | number       | Suggested power supply wattage                      |
| `recommendedRamGb`      | number\|null | If RAM upgrade needed, suggested amount             |
| `debug`                 | object       | Detailed calculation breakdown                      |

---

## Testing Strategies

### Basic Smoke Test

```bash
curl -X POST https://api.example.com/upgrade/analyze \
  -H "Authorization: Bearer $API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"cpuId":"r5-3600","gpuId":"gtx-1660","ramGb":16,"useCase":"gaming","resolution":"1440p"}' \
  | jq '.limitingComponent'
```

### Load Testing with Apache Bench

```bash
ab -n 1000 -c 10 \
  -H "Authorization: Bearer $API_KEY" \
  -p config.json \
  -T application/json \
  https://api.example.com/upgrade/analyze
```

### Integration Test Template

```bash
# Test invalid API key
curl -H "Authorization: Bearer invalid" \
  https://api.example.com/upgrade/analyze
# Should return 401

# Test missing field
curl -X POST https://api.example.com/upgrade/analyze \
  -H "Authorization: Bearer $API_KEY" \
  -d '{"cpuId":"r5-3600"}' # Missing other fields
# Should return 400

# Test valid request
curl -X POST https://api.example.com/upgrade/analyze \
  -H "Authorization: Bearer $API_KEY" \
  -d '{...}'
# Should return 200
```

---

## Performance Metrics

### Typical Response Times

- **p50 (median)**: 50-100ms
- **p95 (95th percentile)**: 150-200ms
- **p99 (99th percentile)**: 300-500ms

### Monitoring

```javascript
// In your client code
const start = Date.now();
const result = await analyze(config);
const duration = Date.now() - start;
console.log(`Response time: ${duration}ms`);
```

---

## Troubleshooting Checklist

| Problem                | Solution                                |
| ---------------------- | --------------------------------------- |
| 401 Unauthorized       | Check API key format: `Bearer key123`   |
| 400 Bad Request        | Validate all required fields and types  |
| 404 Not Found          | Verify CPU/GPU IDs from `/debug/models` |
| Slow response          | Check rate limiting, retry later if 429 |
| No bottleneck detected | Configuration might be balanced         |
| High recommended PSU   | Large GPU or multi-GPU setup detected   |

---

## Debugging Tips

### Enable Verbose Logging

```bash
# cURL
curl -v -X POST https://api.example.com/upgrade/analyze \
  -H "Authorization: Bearer $API_KEY" \
  -H "Content-Type: application/json" \
  -d '{...}'

# Shows all headers and timing
```

### Check Response Headers

```bash
curl -i https://api.example.com/upgrade/analyze
# -i = include response headers
# Look for X-RateLimit-*, Content-Type, etc.
```

### Pretty Print JSON

```bash
curl ... | jq .
# or
curl ... | python -m json.tool
```

### Save Response for Analysis

```bash
curl -s ... > response.json
jq . response.json
```

---

## Security Best Practices

- **Never** commit API keys to version control
- Use environment variables: `$API_KEY`
- Rotate keys regularly (every 90 days)
- Use HTTPS only (https://, never http://)
- Don't share keys in chat/email/Slack
- Use different keys for dev/staging/production
- Monitor for unusual activity

---

## Links & Resources

- [Full API Reference](./API_REFERENCE.md)
- [Integration Guide](./INTEGRATION_GUIDE.md)
- [Code Examples](./CODE_EXAMPLES.md)
- [Deployment Guide](./DEPLOYMENT_GUIDE.md)
- [Main README](../README.md)

---

**Pro Tip**: Bookmark this page for quick lookups!
