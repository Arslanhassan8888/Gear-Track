**Project:** GearTrack — Department Equipment Loan Manager  
**Module:** Advanced Web Development — Level 6  

## Purpose

This document will record the significant architectural decisions made during the development of GearTrack.

Each ADR will explain the problem, alternative solutions considered, the selected approach, the reasons for the decision, and its positive and negative consequences.

# ADR-001 — Secure DOM Rendering and XSS Mitigation (GT-103)

## Context and Problem Analysis

At the first review of the project and ticket number three of GearTrack's existing code, I identified a potential DOM-based Cross-Site Scripting(XSS) vulnerability in the “renderEquipmentList()” and “renderActiveLoans() functions. According to MDN Web Docs (2026), using “innerHTML” with untrusted data may allow malicious JavaScript code to run in the browser. Considering that GearTrack stores borrower information in “localStorage”, this presents potential security and privacy risks. Therefore, it is essential to address this vulnerability before developing additional features.

## Alternative Solutions and Critical Evaluation

I initially considered manual HTML escaping, which converts special characters into HTML entities. While this option required minimal code modifications, OWASP (2021a) explains that encoding must suit the context in which the data will appear. Therefore, this limitation could leave the application exposed to threats.

An alternative approach was to use a sanitisation library, such as DOMPurify, to remove malicious HTML while preserving safe formatting. However, OWASP (2021a) highlights the importance of regularly updating sanitisation libraries. Since GearTrack does not require formatted user-generated content, implementing this solution would introduce unnecessary dependencies and additional maintenance obligations.

The third approach involved using native DOM methods such as “createElement()”, “textContent” and “append()”. Compared with the previous alternatives, this method prevents untrusted text from being processed as HTML and directly addresses the identified XSS vulnerability (OWASP, 2021b) .

## Decision and Architectural Impact

I selected native DOM methods because they offer an appropriate balance between security, simplicity and maintainability. OWASP (2021b) recommend using “textContent” to insert untrusted information into DOM elements. Additionally, MDN Web Docs (2024) explain how “append” can be used to insert dynamically created elements alongside plain text content.

I refactored both rendering functions without changing the existing CSS class or data retrieval mechanisms. By restricting modifications to “app.js”, I maintained the separation of concerns and adhered to the architectural requirements specified in the README. Therefore. Future features could use the same secure rendering approach without changing the data service.

## Consequences and Trade-offs

The selected approach improves security and avoids external dependencies, but it requires more code to create DOM elements than template literals. This trade-off could negatively affect maintainability as the application grows. Implementing a reusable card function could help to overcome this limitation.

Despite improving application security, secure DOM rendering alone cannot provide complete protection. A Production environment would require additional measures, including stronger data storage controls and an appropriate Content Security Policy (OWASP, 2025). However, considering GearTrack’s architectural constraints and plain-text requirements, native DOM methods remain a suitable solution without introducing unnecessary complexity.

# ADR-002 — Dynamic Equipment Category Filtering (GT-102)

## Context and Problem Analysis

During my review of GearTrack, I identified that displaying all equipment records without category filtering reduces usability as the inventory size increases. To address this limitation, GT-102 required dynamically generated category options and immediate filtering without reloading the webpage, while preserving the existing data service and secure rendering architecture.

## Alternative Solutions and Critical Evaluation

The first approach involved dynamically controlling the visibility of existing equipment cards based on the category selection. Although this avoids recreating DOM elements, synchronising visibility with changes to equipment records could introduce additional complexity and reduce overall maintainability of the implementation (Styles and classes, 2022).

As an alternative, using JavaScript’s “filter()” method would generate a new array containing records that satisfy a specified condition (JavaScript.info, 2023). This approach allows the existing rendering function to process matching equipment records while maintaining the integrity of the original data array.

## Decision and Architectural Impact

I decided to implement array filtering because it maintains separation between equipment record selection and presentation logic. Instead of controlling individual card visibility, this approach allows GeatTrack to reuse its existing rendering logic, reducing additional DOM management requirements.

Hardcoding categories was considered unsuitable because new inventory categories would require manual code modifications. Kantor (2022b) explains that a “Set” stores unique values, and combining it with “map()” and spread syntax enables the generation of categories directly from the equipment record, thereby preventing duplication and reducing ongoing maintenance requirements.

I separated “initialiseCategoryFilter()” from “renderEquipmentList()” to improve modularity, clarify responsibilities, and prevent duplicate dropdown options. Kantor (2022a) describe the “change” event as a mechanism for handling dropdown selections. Consequently, the equipment list supports dynamic updates in response to user interaction without requiring a webpage reload.

