**Project:** GearTrack — Department Equipment Loan Manager  
**Module:** Advanced Web Development — Level 6  

## Purpose

This document will record the significant architectural decisions made during the development of GearTrack.

Each ADR will explain the problem, alternative solutions considered, the selected approach, the reasons for the decision, and its positive and negative consequences.

# ADR-001 — Secure DOM Rendering and XSS Mitigation (GT-103)

## Context and Problem Analysis

During my initial review of the project, I identified a potential DOM-based Cross-Site Scripting (XSS) vulnerability in the `renderEquipmentList()` and `renderActiveLoans()` functions. According to Mozilla (2026), using `innerHTML` with untrusted data may allow malicious JavaScript code to run in the browser. Considering that GearTrack stores borrower information in `localStorage`, this presents potential security and privacy risks. Therefore, it is essential to address this vulnerability before developing additional features.

## Alternative Solutions and Critical Evaluation

I initially considered manual HTML escaping, which converts special characters into HTML entities. While this option required minimal code modifications, OWASP (2021a) explains that encoding must suit the context in which the data will appear. Therefore, incorrect implementation of manual escaping could leave the application exposed to security threats.

An alternative approach was to use a sanitisation library, such as DOMPurify, to remove malicious HTML while preserving safe formatting. However, OWASP (2021a) highlights the importance of regularly updating sanitisation libraries. Since GearTrack does not require formatted user-generated content, implementing this solution would introduce unnecessary dependencies and additional maintenance obligations.

## Decision and Architectural Impact

I selected native DOM methods because they offer an appropriate balance between security, simplicity and maintainability. OWASP (2021b) recommends using `textContent` to safely display untrusted information. This approach reduces security risks without introducing additional dependencies.

I refactored both rendering functions using `createElement()`, `textContent` and `append()`, following the guidance provided by MDN Web Docs (2026b) on using `append()` to insert dynamically created elements and plain text into the DOM.

Keeping these modifications within `app.js` preserved the separation between presentation and data persistence without requiring unnecessary architectural changes. This aligns with the separation of concerns principle outlined by Ardalis (2023), supporting maintainability and providing a consistent foundation for subsequent rendering features.

## Consequences and Trade-offs

The selected approach improves security and avoids external dependencies, but it requires more code to create DOM elements than template literals. This trade-off could negatively affect maintainability as the application grows. Implementing a reusable card function could help to overcome this limitation.

However, secure DOM rendering alone cannot provide complete protection. A production environment would require additional measures, including stronger data storage controls and an appropriate Content Security Policy (OWASP, 2025). Therefore, considering GearTrack’s architectural constraints and plain-text requirements, native DOM methods remain a suitable solution without introducing unnecessary complexity.

---

# ADR-002 — Native Dialog and Accessible Form Architecture (GT-101)

## Context and Problem Analysis

The original GearTrack application allowed department staff to check equipment availability but lacked loan-creation functionality. GT-101 therefore required an interactive checkout interface to collect borrower information while minimising disruption to existing dashboard interactions. Fessenden (2017) explains that modal dialogs direct user attention towards specific actions but may interrupt ongoing workflow; consequently, a short modal form was selected as an appropriate solution for GearTrack’s checkout process.

## Alternative Solutions and Critical Evaluation

JavaScript’s `prompt()` method offered the advantage of requiring minimal code. However, MDN Web Docs (2025d) explains that this method retrieves a single text value from users. Collecting borrower details would therefore require multiple consecutive prompts, restricting input validation and interface customisation. Consequently, this approach was unsuitable for this application’s checkout functionality.

In contrast, a custom modal developed using HTML, CSS and JavaScript would offer greater design flexibility. However, W3C (2024) highlights accessibility requirements, including keyboard navigation and focus management. Implementing these behaviours manually would require additional development and maintenance effort.

## Decision and Architectural Impact

I considered the native HTML `dialog` element suitable because `showModal()` provides automatic focus management and prevents background interaction (web.dev, 2023). This supports accessibility while reducing implementation complexity.

I also implemented a single reusable modal that uses `dataset` to store the selected equipment ID, avoiding the need to create separate forms for individual equipment items. I combined native HTML validation with JavaScript checks for borrower details and return dates. MDN Web Docs (2025c) explains that native constraint validation reduces the need for additional JavaScript and improves maintainability.

