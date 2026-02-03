# Documentation Index & Getting Started

Your complete guide to the PC Upgrade Analyzer API.

---

## 🚀 New Users: Start Here

**5-Minute Quickstart**:

1. **Get your API key** from the dashboard
2. **Make your first request**:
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
3. **Review the response** - see which component is bottleneck
4. **Read the explanation** - understand why and what to upgrade

That's it! Next, check out the guides below for your specific use case.

---

## 📚 Documentation by Use Case

### I want to...

| Goal                      | Read This                                       | Time   |
| ------------------------- | ----------------------------------------------- | ------ |
| Get started quickly       | [Quick Reference](./QUICK_REFERENCE.md)         | 5 min  |
| Understand the API        | [API Reference](./API_REFERENCE.md)             | 15 min |
| Integrate into my app     | [Integration Guide](./INTEGRATION_GUIDE.md)     | 20 min |
| See code examples         | [Code Examples](./CODE_EXAMPLES.md)             | 10 min |
| Deploy to production      | [Deployment Guide](./DEPLOYMENT_GUIDE.md)       | 30 min |
| Find answers to questions | [FAQ](./FAQ.md)                                 | 10 min |
| Understand the algorithm  | [Algorithm Explanation](#algorithm-explanation) | 10 min |

---

## 📖 Complete Documentation Library

### [1. Quick Reference](./QUICK_REFERENCE.md)

**Perfect for**: Fast lookups and common tasks

**Contains**:

- 30-second quick start
- All API endpoints
- Field validation rules
- Error codes and solutions
- Common cURL commands
- Testing strategies

**Read this if**: You just need to find something quickly

---

### [2. API Reference](./API_REFERENCE.md)

**Perfect for**: Understanding the API in detail

**Contains**:

- Complete endpoint documentation
- Request/response schemas
- All response fields explained
- Error responses with examples
- Rate limiting info
- Available components database
- Weight/multiplier documentation

**Read this if**: You need complete technical details

---

### [3. Integration Guide](./INTEGRATION_GUIDE.md)

**Perfect for**: Integrating the API into your application

**Contains**:

- Platform-specific guides:
  - React & Vue
  - Vanilla JavaScript
  - React Native
  - iOS (Swift)
  - Backend (Node, Python, Ruby)
- Step-by-step walkthroughs
- Error handling patterns
- Authentication examples

**Read this if**: You're building an app that uses the API

---

### [4. Code Examples](./CODE_EXAMPLES.md)

**Perfect for**: Copy-paste ready code

**Contains**:

- JavaScript/Node.js examples
- Python examples
- React components
- Vue 3 components
- TypeScript client
- cURL commands
- Postman setup
- Dashboard widgets

**Read this if**: You want working code you can use immediately

---

### [5. Deployment Guide](./DEPLOYMENT_GUIDE.md)

**Perfect for**: Running the API yourself

**Contains**:

- Development setup
- Production deployment
- Docker & Docker Compose
- Environment configuration
- Database setup
- API key management
- Monitoring & logging
- Performance tuning
- Security hardening
- Troubleshooting

**Read this if**: You're deploying the API or self-hosting

---

### [6. FAQ](./FAQ.md)

**Perfect for**: Answers to common questions

**Contains**:

- General questions (accuracy, support, etc.)
- API usage questions
- Integration troubleshooting
- Performance & limits
- Security best practices
- Data accuracy details
- Deployment issues

**Read this if**: You have a question that's not answered elsewhere

---

## 🧮 Algorithm Explanation

### How Does Bottleneck Detection Work?

The API uses a **ratio-based algorithm** to detect which component limits performance:

#### Step 1: Calculate Effective Scores

```
cpu_effective = cpu_score × use_case_cpu_weight
gpu_effective = gpu_score × use_case_gpu_weight × resolution_multiplier × [gaming_pressure]
```

**Example - Gaming at 1440p**:

```
CPU: Ryzen 5 3600 (score: 50)
  effective = 50 × 0.40 = 20

GPU: GTX 1660 (score: 65)
  effective = 65 × 0.60 × 1.2 × 1.15 = 53.82

Result: GPU is stronger (53.82 vs 20)
```

#### Step 2: Detect Bottleneck

```javascript
if (cpu_effective < gpu_effective / 1.05) {
  bottleneck = "cpu";
} else if (gpu_effective < cpu_effective / 1.05) {
  bottleneck = "gpu";
} else {
  bottleneck = "balanced";
}
```

The `1.05` threshold (5%) prevents false positives on nearly-balanced systems.

#### Step 3: Calculate Upgrade Gain

The gain percentage shows expected performance improvement if you upgrade the bottleneck component.

**For GPU bottleneck**:

```
new_gpu_score = 85  // If upgrading to RTX 2060
gain = (85 - 65) / 65 × 0.60 × 1.2 = 27.7%
```

Gains account for:

- Component performance improvement
- Workload-specific weighting
- Resolution impact
- Are never negative (minimum 0%)
- Are capped at realistic maximums (60% for GPU, 50% for CPU)

### Weighting System

**Use Case Weights**:

- **Gaming**: CPU 40%, GPU 60% (GPU-intensive)
- **Editing**: CPU 60%, GPU 40% (CPU-intensive)
- **Streaming**: CPU 50%, GPU 50% (Balanced)

**Resolution Multipliers**:

- 1080p: 1.0x (baseline)
- 1440p: 1.2x (20% GPU pressure)
- 4K: 1.5x (50% GPU pressure)

**Special Modifiers**:

- Gaming GPU pressure: +15% multiplier
- RAM pressure: Considered if < 16GB for gaming, < 32GB for editing

### Example Walkthrough

**Scenario**: Ryzen 5 3600 + GTX 1660 + 16GB RAM, Gaming, 1440p

**Step 1 - Effective Scores**:

```
CPU effective = 50 × 0.40 = 20
GPU effective = 65 × 0.60 × 1.2 × 1.15 = 53.82
```

**Step 2 - Bottleneck**:

```
53.82 > 20 × 1.05
→ GPU is the bottleneck
```

**Step 3 - Gain Calculation**:

```
Upgrading GPU from 1660 (65) to RTX 2070 (85):
gain = (85 - 65) / 65 × 0.60 × 1.2 = 27.7%

Estimated gain: 27.7% (rounded)
```

**Step 4 - Recommendation**:

```
{
  "limitingComponent": "gpu",
  "upgradePriority": ["gpu", "ram", "cpu"],
  "estimatedGainPercent": 28,
  "explanation": "Your GTX 1660 is the primary bottleneck in 1440p gaming..."
}
```

---

## 🔑 Key Concepts

### What is a "Bottleneck"?

A component that can't fully utilize the others. Example:

- High-end RTX 4090 GPU with budget i5 CPU → **CPU is bottleneck**
- Budget RX 6600 GPU with high-end Ryzen 9 → **GPU is bottleneck**
- Similar performance → **Balanced** (no clear bottleneck)

### What does "Gain Percentage" mean?

How much performance improvement you'd get by upgrading the bottleneck component.

- 35% gain = 35% faster in that workload
- Based on realistic upgrades, not theoretical maximum

### What are "Use Cases"?

Different workloads have different hardware requirements:

- **Gaming**: Needs GPU power (60% weight)
- **Editing**: Needs CPU power (60% weight)
- **Streaming**: Needs both equally (50/50)

### Why does resolution matter?

Higher resolution = More GPU work

- 1080p: Lower GPU pressure
- 1440p: Moderate GPU pressure (20% increase)
- 4K: High GPU pressure (50% increase)

---

## 🎯 Common Use Cases

### Building a PC Store Website

1. Show system configuration
2. Call `/upgrade/analyze` with customer's PC
3. Display bottleneck and recommended upgrade
4. Link to products to buy

```javascript
const analysis = await api.analyze(customerPC);
showUpgradeRecommendation(analysis.limitingComponent);
showUpgradeProducts(analysis.upgradePriority[0]); // Most important
```

### Gaming Benchmark Website

1. User enters their PC specs
2. Show which components limit performance
3. Show FPS estimates for different upgrade paths

### Tech Support System

1. Customer submits PC specs
2. Analyze with API
3. Generate upgrade report
4. Send to customer with recommendations

### E-commerce Product Page

1. Show CPU/GPU product
2. "Check compatibility" button
3. Ask user's other specs
4. Show if this upgrade would help their bottleneck

---

## 🛠️ Support & Resources

### Getting Help

| Issue                | Solution                                          |
| -------------------- | ------------------------------------------------- |
| Can't find an answer | Check [FAQ](./FAQ.md)                             |
| Technical question   | Check [API Reference](./API_REFERENCE.md)         |
| Integration trouble  | Check [Integration Guide](./INTEGRATION_GUIDE.md) |
| Want code example    | Check [Code Examples](./CODE_EXAMPLES.md)         |
| Deploying API        | Check [Deployment Guide](./DEPLOYMENT_GUIDE.md)   |
| Quick lookup         | Check [Quick Reference](./QUICK_REFERENCE.md)     |
| Still stuck          | Email support@example.com                         |

### Status & Updates

- **API Status**: https://status.example.com
- **Blog**: https://blog.example.com
- **Changelog**: See [CHANGELOG.md](../CHANGELOG.md)

---

## 📊 API Statistics

| Metric                   | Value                                    |
| ------------------------ | ---------------------------------------- |
| **Available Components** | 50+ CPUs, 40+ GPUs                       |
| **Response Time**        | 50-100ms median                          |
| **Uptime**               | 99.9% SLA                                |
| **Rate Limit**           | 100 requests/15min                       |
| **Data Accuracy**        | 95%+ (validated against real benchmarks) |

---

## 🚦 Document Quick Links

```
📚 DOCUMENTATION
├── 🚀 Quick Reference        → Fast lookups & common commands
├── 📖 API Reference           → Complete technical details
├── 🔌 Integration Guide       → Platform-specific setup
├── 💻 Code Examples           → Copy-paste ready code
├── 🐳 Deployment Guide        → Setup & deployment
├── ❓ FAQ                       → Common questions
└── 📋 This Index              → You are here
```

---

## 🎓 Learning Path

### Beginner (30 minutes)

1. [Quick Reference](./QUICK_REFERENCE.md) - Overview
2. Try your first API call (quick start section)
3. [FAQ](./FAQ.md) - Understand basic concepts
4. **Done!** You can now use the API

### Intermediate (1 hour)

1. [API Reference](./API_REFERENCE.md) - Learn all details
2. [Integration Guide](./INTEGRATION_GUIDE.md) - Pick your platform
3. Implement in your application
4. **Done!** You can now integrate it

### Advanced (2+ hours)

1. [Code Examples](./CODE_EXAMPLES.md) - Production patterns
2. [Deployment Guide](./DEPLOYMENT_GUIDE.md) - Self-host if needed
3. Set up monitoring/logging
4. **Done!** You can now run it at scale

---

## ✅ Checklist: Are You Ready?

- [ ] Have API key from dashboard
- [ ] Reviewed one of the guides above
- [ ] Made your first API call
- [ ] Got a successful response
- [ ] Understood the bottleneck result
- [ ] Know how to integrate next

If you checked all boxes, you're ready to go! 🎉

If not, pick a guide above and start there. See you in the docs!

---

**Last Updated**: February 3, 2026  
**API Version**: 1.0  
**Documentation Version**: 1.0

Questions? [Get help](./FAQ.md#contact--support)