This implementation preserved the responsibility of “dataService .js” while reusing the secure DOM rendering introduced in GT-103, ensuring architectural consistency and facilitating the subsequent integration of category filtering with inventory search in GT-106.

## Consequences and Trade-offs

The selected approach enhances maintainability and extensibility but introduces additional rendering operations when recreating equipment cards. Wagner, Lewis and Polard (2025) explain how DOM size and Layout complexity affect interaction performance. However, our project uses a relatively small inventory; I considered this trade-off reasonable.

Another limitation is that category generation occurs only during application initialisation. Therefore, future real-time inventory changes would require the dropdown to be updated automatically to ensure it remains consistent with stored data.

# ADR-003 – GT-101: Checkout Form Modal

## Context and Problem Analysis

The original GearTrack allowed department staff to check equipment availability but lacked loan-creation functionality. GT-101 therefore required an interactive checkout interface to collect borrower information while minimising disruption to existing dashboard interactions. Fessenden (2017) explains that “modal dialogs” direct user attention towards specific actions but may interrupt ongoing workflow; consequently, a short modal form was selected as an appropriate solution for GearTracks’ checkout process

## Alternative Solutions and Critical Evaluation

JavaScript’s “prompt” methods offered the advantage of requiring minimal code. However, MDN Web Docs (2026) explain that this method retrieves a single text value from users. Collecting borrower details would therefore require multiple consecutive prompts, restricting input validation and interface customisation. Consequently, this approach was unsuitable for this application’s checkout functionality.

In contrast, a custom modal developed using HTML, CSS and JavaScript would offer greater design and flexibility. However, W3C (2024) highlight accessibility requirements, including keyboard navigation and focus management. Implementing these behaviours manually would require additional development and maintenance effort.

## Architectural Decision and Justification

I considered the native HTML “dialog” element suitable because “showModal()” provides automatic focus management and prevents background interaction (web.dev, 2023). These support accessibility while reducing implementation complexity.

I also implemented a single reusable modal that uses “dataset” to store the selected equipment ID. I combined native HTML validation with JavaScript checks for borrower details and return dates. MDN Web Docs (2025) explain that native constraint validation reduces additional JavaScript requirements and improves maintainability

In addition, I preserved the separation between interface management and data persistence by using asynchronous operations. According JavaScript.info (2020), “async/await” allows execution to wait for a Promise to settle. This ensures both dashboard sections refresh after successful loan creation through “dataService. saveLoan ()” without reloading the page.

## Consequences and Trade-offs

Despite these benefits, users can bypass client-side validation, and OWASP (2019) recommends implementing server-side validation. Therefore, although the current approach meets GearTrack's requirements, a production environment would need server-side validation to improve security and protect data integrity.

# ADR-004 — Return Equipment Flow (GT-104)

## Context and Problem Analysis

After completing GT-011, GearTrack allowed staff to create loans but did not support equipment returns. GT-104 therefore required a mechanism to restore equipment availability, update loan statuses and keep both dashboard sections consistent without reloading the webpage. Furthermore, retaining historical loan records was considered important to support future reporting and maintain a complete loan history.

## Alternative Solutions and Critical Evaluation

I initially considered permanently removing completed loan records using JavaScript’s “splice()” method, which allows elements to be removed directly from an existing array. Although this would make active loan management easier, historical loan information would be lost when saving the updated records (JavaScript.info, 2023).

An alternative approach involved maintaining separate collections for active and returned loans. Rascia and Tagliaferri (2017) demonstrate how push() and splice() add and remove elements from an array. However, transferring loan records between separate collections would require additional persistence operations and increase overall implementation complexity.

## Decision and Architectural Impact

I considered the status-based approach more suitable because it preserves loan history without introducing additional collections and allows us to keep the business logic separate from interface responsibilities. Consequently, implementing “returnLoan()” within “dataService.js” preserved GearTrack’s existing architectural separation of concerns (Ardalis, 2023).

According to MDN Web Docs (2026), “find()” returns the first array element matching a specified condition. I selected this method to locate the loan and equipment records, confirm their existence, and ensure the loan remained active before updating their status, which helped prevent invalid return operations.

In addition, Sahil (2024) explains that “filter()” creates a new array without modifying the original. Therefore, I used this method within “renderActiveLoans()” to hide returned loans while retaining historical records. Reusing existing rendering functions also reduces code duplication and maintains architectural consistency.

## Consequences and Trade-offs

While my selected approach preserves loan history, equipment and loan records are saved separately in " localStorage ", which could cause data inconsistencies if either operation fails. According to SQLite.org (2026), database transactions prevent this problem by ensuring related changes succeed or fail together, helping maintain data consistency.

