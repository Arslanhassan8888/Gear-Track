# GearTrack — Accessibility and Standards Testing Evidence

**Testing date:** 10 December 2026

## 1. W3C HTML Validation

**Objective:** Verify that the HTML source complies with HTML standards.

**Tool:** [W3C Nu HTML Checker](https://validator.w3.org/nu/)

**Method:** Direct input validation of index.html.

![HTML validation results](Evidence%20Picture/Accessibility-01-html-validation.png)

**Figure 1 — W3C HTML validation results.**

**Actual result:** Zero errors and zero warnings.

**Result:** Passed.

## 2. W3C CSS Validation

### 2.1 Main Stylesheet Validation

**Objective:** Verify that `main.css` complies with CSS standards.

**Testing tool:** W3C CSS Validation Service.

![Main CSS validation](Evidence%20Picture/Accessibility-02-main-css-validation.png)

**Actual result:** The stylesheet successfully passed CSS validation with zero errors.

**Result:** Passed

### 2.2 Component Stylesheet Validation

**Objective:** Verify that `components.css` complies with CSS standards.

**Testing tool:** W3C CSS Validation Service.

![Component CSS validation](Evidence%20Picture/Accessibility-03-components-css-validation.png)

**Actual result:** The stylesheet successfully passed CSS validation with zero errors.

**Result:** Passed

## 3. Lighthouse Accessibility and Performance Testing

**Objective:** Evaluate the application's accessibility,
performance and adherence to web development best practices.

**Testing tool:** Google Chrome Lighthouse.

![Lighthouse results](Evidence%20Picture/Accessibility-04-lighthouse-results.png)

**Actual results:**

| Category | Score |
| --- | --- |
| Performance | 95/100 |
| Accessibility | 100/100 |
| Best Practices | 96/100 |
| SEO | 90/100 |

**Evaluation:** The application achieved a maximum
accessibility score in the automated audit, alongside
strong performance and best practice scores.

**Result:** Passed

## 4. Manual Keyboard Accessibility Testing

### 4.1 Keyboard Navigation and Visible Focus

**Objective:** Verify that interactive elements can be accessed
using the keyboard and provide a visible focus indicator.

![Keyboard navigation](Evidence%20Picture/Accessibility-05-keyboard-navigation.png)

**Actual result:** A clear blue focus outline was displayed
around the category dropdown during keyboard navigation.

**Result:** Passed

## 5. Automated Accessibility Testing – axe DevTools

**Objective:** Evaluate the application against WCAG 2.1 AA
accessibility rules.

**Testing tool:** axe DevTools (axe-core 4.13.0).

![axe accessibility results](Evidence%20Picture/Accessibility-06-axe-results.png)

**Actual result:** The automated accessibility scan detected
zero critical, serious, moderate or minor issues.

**Result:** Passed

## 6. Automated Accessibility Testing – WAVE

**Objective:** Evaluate the application's accessibility, colour contrast,
semantic structure and use of ARIA attributes.

**Testing tool:** WAVE Web Accessibility Evaluation Tool (WebAIM).

![WAVE accessibility results](Evidence%20Picture/Accessibility-07-wave-results.png)

**Actual result:** WAVE detected zero accessibility errors,
zero contrast errors and zero alerts. The application
achieved an AIM score of 10/10.

**Result:** Passed