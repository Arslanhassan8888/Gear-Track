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