In addition, I preserved the separation between interface management and data persistence by using asynchronous operations. According to JavaScript.info (2020), `async/await` allows an asynchronous function to pause execution until a Promise settles. This ensures both dashboard sections refresh after successful loan creation through `dataService.saveLoan()` without reloading the page.

## Consequences and Trade-offs

Although native dialogs are easier to implement and maintain, custom dialogs offer greater control over their behaviour and appearance, which was unnecessary for GearTrack’s current requirements.

Despite these benefits, users can bypass client-side validation, and OWASP (2019) recommends implementing server-side validation. Therefore, while the current approach meets GearTrack's requirements, a production environment would need server-side validation to improve security and protect data integrity.

---
# ADR-003 — Status-Based Loan Management and Data Persistence (GT-104)

## Context and Problem Analysis

After completing GT-101, GearTrack allowed staff to create loans but did not support equipment returns. GT-104 therefore required a mechanism to restore equipment availability, update loan statuses and keep both dashboard sections consistent without reloading the webpage. Furthermore, retaining historical loan records was considered important to support future reporting and maintain a complete loan history.

## Alternative Solutions and Critical Evaluation

I initially considered permanently removing completed loan records using JavaScript’s `splice()` method, which allows elements to be removed directly from an existing array. Although this would make active loan management easier, historical loan information would be lost when saving the updated records (JavaScript.info, 2023).

An alternative approach involved maintaining separate collections for active and returned loans. Rascia and Tagliaferri (2017) demonstrate how `push()` and `splice()` add and remove elements from an array. However, transferring loan records between separate collections would require additional persistence operations and increase overall implementation complexity.

## Decision and Architectural Impact

I considered the status-based approach more suitable because it allows loan records to be managed throughout their lifecycle without permanently removing information or introducing additional collections. Consequently, implementing `returnLoan()` within `dataService.js` preserved GearTrack’s existing architectural separation of concerns (Ardalis, 2023).

According to MDN Web Docs (2026a), `find()` returns the first array element matching a specified condition. I selected this method to locate the loan and equipment records, confirm their existence and ensure the loan remained active before updating their status, which helped prevent invalid return operations.

In addition, Sahil (2024) explains that `filter()` creates a new array without modifying the original. Therefore, I used this method within `renderActiveLoans()` to exclude returned loans while retaining historical records. Reusing existing rendering functions also reduces code duplication and maintains architectural consistency.

## Consequences and Trade-offs

While my selected approach preserves loan history, equipment and loan records are saved separately in `localStorage`, which could cause data inconsistencies if either operation fails. According to SQLite.org (2026), database transactions prevent this problem by ensuring related changes succeed or fail together, helping maintain data consistency.

Therefore, implementing database transactions in a production environment would reduce the risk of incomplete updates when processing equipment returns.

---

# ADR-004 — Client-Side Filtering and Search Architecture (GT-102 and GT-106)

## Context and Problem Analysis

Despite the usability improvements introduced through category filters, department staff required a more efficient method of locating specific equipment. Rather than implementing independent filtering and search mechanisms, I considered integrating both features within the existing rendering function to minimise code duplication and redundant processing operations.

## Alternative Solutions and Critical Evaluation

I first considered showing or hiding existing equipment cards based on the selected category, equipment name or ID. Despite reducing DOM recreation, this approach could introduce additional complexity when synchronising card visibility with changes to equipment records (Styles and classes, 2022).

I also considered executing the filtering function after every keystroke using the `input` event, but repeatedly filtering records and recreating equipment cards could cause unnecessary processing as the inventory grows (MDN Web Docs, 2024).

## Decision and Architectural Impact

I selected `filter()` because it creates a new array without modifying the original records and allows both category and search conditions to be managed within `renderEquipmentList()` (JavaScript.info, 2023).

Based on Kantor (2022), I combined `Set`, `map()` and spread syntax to extract unique equipment categories rather than manually defining dropdown options.

For inventory search, Lemonaki (2022) demonstrates how `toLowerCase()` and `includes()` support case-insensitive partial matching. Combining these methods with `trim()` enabled staff to search by equipment name or ID while maintaining the selected category.

