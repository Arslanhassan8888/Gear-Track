# GearTrack — Security Testing Evidence

## 1. GT-103 — DOM-based XSS Mitigation

**Regression testing date:** 10 December 2026

### 1.1 Equipment Name XSS Test

**Objective:** Verify that malicious HTML entered into an equipment name is displayed as plain text.

![alt text](image.png)

**Actual result:** The injected HTML was displayed as plain text without executing JavaScript.

**Result:** Passed