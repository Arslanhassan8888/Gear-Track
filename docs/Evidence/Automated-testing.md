# GearTrack — Automated Testing Evidence

## 1. GT-102 — Equipment Category Filtering

**Objective:** Verify category filtering through automated Cypress tests.

![GT-102 Cypress tests](Evidence%20Picture/GT-102-02-cypress.png)

**Figure 1 — Category filtering Cypress tests.**

**Actual results:**
- Category dropdown visibility: Passed.
- Cameras category filtering: Passed.
- Restoring all categories: Passed.

**Result:** 3/3 tests passed.

## 2. GT-101 — Checkout Form Modal

**Objective:** Verify the checkout modal and equipment checkout functionality.

![GT-101 Cypress test results](Evidence%20Picture/GT-101-03-cypress.png)

**Figure 2 — Automated checkout functionality testing.**

**Actual result:** All four Cypress tests passed, confirming correct modal behaviour, equipment availability and successful loan creation.

**Result:** 4/4 tests passed.

## 3. GT-104 — Return Equipment Flow

**Objective:** Verify the equipment return functionality and data persistence.

![GT-104 Cypress test results](Evidence%20Picture/GT-104-03-cypress.png)

**Figure 3 — Automated equipment return testing.**

**Actual result:** All three Cypress tests passed, confirming the return button visibility, successful equipment return, updates to both lists and data persistence after refreshing the page.

**Result:** 3/3 tests passed.


## 4. GT-105 — Overdue Loan Highlighting

**Objective:** Verify overdue loan identification and dynamic summary counters.

![GT-105 Cypress test results](Evidence%20Picture/GT-105-02-cypress.png)

**Figure 4 — Automated overdue loan testing.**

**Actual result:** All three Cypress tests passed, confirming correct overdue highlighting, handling of loans due today, accurate summary counters and automatic updates after returning overdue equipment.

**Result:** 3/3 tests passed.

## 5. GT-106 — Live Inventory Search

**Objective:** Verify equipment searching, debounce behaviour and combined category filtering.

![GT-106 Cypress test results](Evidence%20Picture/GT-106-03-cypress.png)

**Figure 5 — Automated inventory search testing.**

**Actual result:** Both Cypress tests passed, confirming name and ID searching, debounce behaviour, combined filtering and empty search results handling.

**Result:** 2/2 tests passed.

## 6. GT-108 — CSV Export

**Objective:** Verify CSV export functionality, filename format, column headers and active loan data.

![GT-108 Cypress test results](Evidence%20Picture/GT-108-05-cypress.png)

**Figure 6 — Automated CSV export testing.**

**Actual result:** The Cypress test passed, confirming that the download was triggered and the generated CSV contained the correct filename, headers and expected loan details.

**Result:** 1/1 test passed.