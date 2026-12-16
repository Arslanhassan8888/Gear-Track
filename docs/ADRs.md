**Project:** GearTrack — Department Equipment Loan Manager  
**Module:** Advanced Web Development — Level 6  

## Purpose

This document will record the significant architectural decisions made during the development of GearTrack.

Each ADR will explain the problem, alternative solutions considered, the selected approach, the reasons for the decision, and its positive and negative consequences.

# ADR-001 — Secure DOM Rendering and XSS Mitigation (GT-103)

## Context and Problem Analysis

At the first review of the project and ticket number three of GearTrack's existing code, I identified a potential DOM-based Cross-Site Scripting(XSS) vulnerability in the `renderEquipmentList()` and `renderActiveLoans()` functions. According to Mozilla (2026), using `innerHTML` with untrusted data may allow malicious JavaScript code to run in the browser. Considering that GearTrack stores borrower information in `localStorage`, this presents potential security and privacy risks. Therefore, it is essential to address this vulnerability before developing additional features.

## Alternative Solutions and Critical Evaluation

I initially considered manual HTML escaping, which converts special characters into HTML entities. While this option required minimal code modifications, OWASP (2021b) explains that encoding must suit the context in which the data will appear. Therefore, incorrect implementation of manual escaping could leave the application exposed to security threats.

An alternative approach was to use a sanitisation library, such as DOMPurify, to remove malicious HTML while preserving safe formatting. However, OWASP (2021b) highlights the importance of regularly updating sanitisation libraries. Since GearTrack does not require formatted user-generated content, implementing this solution would introduce unnecessary dependencies and additional maintenance obligations.

The third approach involved using native DOM methods such as `createElement()`, `textContent` and `append()`. Compared with previous alternatives, this method prevents untrusted text from being processed as HTML and directly addresses the identified XSS vulnerability (OWASP, 2021a).

## Decision and Architectural Impact

I selected native DOM methods because they offer an appropriate balance between security, simplicity and maintainability. OWASP (2021a) recommends using `textContent` to insert untrusted information into DOM elements. Additionally, MDN Web Docs (2024) explain how `append` can be used to insert dynamically created elements alongside plain text content.

I refactored both rendering functions without changing the existing CSS class or data retrieval mechanisms. By restricting modifications to `app.js`, I maintained the separation of concerns and adhered to the architectural requirements specified in the README. Therefore, future features could use the same secure rendering approach without changing the data service.

## Consequences and Trade-offs

The selected approach improves security and avoids external dependencies, but it requires more code to create DOM elements than template literals. This trade-off could negatively affect maintainability as the application grows. Implementing a reusable card function could help to overcome this limitation.

Despite improving application security, secure DOM rendering alone cannot provide complete protection. A production environment would require additional measures, including stronger data storage controls and an appropriate Content Security Policy (OWASP, 2025). However, considering GearTrack’s architectural constraints and plain-text requirements, native DOM methods remain a suitable solution without introducing unnecessary complexity.

# ADR-002 — Dynamic Equipment Category Filtering (GT-102)

## Context and Problem Analysis

During my review of GearTrack, I identified that displaying all equipment records without category filtering reduces usability as the inventory size increases. To address this limitation, GT-102 required dynamically generated category options and immediate filtering without reloading the webpage, while preserving the existing data service and secure rendering architecture.

## Alternative Solutions and Critical Evaluation

The first approach involved dynamically controlling the visibility of existing equipment cards based on the category selection. Although this avoids recreating DOM elements, synchronising visibility with changes to equipment records could introduce additional complexity and reduce overall maintainability of the implementation (Styles and classes, 2022).

As an alternative, using JavaScript’s `filter()` method would generate a new array containing records that satisfy a specified condition (JavaScript.info, 2023). This approach allows the existing rendering function to process matching equipment records while maintaining the integrity of the original data array.

## Decision and Architectural Impact

I decided to implement array filtering because it maintains separation between equipment record selection and presentation logic. Instead of controlling individual card visibility, this approach allows GeatTrack to reuse its existing rendering logic, reducing additional DOM management requirements.

