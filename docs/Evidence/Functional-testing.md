# GearTrack — Functional Testing Evidence

## 1. GT-102 — Equipment Category Filtering

### 1.1 Category Filtering Test

**Objective:** Verify that selecting a category displays only matching equipment.

![Category filtering test](Evidence%20Picture/GT-102-01-category-filter.png)

**Figure 1 — Category filtering test.**

**Actual result:** Selecting Cameras displayed only Canon EOS R6 and Sony FX3.

**Result:** Passed.

## 2. GT-101 — Checkout Form Modal

### 2.1 Checkout Modal Test

**Objective:** Verify that clicking Checkout opens the modal with the required form fields.

![Checkout modal test](Evidence%20Picture/GT-101-01-checkout-modal.png)

**Figure 2 — Checkout modal test.**

**Actual result:** The modal displayed all three required fields, Cancel and Confirm Checkout buttons.

**Result:** Passed.

### 2.2 Successful Checkout Test

**Objective:** Verify that a successful checkout updates both dashboard panels.

![Successful checkout test](Evidence%20Picture/GT-101-02-successful-checkout.png)

**Figure 3 — Successful equipment checkout.**

**Actual result:** The equipment status changed to loaned, a new active loan appeared, and a success notification was displayed.

**Result:** Passed.


## 3. GT-104 — Return Equipment Flow

### 3.1 Return Confirmation Test

**Objective:** Verify that users must confirm an equipment return.

![Return confirmation dialog](Evidence%20Picture/GT-104-01-return-confirmation.png)

**Figure 4 — Equipment return confirmation dialog.**

**Actual result:** A confirmation dialog displayed the equipment name and provided OK and Cancel options.

**Result:** Passed.

### 3.2 Successful Return Test

**Objective:** Verify that returning equipment updates both equipment and active loan lists.

![Successful equipment return](Evidence%20Picture/GT-104-02-successful-return.png)

**Figure 5 — Successful equipment return.**

**Actual result:** The equipment became available, the active loan was removed, the active loan counter decreased and a success notification appeared.

**Result:** Passed.

## 4. GT-105 — Overdue Loan Highlighting

### 4.1 Overdue Highlighting and Summary Counters

**Objective:** Verify overdue loan identification, colour highlighting and summary counter accuracy.

![Overdue loan highlighting](Evidence%20Picture/GT-105-01-overdue-highlighting.png)

**Figure 6 — Overdue highlighting and loan summary counters.**

**Actual result:** The overdue loan was highlighted in red and the non-overdue loan in green. Both status indicators and summary counters displayed the correct information.

**Result:** Passed.

## 5. GT-106 — Live Inventory Search

### 5.1 Equipment Search Test

**Objective:** Verify partial and case-insensitive equipment searching.

![Equipment search test](Evidence%20Picture/GT-106-01-equipment-search.png)

**Figure 7 — Equipment search using a partial name.**

**Actual result:** Searching for "can" displayed only the Canon EOS R6 equipment card.

**Result:** Passed.


### 5.2 No Matching Equipment Test

**Objective:** Verify that a message is displayed when no equipment matches the search query.

![No matching equipment](Evidence%20Picture/GT-106-02-no-search-results.png)

**Figure 8 — Empty search results message.**

**Actual result:** Searching for "xs" displayed the message "No equipment matching your search."

**Result:** Passed.

## 6. GT-108 — CSV Export

### 6.1 CSV Download Test

**Objective:** Verify that the Export CSV button downloads a CSV file with a date-based filename.

![Successful CSV download](Evidence%20Picture/GT-108-01-csv-download.png)

**Figure 9 — Successful CSV file download.**

**Actual result:** The file `geartrack-loans-2026-12-10.csv` was downloaded successfully.

**Result:** Passed.

### 6.2 CSV Content Verification Test

**Objective:** Verify that the exported CSV contains the required columns and only active loan records.

![Exported CSV contents](Evidence%20Picture/GT-108-02-csv-contents.png)

**Figure 10 — Exported active loan records displayed in Microsoft Excel.**

**Actual result:** All five column headers and both active loan records were displayed correctly. Returned equipment was excluded from the export.

**Result:** Passed.