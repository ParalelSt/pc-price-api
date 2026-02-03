# FAQ & Troubleshooting

Answers to common questions and solutions for problems.

---

## Table of Contents

- [General Questions](#general-questions)
- [API Usage](#api-usage)
- [Integration Issues](#integration-issues)
- [Performance & Limits](#performance--limits)
- [Authentication & Security](#authentication--security)
- [Data & Accuracy](#data--accuracy)
- [Deployment Issues](#deployment-issues)
- [Contact & Support](#contact--support)

---

## General Questions

### What does this API do?

The PC Upgrade Analyzer identifies which component (CPU, GPU, or RAM) is causing a performance bottleneck in a computer, and recommends which component to upgrade first for the biggest performance gain.

### Who should use this API?

- **System builders** - Help customers optimize their builds
- **PC retailers** - Recommend upgrades based on customer specs
- **Gaming platforms** - Suggest upgrades for specific games
- **Content creators** - Recommend upgrades for editing workloads
- **Tech support** - Analyze customer PCs and troubleshoot

### How accurate is the analysis?

The API uses deterministic algorithms based on:

- Component performance ratings
- Workload-specific weighting (gaming vs editing vs streaming)
- Display resolution impact
- Industry-standard bottleneck detection

**Confidence levels**:

- **High**: Clear bottleneck detected
- **Medium**: Close balance between components
- **Low**: Very minimal difference

### Is this free?

The API requires authentication with an API key. Contact sales for pricing.

### What components are supported?

**CPUs**: Intel (Core i5/i7/i9) and AMD (Ryzen 5/7/9) models from 2020+

**GPUs**: NVIDIA (GTX/RTX) and AMD (RX) models from 2020+

See `/debug/models` endpoint for complete list.

---

## API Usage

### How do I get started?

1. Get an API key from your account dashboard
2. Make a POST request to `/upgrade/analyze`
3. Include your CPU, GPU, RAM, use case, and resolution
4. Parse the response for bottleneck info

```bash
curl -X POST https://api.example.com/upgrade/analyze \
  -H "Authorization: Bearer YOUR_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "cpuId": "r5-3600",
    "gpuId": "gtx-1660",
    "ramGb": 16,
    "useCase": "gaming",
    "resolution": "1440p"
  }'
```

### What's the difference between use cases?

| Use Case      | CPU Weight | GPU Weight | Focus             | RAM                |
| ------------- | ---------- | ---------- | ----------------- | ------------------ |
| **Gaming**    | 40%        | 60%        | Frame rate        | 16+ GB             |
| **Editing**   | 60%        | 40%        | Rendering speed   | 32+ GB recommended |
| **Streaming** | 50%        | 50%        | Encode + gameplay | 32 GB              |

### Why does my result say "balanced"?

This means your CPU and GPU are well-matched. No single component dominates. You could upgrade either one for similar gains.

### What if a component is not in the list?

Contact support with the component model. We're constantly expanding the database.

**Workaround**: Use a comparable model's ID:

- GTX 1650 not listed? Use GTX 1660 as substitute
- Ryzen 5 3500 not listed? Use Ryzen 5 3600

### Can I analyze older hardware?

The API focuses on components from 2020+. For older hardware:

- Submit the model to support
- Use comparable newer models for estimates

---

## Integration Issues

### "Invalid API key" error

**Check**:

1. API key is in `Authorization` header
2. Format is `Bearer YOUR_KEY` (with space)
3. Key is not expired
4. Key hasn't been revoked

```bash
# Correct format
curl -H "Authorization: Bearer abc123def456" ...

# Incorrect (missing "Bearer")
curl -H "Authorization: abc123def456" ...

# Incorrect (wrong case)
curl -h "authorization: bearer abc123" ...
```

### "Missing required fields" error

All 5 fields required:

- `cpuId` - CPU model identifier
- `gpuId` - GPU model identifier
- `ramGb` - RAM amount (4-128)
- `useCase` - one of: gaming, editing, streaming
- `resolution` - one of: 1080p, 1440p, 4k

```javascript
// Correct
const payload = {
  cpuId: "r5-3600",
  gpuId: "gtx-1660",
  ramGb: 16,
  useCase: "gaming",
  resolution: "1440p",
};

// Wrong (missing useCase)
const payload = {
  cpuId: "r5-3600",
  gpuId: "gtx-1660",
  ramGb: 16,
  resolution: "1440p",
};
```

### "Component not found" error

The CPU or GPU ID doesn't exist.

**Solution**:

1. Call `/debug/models` to list valid IDs
2. Check spelling (case-sensitive)
3. Use a similar model ID if exact match unavailable

```bash
# Get list of valid IDs
curl https://api.example.com/debug/models \
  -H "Authorization: Bearer YOUR_KEY" | jq '.cpus, .gpus'
```

### "Invalid RAM value" error

RAM must be between 4 and 128 GB.

```javascript
ramGb: 16; // ✓ Valid
ramGb: 2; // ✗ Too low (minimum 4)
ramGb: 256; // ✗ Too high (maximum 128)
```

### CORS errors in browser

If you get CORS errors when calling from browser:

**Cause**: Browser origin not in allowed list

**Solutions**:

1. Call API from your backend instead
2. Request support to add your domain
3. Use JSONP/proxy if available

```javascript
// ✓ Better: Call from your backend
const response = await fetch('/api/analyze', {
  method: 'POST',
  body: JSON.stringify(config)
});

// ✗ Avoid: Direct browser call (CORS issues)
fetch('https://api.example.com/upgrade/analyze', ...)
```

### Timeout/slow response

The API is taking too long to respond.

**Common causes**:

- Server is busy (retry in a few seconds)
- Network latency (try from different location)
- Rate limit applied (wait before retrying)

**Solution**:

```javascript
// Add timeout
const controller = new AbortController();
const timeoutId = setTimeout(() => controller.abort(), 5000);

try {
  const response = await fetch(url, { signal: controller.signal });
} catch (error) {
  if (error.name === "AbortError") console.log("Timeout");
} finally {
  clearTimeout(timeoutId);
}
```

---

## Performance & Limits

### What's the rate limit?

Default: **100 requests per 15 minutes**

Check headers:

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1234567890
```

### I hit the rate limit

Wait until the `X-RateLimit-Reset` time, then retry.

**Better approach**:

1. Cache results (same config = same result)
2. Batch requests efficiently
3. Contact support for higher limits if needed

### How fast is the API?

**Typical response times**:

- p50: 50-100ms
- p95: 150-200ms
- p99: 300-500ms

**Factors affecting speed**:

- Network latency to API location
- Server load
- Your network connection

### Can I cache results?

**Yes!** Same input always gives same output:

```javascript
const cache = new Map();

function analyze(config) {
  const key = JSON.stringify(config);

  if (cache.has(key)) {
    return cache.get(key);  // Return cached result
  }

  const result = await callApi(config);
  cache.set(key, result);   // Cache for later
  return result;
}
```

### What's your SLA/uptime?

Check our status page: `https://status.example.com`

Target: 99.9% uptime (all times UTC)

---

## Authentication & Security

### How should I store my API key?

**Do**:

- ✓ Store in environment variables
- ✓ Use secrets manager (AWS, Azure, Vault)
- ✓ Use `.env` file (never commit to git)
- ✓ Rotate keys regularly

**Don't**:

- ✗ Hardcode in source code
- ✗ Commit to version control
- ✗ Share in chat/email/Slack
- ✗ Use in client-side code

```javascript
// ✓ Correct
const apiKey = process.env.UPGRADE_API_KEY;

// ✗ Wrong
const apiKey = "key_12345678901234567890";
```

### Can I regenerate my API key?

Yes, from your dashboard:

1. Go to API Keys section
2. Click "Regenerate"
3. Old key becomes inactive
4. Update all applications with new key

**Rotation process**:

1. Generate new key
2. Update environment variables
3. Restart services
4. Verify in logs all requests use new key
5. Delete old key

### Should I use the same key everywhere?

No. Create separate keys for:

- **Production**
- **Staging**
- **Development**
- **Testing**

This lets you revoke one without affecting others.

```bash
# .env file
UPGRADE_API_KEY_PROD=key_prod_xxx
UPGRADE_API_KEY_DEV=key_dev_xxx
UPGRADE_API_KEY_TEST=key_test_xxx
```

### How do I know if my key was compromised?

**Signs**:

- Sudden spike in rate limiting
- Unexpected usage charges
- Unusual request patterns in logs

**Action if compromised**:

1. Regenerate the key immediately
2. Check logs for suspicious activity
3. Contact support
4. Reset related passwords

---

## Data & Accuracy

### How do you determine which component is the bottleneck?

We use ratio-based detection:

```
If CPU_Score < GPU_Score / 1.05
  → CPU is bottleneck
Else if GPU_Score < CPU_Score / 1.05
  → GPU is bottleneck
Else
  → Balanced
```

The 1.05 threshold allows 5% tolerance for balanced systems.

### Why does my GPU show as bottleneck for gaming?

Gaming is GPU-heavy (60% weight vs 40% CPU). Most gaming configs are GPU-limited.

Reasons:

- High resolution (1440p/4K increases GPU load)
- GPU pressure multiplier (+15% for gaming)
- GPU-intensive game

### How is the gain percentage calculated?

Different formulas for CPU vs GPU upgrades:

**GPU bottleneck**:

```
gain = (new_gpu_score - old_gpu_score) / old_gpu_score × (gpu_weight / 100)
```

**CPU bottleneck**:

```
gain = (new_cpu_score - old_cpu_score) / old_cpu_score × (cpu_weight / 100)
```

Gains are capped at reasonable limits and never negative.

### What if I have an older GPU but newer CPU?

The API analyzes the current configuration. If balanced, either upgrade works.

**Example**:

- CPU: Ryzen 7 5700X (modern)
- GPU: GTX 1050 (older)

Result: GPU likely bottleneck (big upgrade needed)

### Do you consider software factors?

Not directly. We focus on hardware specs because:

- Driver updates change performance regularly
- Software is too variable
- Hardware specs are stable

**But consider**:

- Driver version (always update)
- OS optimization
- Thermal issues (cooling)
- Power supply adequacy

---

## Deployment Issues

### Docker container won't start

**Check logs**:

```bash
docker logs container-name
```

**Common issues**:

1. Port already in use

   ```bash
   docker run -p 3001:3000 ...
   ```

2. Missing environment variables

   ```bash
   docker run -e API_KEY=xxx ...
   ```

3. Image not built
   ```bash
   docker build -t upgrade-api .
   docker run upgrade-api
   ```

### Health check failing

```bash
# Check endpoint directly
curl http://localhost:3000/health

# Should return
{"status": "ok"}

# If error, check logs
docker logs -f container-name
```

### Out of memory

**Symptoms**: Process killed, "OOM", slow response

**Solution**:

```javascript
// In your app, implement caching
const cache = new Map();
const MAX_CACHE_SIZE = 1000;

if (cache.size > MAX_CACHE_SIZE) {
  // Clear oldest entries
  const keys = Array.from(cache.keys());
  cache.delete(keys[0]);
}
```

### Database connection issues

If using database for logging/analytics:

```bash
# Test connection
psql "postgresql://user:pass@host:5432/dbname"

# Check connection pool
SELECT count(*) FROM pg_stat_activity;

# Increase pool in .env
DB_POOL_SIZE=30
```

---

## Contact & Support

### How do I contact support?

| Channel                   | Response Time | Best For        |
| ------------------------- | ------------- | --------------- |
| Email support@example.com | 24 hours      | Non-urgent      |
| Chat dashboard            | 1 hour        | Quick questions |
| Phone +1-555-0123         | Immediate     | Critical issues |

### What information should I include?

1. **Error message** - Exact error text
2. **Request details** - What you sent
3. **Response** - What you received
4. **Timestamp** - When it happened (UTC)
5. **API key** - Last 4 characters (xxx...1234)
6. **Environment** - Dev/staging/prod

### Example support request:

```
Subject: 401 error on /upgrade/analyze

I'm getting a 401 Unauthorized error when calling the API.

Request:
POST https://api.example.com/upgrade/analyze
Authorization: Bearer key...4567
Content-Type: application/json
{
  "cpuId": "r5-3600",
  "gpuId": "gtx-1660",
  "ramGb": 16,
  "useCase": "gaming",
  "resolution": "1440p"
}

Response:
{"error": "Invalid API key"}

Timestamp: 2026-02-03 14:32:45 UTC
API Key: key...4567
Environment: Production
```

### Where can I get more help?

- [API Reference](./API_REFERENCE.md) - Complete endpoint documentation
- [Integration Guide](./INTEGRATION_GUIDE.md) - Platform-specific guides
- [Code Examples](./CODE_EXAMPLES.md) - Working code samples
- [Deployment Guide](./DEPLOYMENT_GUIDE.md) - Setup instructions
- [Quick Reference](./QUICK_REFERENCE.md) - Quick lookups
- [Main README](../README.md) - Project overview

### Any beta/unreleased features?

Join our beta program at `https://example.com/beta`

Early access to:

- New component models
- Improved algorithms
- Advanced features
- Direct feedback with product team

### How often are components updated?

- **New models**: Monthly review for releases
- **Performance ratings**: Quarterly updates
- **Algorithms**: As improved (transparent in changelog)

See [CHANGELOG.md](../CHANGELOG.md) for full history.

---

## Still need help?

- Try the [Quick Reference](./QUICK_REFERENCE.md) for fast answers
- Check [Code Examples](./CODE_EXAMPLES.md) for working solutions
- Review [API Reference](./API_REFERENCE.md) for details
- Email support@example.com

We're here to help! 🎮