Hardcoding categories was considered unsuitable because new inventory categories would require manual code modifications. Kantor (2022b) explains that a `Set` stores unique values, and combining it with `map()` and spread syntax enables the generation of categories directly from the equipment record, thereby preventing duplication and reducing ongoing maintenance requirements.

I separated `initialiseCategoryFilter()` from `renderEquipmentList()` to improve modularity, clarify responsibilities, and prevent duplicate dropdown options. Kantor (2022a) describes the `change` event as a mechanism for handling dropdown selections. Consequently, the equipment list supports dynamic updates in response to user interaction without requiring a webpage reload.

This implementation preserved the existing responsibility of `dataService .js` while reusing the secure DOM rendering introduced in GT-103, ensuring architectural consistency and facilitating the subsequent integration of category filtering with inventory search in GT-106.

## Consequences and Trade-offs

The selected approach enhances maintainability and extensibility but introduces additional rendering operations when recreating equipment cards. Wagner, Lewis and Polard (2025) explain how DOM size and Layout complexity affect interaction performance. However, considering this project uses a relatively small inventory, I considered this trade-off reasonable.

Another limitation is that category generation occurs only during application initialisation. Therefore, future real-time inventory changes would require the dropdown to be updated automatically to ensure it remains consistent with stored data.

# ADR-003 — Checkout Form Modal (GT-101)

## Context and Problem Analysis

The original GearTrack allowed department staff to check equipment availability but lacked loan-creation functionality. GT-101 therefore required an interactive checkout interface to collect borrower information while minimising disruption to existing dashboard interactions. Fessenden (2017) explains that “modal dialogs” direct user attention towards specific actions but may interrupt ongoing workflow; consequently, a short modal form was selected as an appropriate solution for GearTracks’ checkout process

## Alternative Solutions and Critical Evaluation

JavaScript’s `prompt()` methods offered the advantage of requiring minimal code. However, MDN Web Docs (2026b) explain that this method retrieves a single text value from users. Collecting borrower details would therefore require multiple consecutive prompts, restricting input validation and interface customisation. Consequently, this approach was unsuitable for this application’s checkout functionality.

In contrast, a custom modal developed using HTML, CSS and JavaScript would offer greater design and flexibility. However, W3C (2024) highlights accessibility requirements, including keyboard navigation and focus management. Implementing these behaviours manually would require additional development and maintenance effort.

## Decision and Architectural Impact

I considered the native HTML `dialog` element suitable because `showModal()` provides automatic focus management and prevents background interaction (web.dev, 2023). This supports accessibility while reducing implementation complexity.

I also implemented a single reusable modal that uses `dataset` to store the selected equipment ID. I combined native HTML validation with JavaScript checks for borrower details and return dates. MDN Web Docs (2025c) explain that native constraint validation reduces additional JavaScript requirements and improves maintainability

In addition, I preserved the separation between interface management and data persistence by using asynchronous operations. According to JavaScript.info (2020), `async/await` allows an asynchronous function to pause execution until a Promise settles. This ensures both dashboard sections refresh after successful loan creation through `dataService. saveLoan()` without reloading the page.

## Consequences and Trade-offs

Despite these benefits, users can bypass client-side validation, and OWASP (2019) recommends implementing server-side validation. Therefore, although the current approach meets GearTrack's requirements, a production environment would need server-side validation to improve security and protect data integrity.

# ADR-004 — Return Equipment Flow (GT-104)

## Context and Problem Analysis

After completing GT-101, GearTrack allowed staff to create loans but did not support equipment returns. GT-104 therefore required a mechanism to restore equipment availability, update loan statuses and keep both dashboard sections consistent without reloading the webpage. Furthermore, retaining historical loan records was considered important to support future reporting and maintain a complete loan history.

## Alternative Solutions and Critical Evaluation

I initially considered permanently removing completed loan records using JavaScript’s `splice()` method, which allows elements to be removed directly from an existing array. Although this would make active loan management easier, historical loan information would be lost when saving the updated records (JavaScript.info, 2023).

