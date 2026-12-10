# GearTrack — Security Testing Evidence

## 1. GT-103 — DOM-based XSS Mitigation

### 1.1 Equipment Name XSS Test

**Objective:** Verify that injected HTML is displayed as plain text.

![Equipment name XSS test](Evidence%20Picture/GT-103-01-equipment-xss.png)

**Figure 1 — Equipment name XSS test.**

**Actual result:** The injected HTML was displayed as plain text without executing JavaScript.

**Result:** Passed.

### 1.2 Borrower Name XSS Test

**Objective:** Verify that injected HTML in the borrower name is displayed as plain text.

![Borrower name XSS test](Evidence%20Picture/GT-103-02-borrower-xss.png)

**Figure 2 — Borrower name XSS test.**

**Actual result:** The injected HTML was displayed as plain text without executing JavaScript.

**Result:** Passed.

### 1.3 Script Injection Test

**Objective:** Verify that injected script tags are displayed as plain text.

![Script injection test](Evidence%20Picture/GT-103-03-script-injection.png)

**Figure 3 — Script injection test.**

**Actual result:** The injected script was displayed as plain text in both the Available Equipment and Active Loans sections without executing JavaScript.

**Result:** Passed.

## 2. GT-108 — CSV Formula Injection Mitigation

### 2.1 CSV Formula Injection Test

**Objective:** Verify that potentially unsafe spreadsheet formulas are treated as text during CSV export.

![CSV formula input](Evidence%20Picture/GT-108-03-csv-injection-input.png)

**Figure 4 — Formula entered into the borrower name field.**

![CSV formula sanitisation result](Evidence%20Picture/GT-108-04-csv-injection-result.png)

**Figure 5 — Sanitised formula displayed in Microsoft Excel.**

**Actual result:** The application prefixed the formula with an apostrophe. Excel displayed the value as text instead of calculating the formula.

**Result:** Passed.

**Limitation:** This test confirms the mitigation for the tested input in Microsoft Excel but does not guarantee protection across all spreadsheet applications.