Following Gamble (2024), I developed a reusable `debounce()` function combining `setTimeout()` and `clearTimeout()`. Increasing the initial delay from 300 to 2,000 milliseconds during development made the debouncing behaviour easier to observe and evaluate.

## Consequences and Trade-offs

The 2,000-millisecond debounce delay has been implemented for demonstration and testing purposes, which could introduce unnecessary latency in a production environment. Restoring the 300-millisecond delay could improve search responsiveness and support operational efficiency.

Recreating equipment cards requires additional DOM operations, which could reduce performance as the inventory grows (Wagner, Lewis and Polard, 2025). Although this approach works well for GearTrack, larger organisations could benefit from server-side filtering and database indexing.

---

# ADR-005 — Client-Side CSV Export Strategy (GT-108)

## Context and Problem Analysis

Initially, the application displayed active loan records on the dashboard; however, department staff could not download this information for reporting or record-keeping. GT-108 addressed this limitation by implementing a browser-based CSV export functionality without changing existing architecture or introducing external dependencies.

## Alternative Solutions and Critical Evaluation

I initially implemented a Blob-based solution, supported by Chinda (2024), who demonstrates how `URL.createObjectURL()` creates temporary download URLs. Although this solution is suitable for larger files, it requires additional object creation and explicit resource management through `URL.revokeObjectURL()`, which I considered unnecessary for GearTrack’s relatively small dataset.

In contrast, Holt (2019) provides the `unparse()` function to convert JavaScript arrays to CSV and handle special characters. However, using an external library would require additional maintenance and would not meet the requirement of this ticket.

## Decision and Architectural Impact

I chose the dynamic Data URI approach because GearTrack handles a relatively small number of loan records. Nadel (2018) explains how combining `encodeURIComponent()` with an anchor element and its `download` attribute allows files to be downloaded directly within the browser. This process simplified the original Blob implementation without affecting the required functionality of GT-108.

To improve maintainability, I separated the export process into reusable functions for data retrieval, CSV generation and file downloading. Following the CSV formatting guidelines outlined by Shafranovich (2005), I implemented `escapeCsvValue()` to correctly handle commas and quotation marks, preserving the structural integrity of exported records.

I also considered the security risk associated with CSV exports, as spreadsheet applications can interpret certain user inputs as executable formulas. Therefore, I added additional sanitisation during CSV generation to reduce security risks when opening exported records in spreadsheet applications. However, different spreadsheet applications may process these values differently, limiting the effectiveness of this protection (Goosen *et al.*, 2026).

## Consequences and Trade-offs

Overall, the Data URI approach meets GearTrack’s requirements without unnecessarily complicating the implementation. However, MDN Web Docs (2025a) explains that browsers have different Data URI length limits; as the volume of records increases across multiple departments, Blob-based downloads or server-side CSV generation could provide a more scalable solution.

Exporting loan records introduces additional privacy concerns because personal information can be accessed outside the application. ICO (2024) emphasises restricting access to personal data to authorised individuals for legitimate purposes. Implementing role-based access controls and export activity logging could reduce unauthorised downloads and strengthen organisational accountability.

---

# ADR-006 — Automated Testing Strategy: Cypress and Jest

## Context and Problem Analysis

As GearTrack expanded, manual testing could become increasingly time-consuming. Since the application relies on DOM manipulation, user interaction and browser storage, I considered this a good opportunity to test and learn a new automated testing tool to improve reliability and testing efficiency.

## Alternative Solutions and Critical Evaluation

Manual testing is still considered a good method for learning and testing applications without additional configuration. However, repeatedly performing the same tests increases testing time and the risk of human error.

Initially, I explored Jest to evaluate individual JavaScript functions; however, integrating it with GearTrack’s existing JavaScript structure required additional configuration with Babel and jsdom, further slowing my testing process (Jest, 2024).

## Decision and Architectural Impact

I chose Cypress because its end-to-end testing approach allowed me to simulate user interactions with the application in the browser (Cypress.io, 2024). Consequently, I could test category filtering, equipment checkout, returns and other features without making unnecessary architectural changes.