An alternative approach involved maintaining separate collections for active and returned loans. Rascia and Tagliaferri (2017) demonstrate how `push()` and `splice()` add and remove elements from an array. However, transferring loan records between separate collections would require additional persistence operations and increase overall implementation complexity.

## Decision and Architectural Impact

I considered the status-based approach more suitable because it preserves loan history without introducing additional collections and allows us to keep the business logic separate from interface responsibilities. Consequently, implementing `returnLoan()` within `dataService.js` preserved GearTrack’s existing architectural separation of concerns (Ardalis, 2023).

According to MDN Web Docs (2026a), `find()` returns the first array element matching a specified condition. I selected this method to locate the loan and equipment records, confirm their existence, and ensure the loan remained active before updating their status, which helped prevent invalid return operations.

In addition, Sahil (2024) explains that `filter()` creates a new array without modifying the original. Therefore, I used this method within `renderActiveLoans()` to hide returned loans while retaining historical records. Reusing existing rendering functions also reduces code duplication and maintains architectural consistency.

## Consequences and Trade-offs

While my selected approach preserves loan history, equipment and loan records are saved separately in `localStorage`, which could cause data inconsistencies if either operation fails. According to SQLite.org (2026), database transactions prevent this problem by ensuring related changes succeed or fail together, helping maintain data consistency.

Therefore, implementing transactional database operations in a production environment would help maintain consistency between equipment and loan records.

# ADR-003 — Checkout Form Modal (GT-101)

## Context and Problem Analysis

The original GearTrack allowed department staff to check equipment availability but lacked loan-creation functionality. GT-101 therefore required an interactive checkout interface to collect borrower information while minimising disruption to existing dashboard interactions. Fessenden (2017) explains that “modal dialogs” direct user attention towards specific actions but may interrupt ongoing workflow; consequently, a short modal form was selected as an appropriate solution for GearTracks’ checkout process

## Alternative Solutions and Critical Evaluation

JavaScript’s `prompt()` methods offered the advantage of requiring minimal code. However, MDN Web Docs (2026b) explain that this method retrieves a single text value from users. Collecting borrower details would therefore require multiple consecutive prompts, restricting input validation and interface customisation. Consequently, this approach was unsuitable for this application’s checkout functionality.

In contrast, a custom modal developed using HTML, CSS and JavaScript would offer greater design and flexibility. However, W3C (2024) highlights accessibility requirements, including keyboard navigation and focus management. Implementing these behaviours manually would require additional development and maintenance effort.

## Decision and Architectural Impact

I considered the native HTML `dialog` element suitable because `showModal()` provides automatic focus management and prevents background interaction (web.dev, 2023). This supports accessibility while reducing implementation complexity.

I also implemented a single reusable modal that uses `dataset` to store the selected equipment ID. I combined native HTML validation with JavaScript checks for borrower details and return dates. MDN Web Docs (2025c) explain that native constraint validation reduces additional JavaScript requirements and improves maintainability

In addition, I preserved the separation between interface management and data persistence by using asynchronous operations. According to JavaScript.info (2020), `async/await` allows an asynchronous function to pause execution until a Promise settles. This ensures both dashboard sections refresh after successful loan creation through `dataService. saveLoan()` without reloading the page.

## Consequences and Trade-offs

Despite these benefits, users can bypass client-side validation, and OWASP (2019) recommends implementing server-side validation. Therefore, although the current approach meets GearTrack's requirements, a production environment would need server-side validation to improve security and protect data integrity.

# ADR-006 — Live Inventory Search and Debouncing (GT-106)

## Context and Problem Analysis

Category filtering improved GearTrack’s usability, but department staff still need to browse several equipment records to find specific items. To address this limitation, GT-106 introduced the requirement for live searching by equipment name or ID, while preserving category filtering functionality and avoiding unnecessary rendering operations.

## Alternative Solutions and Critical Evaluation

Implementing a search field with a dedicated search button was considered an initial solution, following the W3C (2023a) example. Despite reducing unnecessary filtering operations, this approach would introduce additional user interaction and fail to fully address the live search requirement.

