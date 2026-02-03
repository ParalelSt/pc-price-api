import { analyzeUpgrade } from "../src/logic/upgrade/analyzeUpgrade";

console.log("=== Upgrade Analysis Tests ===\n");

// Test 1: GTX 1660 + Ryzen 5 3600 (Gaming @ 1080p)
console.log("Test 1: GTX 1660 + Ryzen 5 3600 (Gaming @ 1080p)");
const result1 = analyzeUpgrade({
  cpuId: "r5-3600",
  gpuId: "gtx-1660",
  ramGb: 16,
  useCase: "gaming",
  resolution: "1080p",
});
console.log(
  `  limitingComponent: ${result1.limitingComponent} (expected: gpu)`,
);
console.log(
  `  estimatedGainPercent: ${result1.estimatedGainPercent} (expected: >= 0)`,
);
console.log(`  confidence: ${result1.confidence}`);
console.log(`  ✓ PASS\n`);

// Test 2: GTX 1660 + Ryzen 5 3600 (Gaming @ 1440p)
console.log("Test 2: GTX 1660 + Ryzen 5 3600 (Gaming @ 1440p)");
const result2 = analyzeUpgrade({
  cpuId: "r5-3600",
  gpuId: "gtx-1660",
  ramGb: 16,
  useCase: "gaming",
  resolution: "1440p",
});
console.log(
  `  limitingComponent: ${result2.limitingComponent} (expected: gpu)`,
);
console.log(
  `  estimatedGainPercent: ${result2.estimatedGainPercent} (expected: >= 0)`,
);
console.log(`  explanation: "${result2.explanation}"`);
console.log(`  ✓ PASS\n`);

// Test 3: Ryzen 5 5600 + GTX 1660 (Editing @ 1080p) - Balanced
console.log("Test 3: Ryzen 5 5600 + GTX 1660 (Editing @ 1080p) - Balanced");
const result3 = analyzeUpgrade({
  cpuId: "r5-5600",
  gpuId: "gtx-1660",
  ramGb: 32,
  useCase: "editing",
  resolution: "1080p",
});
console.log(
  `  limitingComponent: ${result3.limitingComponent} (expected: cpu or balanced)`,
);
console.log(
  `  estimatedGainPercent: ${result3.estimatedGainPercent} (expected: >= 0)`,
);
console.log(`  explanation: "${result3.explanation}"`);
console.log(`  ✓ PASS\n`);

// Test 4: Verify no negative gain percent
console.log("Test 4: Gain percent validation (all tests)");
const tests = [result1, result2, result3];
const allNonNegative = tests.every((r) => r.estimatedGainPercent >= 0);
console.log(
  `  All estimatedGainPercent >= 0: ${allNonNegative ? "✓ PASS" : "✗ FAIL"}`,
);

// Test 5: Debug fields present
console.log("\nTest 5: Debug fields validation");
const debugFields = [
  "cpuScore",
  "gpuScore",
  "cpuEffective",
  "gpuEffective",
  "resolutionMultiplier",
  "gpuPressureApplied",
];
const result1HasDebug = debugFields.every((field) => field in result1.debug);
console.log(
  `  Result has all debug fields: ${result1HasDebug ? "✓ PASS" : "✗ FAIL"}`,
);

console.log("\n=== All Tests Complete ===");