# ADR-005 — Overdue Loan Highlighting (GT-105)

## Context and Problem Analysis

After the implementations done so far, the application displayed active loans without distinguishing overdue equipment, making it difficult for department staff to recognise loans that require immediate attention. GT-105 required automatic data comparison, visual highlighting and a dynamic overdue counter, while keeping the existing data structure and supporting accessibility requirements.

## Alternative Solutions and Critical Evaluation

I initially considered comparing dates directly as strings using the “YYYY-MM-DD” format, which follows the internationally recognised ISO 8601 standard and requires minimal code adjustments. However, I recognised that this approach depends on consistent data formatting, which could reduce flexibility when introducing different data representations in the future (ISO, 2026).

Alternatively, I considered storing an additional overdue status in “localStorage”. However, Redux (2026) recommends calculating values from existing data rather than storing unnecessary information. Consequently, I noticed and confirmed that, in Redux state, this approach could duplicate information and require additional updates to ensure overdue statuses remained accurate over time.

## Decision and Architectural Impact

I decided to use native JavaScript “Date” objects because they provide greater flexibility in data comparison and manipulation. Schultz (2024) explains how “setHours()” supports date comparisons without considering time, allowing me to implement “isOverdue()” by normalising both dates to midnight and preventing the incorrect classification of loans due today.

Furthermore, using a reusable date-comparison function enabled “renderActiveLoans()” to identify overdue loans and calculate summary counters without changing “dataService.js”. This approach supports architectural consistency, reduces code duplication and avoids additional stored properties.

W3C (2023) identifies the importance of communicating information through methods beyond colour alone. Combining dynamically applied CSS classes with descriptive status text addressed this accessibility requirement and helped users identify overdue loans without relying exclusively on colour.

I also used “aria-live=”polite”” for the summary counters, allowing assistive technologies to inform users about content changes while minimising interruption to ongoing user interactions (MDN Web Docs, 2025a).

## Consequences and Trade-offs

Although the chosen approach avoids storing redundant information, overdue statuses are updated only when the loan list is rendered. Okolie (2024) explain that “setInterval()” enables a function to execute repeatedly at specified intervals and consequently provides a solution for automatically updating overdue statuses without requiring user interaction.

# ADR-006 — Live Inventory Search and Debouncing (GT-106)

## Context and Problem Analysis

Category filtering improved GearTrack’s usability. Department staff still need to browse several equipment records to find specific items. To address this limitation, GT-106 introduced the requirement for live searching by equipment name or ID, while preserving category filtering functionality and avoiding unnecessary rendering operations.

## Alternative Solutions and Critical Evaluation

Implementing a search field with a dedicated search button was considered an initial solution, following the W3C (2023a) example. Despite reducing unnecessary filtering operations, this approach would introduce additional user interaction and fail to fully address the live search requirement.

I also considered using the `input` event, which responds to input field changes. However, I recognised that executing filtering and rendering functions after every keystroke could result in unnecessary processing and potentially reduce performance as the inventory expands (MDN Web Docs, 2024).

## Decision and Architectural Impact

I considered a reusable `debounce()` function the most suitable approach for balancing responsiveness and processing efficiency. Gamble (2024) demonstrates how combining `setTimeout()` and `clearTimeout()` delays function execution until users pause typing. Initially, I experimented with a 300-millisecond delay but found the difference difficult to observe. Therefore, I increased the delay to 2,000 milliseconds to make the debouncing behaviour more noticeable and easier to evaluate.

Lemonaki (2022) demonstrates how `toLowerCase()` and `includes()` allow partial matching regardless of letter case. I combined these methods with `trim()` within `renderEquipmentList()`, enabling department staff to search by equipment name or ID while using the existing category filter.

GitLab (2026) explains the importance of empty-state messages when no search results are available. Following this guidance, I implemented an informative message using the secure DOM methods introduced in GT-103. Reusing the existing rendering function also preserved the search criteria after checkout and return operations without modifying `dataService.js`.

## Consequences and Trade-offs

While the 2000-millisecond delay was beneficial for evaluating debouncing during development, waiting two seconds for search results could slow down staff operations. Therefore, reducing the delay to 300 milliseconds in production could improve responsiveness and support a smoother daily workflow.

Although debouncing reduces the frequency of filtering operations, `filter()` still evaluates each array element. While this approach remains suitable for GearTrack’s current inventory size, implementing server-side filtering and database indexing could improve performance and scalability when managing equipment across multiple departments (Gamble, 2024).