I also considered using the `input` event, which responds to input field changes. However, I recognised that executing filtering and rendering functions after every keystroke could result in unnecessary processing and potentially reduce performance as the inventory expands (MDN Web Docs, 2024).

## Decision and Architectural Impact

I considered a reusable `debounce()` function the most suitable approach for balancing responsiveness and processing efficiency. Gamble (2024) demonstrates how combining `setTimeout()` and `clearTimeout()` delays function execution until users pause typing. Initially, I experimented with a 300-millisecond delay but found the difference difficult to observe. Therefore, I increased the delay to 2,000 milliseconds to make the debouncing behaviour more noticeable and easier to evaluate.

Lemonaki (2022) demonstrates how `toLowerCase()` and `includes()` allow partial matching regardless of letter case. I combined these methods with `trim()` within `renderEquipmentList()`, enabling department staff to search by equipment name or ID while using the existing category filter.

GitLab (2026) explains the importance of empty-state messages when no search results are available. Following this guidance, I implemented an informative message using the secure DOM methods introduced in GT-103. Reusing the existing rendering function also preserved the search criteria after checkout and return operations without modifying `dataService.js`.

## Consequences and Trade-offs

While the 2,000-millisecond delay was beneficial for evaluating debouncing during development, waiting two seconds for search results could slow down staff operations. Therefore, reducing the delay to 300 milliseconds in production could improve responsiveness and support a smoother daily workflow.

Although debouncing reduces the frequency of filtering operations, `filter()` still evaluates each array element. While this approach remains suitable for GearTrack’s current inventory size, implementing server-side filtering and database indexing could improve performance and scalability when managing equipment across multiple departments (Sahil, 2024).

# ADR-007 — Export Active Loans to CSV (GT-108)

## Context and Problem Analysis

Currently, the application displays active loan records on the dashboard; however, department staff cannot download this information for reporting or record-keeping. GT-108 can address this limitation by implementing a browser-based CSV export functionality without changing existing architecture or introducing external dependencies.

## Alternative Solutions and Critical Evaluation

I initially implemented a Blob-based solution, supported by Chinda (2024), who demonstrates how `URL.createObjectURL()` creates temporary download URLs. This solution appeared more suitable for large files because it requires additional object creation and explicit resource management through `URL.revokeObjectURL()`.

In contrast, Holt (2019) provides the `unparse()` function to convert JavaScript arrays to CSV and handle special characters. However, using an external library would require additional maintenance and would not meet the requirement of this ticket.

## Decision and Architectural Impact

I chose the dynamic Data URI approach because GearTrack handles a relatively small number of loan records. Nadel (2018) explains how combining `encodeURIComponent()` with an anchor element and its `download` attribute allows files to be downloaded directly within the browser. This process simplified the original Blob implementation without affecting the required functionality of GT-108.

To improve maintainability, I separated the export process into reusable functions for data retrieval, CSV generation and file downloading. Following the CSV formatting guidelines outlined by Shafranovich (2005), I implemented `escapeCsvValue()` to correctly handle commas and quotation marks, preserving the structural integrity of exported records.

I also considered the security risk associated with CSV exports, as spreadsheet applications can interpret certain user inputs as executable formulas. Therefore, I added additional sanitisation during CSV generation to reduce security risks when opening exported records in spreadsheet applications. However, different spreadsheet applications may process these values differently, limiting the effectiveness of this protection (Goosen *et al.*, 2026).

## Consequences and Trade-offs

Overall, the Data URI approach meets GearTrack’s requirements without unnecessarily complicating the implementation. However, MDN Web Docs (2025a) explain that browsers have different Data URI length limits; as the volume of the record increases across multiple departments, the first alternative, Blob-based download or server-side CSV generation, could provide a more scalable solution.

Exporting loan records introduces additional privacy concerns because personal information can be accessed outside the application. ICO (2024) emphasises restricting access to personal data to authorised individuals for legitimate purposes. Implementing role-based access controls and export activity logging could reduce unauthorised downloads and strengthen organisational accountability

