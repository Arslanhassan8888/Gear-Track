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