To maintain data isolation between development and testing environments, I utilised the browser's origin-based storage mechanism, which includes the port number (MDN Web Docs, 2025b). Configuring Cypress to access port `5501` while retaining port `5500` for development provided data isolation without requiring changes to the application's storage mechanism.

Following Cypress.io (2026) guidance on test isolation, I used `beforeEach()` and `onBeforeLoad()` to reset equipment and loan records before each test. This ensured that every test started with the same data and could run independently.

## Consequences and Trade-offs

I considered Cypress a very useful tool for verifying application behaviour. However, relying heavily on browser-based testing could increase execution time and maintenance requirements. Vocke (2018) recommends using multiple testing levels rather than relying entirely on end-to-end testing.

For larger production systems, combining Jest, Cypress and manual testing could strengthen regression testing, improve test coverage and enhance application reliability.

---

# Reference List

- Ardalis (2023) *Architectural principles - .NET*, *Microsoft.com*. Available at: https://learn.microsoft.com/en-gb/dotnet/architecture/modern-web-apps-azure/architectural-principles (Accessed: December 15, 2026).

- Chinda, G. (2024) *Programmatically downloading files in the browser - LogRocket blog*, *LogRocket Blog*. Available at: https://blog.logrocket.com/programmatically-downloading-files-browser/ (Accessed: December 15, 2026).

- Cypress.io (2024) *End-to-end testing: Your first test with cypress | cypress documentation*, *Cypress.io*. Available at: https://docs.cypress.io/app/end-to-end-testing/writing-your-first-end-to-end-test (Accessed: December 16, 2026).

- Cypress.io (2026) *Test isolation in cypress | cypress documentation*, *Cypress Documentation*. Available at: https://docs.cypress.io/app/core-concepts/test-isolation (Accessed: December 16, 2026).

- Fessenden, T. (2017) *Modal & nonmodal dialogs: When (& when not) to use them*, *Nielsen Norman Group*. Available at: https://www.nngroup.com/articles/modal-nonmodal-dialog/ (Accessed: December 14, 2026).

- Gamble, J. (2024) *Debouncing in your framework*, *Telerik Blogs*. Progress Telerik. Available at: https://www.telerik.com/blogs/debouncing-your-framework (Accessed: December 15, 2026).

- Goosen, T., Albinowax, kingthorin and Srivastav, P. (2026) *CSV injection*, *The OWASP Foundation*. Available at: https://community.owasp.org/attacks/CSV_Injection (Accessed: December 15, 2026).

- Holt, M. (2019) *Documentation - papa parse*, *www.papaparse.com*. Available at: https://www.papaparse.com/docs (Accessed: December 15, 2026).

- ICO (2024) *Security outcomes*, *Ico.org.uk*. ICO. Available at: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/security/a-guide-to-data-security/security-outcomes (Accessed: December 15, 2026).

- JavaScript.info (2020) *Async/await*, *Javascript.info*. Available at: https://javascript.info/async-await (Accessed: December 14, 2026).

- JavaScript.info (2023) *Array methods*, *Javascript.info*. Available at: https://javascript.info/array-methods (Accessed: December 15, 2026).

- Jest (2024) *Getting started · jest*, *jestjs.io*. Available at: https://jestjs.io/docs/getting-started (Accessed: December 16, 2026).

- Kantor, I. (2022) *Map and Set*, *iliakan*. Available at: https://javascript.info/map-set (Accessed: December 14, 2026).

- Lemonaki, D. (2022) *How to check if a string contains a substring in JavaScript*, *freeCodeCamp.org*. Available at: https://www.freecodecamp.org/news/how-to-check-if-a-string-contains-a-substring-javascript/ (Accessed: December 15, 2026).

- MDN Web Docs (2024) *Element: Input event - web APIs | MDN*, *MDN Web Docs*. Available at: https://developer.mozilla.org/en-US/docs/Web/API/Element/input_event (Accessed: December 15, 2026).

- MDN Web Docs (2025a) *Data: URLs - URIs | MDN*, *Mozilla.org*. Available at: https://developer.mozilla.org/en-US/docs/Web/URI/Reference/Schemes/data (Accessed: December 15, 2026).