# Reference List

- Ardalis (2023) *Architectural principles - .NET*, Microsoft.com. Available at: https://learn.microsoft.com/en-gb/dotnet/architecture/modern-web-apps-azure/architectural-principles (Accessed: December 15, 2026).

- MDN Web Docs (2025a) *Aria-live - aria | MDN*, MDN Web Docs. Available at: https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-live (Accessed: December 15, 2026).

- JavaScript.info (2023) *Array methods*, Javascript.info. Available at: https://javascript.info/array-methods (Accessed: December 15, 2026).

- javascript.info (2023) *Array methods*, Javascript.info. Available at: https://javascript.info/array-methods (Accessed: December 14, 2026).

- MDN Web Docs (2026a) *Array.Prototype.Find() - JavaScript | MDN*, developer.mozilla.org. Available at: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/find (Accessed: December 15, 2026).

- JavaScript.info (2020) *Async/await*, Javascript.info. Available at: https://javascript.info/async-await (Accessed: December 14, 2026).

- SQLite.org (2026) *Atomic commit in SQLite*, www.sqlite.org. Available at: https://www.sqlite.org/atomiccommit.html (Accessed: December 15, 2026).

- Wagner, J., Lewis, P. and Polard, B. (2025) *Avoid large, complex layouts and layout thrashing | articles*, web.dev. Available at: https://web.dev/articles/avoid-large-complex-layouts-and-layout-thrashing (Accessed: December 14, 2026).

- W3C (2023a) *Buttons - W3C design system*, W3.org. Available at: https://design-system.w3.org/styles/buttons.html (Accessed: December 15, 2026).

- Shafranovich, Y. and RFC Editor (2005) *Common format and MIME type for comma-separated values (CSV) files*. Available at: https://www.ietf.org/ietf-ftp/rfc/rfc4180.txt.pdf (Accessed: December 15, 2026).

- Schultz, C. (2024) *Comparing two dates in JavaScript: A guide*, InfluxData. Available at: https://www.influxdata.com/blog/javascript-date-comparison-guide-influxdb/ (Accessed: December 15, 2026).

- OWASP (2025) *Content security policy · OWASP cheat sheet series*, cheatsheetseries.owasp.org. Available at: https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html (Accessed: December 14, 2026).

- OWASP (2021a) *Cross site scripting prevention - OWASP cheat sheet series*, OWASP.org. OWASP. Available at: https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html (Accessed: December 14, 2026).

- Goosen, T., Albinowax, kingthorin and Srivastav, P. (2026) *CSV injection*, The OWASP Foundation. Available at: https://community.owasp.org/attacks/CSV_Injection (Accessed: December 15, 2026).

- MDN Web Docs (2025b) *Data: URLs - URIs | MDN*, Mozilla.org. Available at: https://developer.mozilla.org/en-US/docs/Web/URI/Reference/Schemes/data (Accessed: December 15, 2026).

- Gamble, J. (2024) *Debouncing in your framework*, Telerik Blogs. Progress Telerik. Available at: https://www.telerik.com/blogs/debouncing-your-framework (Accessed: December 15, 2026).

- Redux (2026) *Deriving data with selectors | redux*, Js.org. Available at: https://redux.js.org/usage/deriving-data-selectors (Accessed: December 15, 2026).

- W3C (2024) *Dialog (modal) pattern*, Web Accessibility Initiative (WAI). Available at: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/ (Accessed: December 14, 2026).

- web.dev (2023) *Dialog | web.dev*, web.dev. Available at: https://web.dev/learn/html/dialog (Accessed: December 14, 2026).

- Holt, M. (2019) *Documentation - papa parse*, www.papaparse.com. Available at: https://www.papaparse.com/docs (Accessed: December 15, 2026).

- OWASP (2021b) *DOM based XSS prevention · OWASP cheat sheet series*, cheatsheetseries.owasp.org. Available at: https://cheatsheetseries.owasp.org/cheatsheets/DOM_based_XSS_Prevention_Cheat_Sheet.html (Accessed: December 14, 2026).

- MDN Web Docs (2024) *Element: Input event - web APIs | MDN*, MDN Web Docs. Available at: https://developer.mozilla.org/en-US/docs/Web/API/Element/input_event (Accessed: December 15, 2026).

- Mozilla (2026) *ELEMENT.innerHTML - web APIs | MDN*, developer.mozilla.org. Available at: https://developer.mozilla.org/en-US/docs/Web/API/Element/innerHTML (Accessed: December 14, 2026).

- GitLab (2026) *Empty states*, Pajamas Design System. Available at: https://design.gitlab.com/patterns/empty-states (Accessed: December 15, 2026).

- Kantor, I. (2022a) *Events: Change, input, cut, copy, paste*, iliakan. Available at: https://javascript.info/events-change-input (Accessed: December 14, 2026).

- Nadel, B. (2018) *Exploring plain-text data URIs and the anchor download attribute in JavaScript*, BenNadel. Available at: https://www.bennadel.com/blog/3456-exploring-plain-text-data-uris-and-the-anchor-download-attribute-in-javascript.htm (Accessed: December 15, 2026).

- Sahil (2024) *How the JavaScript filter method works – explained with code examples*, freeCodeCamp.org. Available at: https://www.freecodecamp.org/news/javascript-filter-method/ (Accessed: December 15, 2026).

- Lemonaki, D. (2022) *How to check if a string contains a substring in JavaScript*, freeCodeCamp.org. Available at: https://www.freecodecamp.org/news/how-to-check-if-a-string-contains-a-substring-javascript/ (Accessed: December 15, 2026).

- Rascia, T. and Tagliaferri, L. (2017) *How to use array methods in JavaScript: Mutator methods*, Digitalocean.com. DigitalOcean. Available at: https://www.digitalocean.com/community/tutorials/how-to-use-array-methods-in-javascript-mutator-methods (Accessed: December 15, 2026).

- Okolie, F. (2024) *How to use callbacks and higher order functions in JavaScript*, freeCodeCamp.org. Available at: https://www.freecodecamp.org/news/callbacks-higher-order-functions-in-javascript/ (Accessed: December 15, 2026).

- OWASP (2019) *Input validation OWASP cheat sheet series*, Owasp.org. Owasp. Available at: https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html (Accessed: December 14, 2026).

- ISO (2026) *ISO - ISO 8601 — Date and time format*, ISO. Available at: https://www.iso.org/iso-8601-date-and-time-format.html (Accessed: December 15, 2026).

- Kantor, I. (2022b) *Map and Set*, iliakan. Available at: https://javascript.info/map-set (Accessed: December 14, 2026).

- Fessenden, T. (2017) *Modal & nonmodal dialogs: When (& when not) to use them*, Nielsen Norman Group. Available at: https://www.nngroup.com/articles/modal-nonmodal-dialog/ (Accessed: December 14, 2026).

- Chinda, G. (2024) *Programmatically downloading files in the browser - LogRocket blog*, LogRocket Blog. Available at: https://blog.logrocket.com/programmatically-downloading-files-browser/ (Accessed: December 15, 2026).

- ICO (2024) *Security outcomes*, Ico.org.uk. ICO. Available at: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/security/a-guide-to-data-security/security-outcomes (Accessed: December 15, 2026).

- Styles and classes (2022) *Styles and classes*, Javascript.info. Available at: https://javascript.info/styles-and-classes (Accessed: December 14, 2026).

- MDN Web Docs (2026b) *Timers, microtask queuing, user prompts, printing*, MDN Web Docs. Available at: https://html.spec.whatwg.org/dev/timers-and-user-prompts.html (Accessed: December 14, 2026).

- W3C (2023b) *Understanding success criterion 1.4.1: Use of color | wai | W3C*, W3.org. Available at: https://www.w3.org/WAI/WCAG22/Understanding/use-of-color (Accessed: December 15, 2026).

- MDN Web Docs (2025c) *Using HTML form validation and the constraint validation API - HTML | MDN*, Mozilla.org. Available at: https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Constraint_validation (Accessed: December 14, 2026).