- MDN Web Docs (2025b) *Same-origin policy - security | MDN*, *Mozilla.org*. Available at: https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Same-origin_policy (Accessed: December 16, 2026).

- MDN Web Docs (2025c) *Using HTML form validation and the constraint validation API - HTML | MDN*, *Mozilla.org*. Available at: https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Constraint_validation (Accessed: December 14, 2026).

- MDN Web Docs (2025d) *Window.prompt() - web apis | MDN*, *developer.mozilla.org*. Available at: https://developer.mozilla.org/en-US/docs/Web/API/Window/prompt (Accessed: December 16, 2026).

- MDN Web Docs (2026a) *Array.Prototype.Find() - JavaScript | MDN*, *developer.mozilla.org*. Available at: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/find (Accessed: December 15, 2026).

- MDN Web Docs (2026b) *Element: Append() method - web apis | MDN*, *developer.mozilla.org*. Available at: https://developer.mozilla.org/en-US/docs/Web/API/Element/append (Accessed: December 16, 2026).

- Mozilla (2026) *ELEMENT.innerHTML - web APIs | MDN*, *developer.mozilla.org*. Available at: https://developer.mozilla.org/en-US/docs/Web/API/Element/innerHTML (Accessed: December 14, 2026).

- Nadel, B. (2018) *Exploring plain-text data URIs and the anchor download attribute in JavaScript*, *BenNadel*. Available at: https://www.bennadel.com/blog/3456-exploring-plain-text-data-uris-and-the-anchor-download-attribute-in-javascript.htm (Accessed: December 15, 2026).

- OWASP (2019) *Input validation OWASP cheat sheet series*, *Owasp.org*. Owasp. Available at: https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html (Accessed: December 14, 2026).

- OWASP (2021a) *Cross site scripting prevention - OWASP cheat sheet series*, *OWASP.org*. OWASP. Available at: https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html (Accessed: December 14, 2026).

- OWASP (2021b) *DOM based XSS prevention · OWASP cheat sheet series*, *cheatsheetseries.owasp.org*. Available at: https://cheatsheetseries.owasp.org/cheatsheets/DOM_based_XSS_Prevention_Cheat_Sheet.html (Accessed: December 14, 2026).

- OWASP (2025) *Content security policy · OWASP cheat sheet series*, *cheatsheetseries.owasp.org*. Available at: https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html (Accessed: December 14, 2026).

- Rascia, T. and Tagliaferri, L. (2017) *How to use array methods in JavaScript: Mutator methods*, *Digitalocean.com*. DigitalOcean. Available at: https://www.digitalocean.com/community/tutorials/how-to-use-array-methods-in-javascript-mutator-methods (Accessed: December 15, 2026).

- Sahil (2024) *How the JavaScript filter method works – explained with code examples*, *freeCodeCamp.org*. Available at: https://www.freecodecamp.org/news/javascript-filter-method/ (Accessed: December 15, 2026).

- Shafranovich, Y. (2005) *Common format and MIME type for comma-separated values (CSV) files*. Available at: https://www.ietf.org/ietf-ftp/rfc/rfc4180.txt.pdf (Accessed: December 15, 2026).

- SQLite.org (2026) *Atomic commit in SQLite*, *www.sqlite.org*. Available at: https://www.sqlite.org/atomiccommit.html (Accessed: December 15, 2026).

- Styles and classes (2022) *Styles and classes*, *Javascript.info*. Available at: https://javascript.info/styles-and-classes (Accessed: December 14, 2026).

- Vocke, H. (2018) *The practical test pyramid*, *martinfowler.com*. Available at: https://martinfowler.com/articles/practical-test-pyramid.html (Accessed: December 16, 2026).

- W3C (2024) *Dialog (modal) pattern*, *Web Accessibility Initiative (WAI)*. Available at: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/ (Accessed: December 14, 2026).

- Wagner, J., Lewis, P. and Polard, B. (2025) *Avoid large, complex layouts and layout thrashing | articles*, *web.dev*. Available at: https://web.dev/articles/avoid-large-complex-layouts-and-layout-thrashing (Accessed: December 14, 2026).

- web.dev (2023) *Dialog | web.dev*, *web.dev*. Available at: https://web.dev/learn/html/dialog (Accessed: December 14, 2026).

