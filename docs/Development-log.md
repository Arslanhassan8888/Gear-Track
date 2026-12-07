# GearTrack — Development Log

**Project:** GearTrack — Department Equipment Loan Manager  
**Module:** Advanced Web Development — Level 6  

## 1. Project Overview

GearTrack is a client-side web application designed to help college department staff manage equipment loans to students and faculty.

The application uses HTML5, CSS3 and JavaScript ES6+, with browser localStorage for data persistence.

The application follows a modular structure with two main JavaScript files. app.js is responsible for displaying equipment and loans in the user interface, while dataService.js manages data retrieval and storage. This follows the principle of Separation of Concerns, where different parts of the application have specific responsibilities.
I also understood that the application uses JSON to convert JavaScript objects and arrays into strings for localStorage and then convert them back when retrieving data. The data service methods use async, returning Promises, while app.js uses await to obtain their results. Although localStorage operations are synchronous, this structure simulates an asynchronous backend and provides flexibility for future changes.

The README establishes professional coding conventions, including ES Modules, const and let, consistent naming conventions and JSDoc documentation. It also requires all data access to go through dataService.js rather than accessing localStorage directly from the interface.


During the initial analysis, I identified some limitations that require further investigation:

**Security**: The application uses innerHTML with dynamic data, potentially exposing it to DOM-based XSS vulnerabilities.

**Loan management**: The existing data service can create loans but does not yet provide a function to return equipment.

**Active loans**: The rendering function does not currently filter records by their active status.

**Data validation**: The application does not fully handle invalid or corrupted data stored in localStorage.

**Data storage**: localStorage is limited to the browser and does not provide shared access between multiple staff devices.


## 2. Core Ticket Analysis and Development Planning

Before implementing any changes, I reviewed the four mandatory Core tickets (GT-101 to GT-104) and compared their requirements, complexity and dependencies

After comparing the requirements and dependencies, I decided to implement the Core tickets in the following order:

**1. GT-103 — DOM-based XSS Mitigation**

I chose this ticket first because the existing application contains a security issue in the way dynamic content is rendered. Addressing this problem before introducing additional features will provide a safer foundation and reduce the risk of repeating unsafe rendering practices.

**2. GT-102 — Equipment Category Filtering**

I selected this ticket second because it is relatively simple and mainly involves extending the equipment rendering functionality. It will allow me to apply JavaScript concepts such as arrow functions, array filtering and event handling while building on the secure rendering approach introduced in GT-103.

**3. GT-101 — Checkout Form Modal**

I placed this ticket third because it introduces more complex user interactions, including forms, input validation, asynchronous data operations and updating multiple sections of the interface. Completing the security improvements first will help ensure that newly entered borrower information can be displayed safely.

**4. GT-104 — Return Equipment Flow**

I chose this ticket last because it complements the checkout functionality. Once equipment can be checked out through the interface, I will be able to implement and test the complete loan lifecycle, including creating loans, updating equipment availability and processing returns.


## 3. GT-103 — XSS Mitigation

**File modified:** `js/app.js`

### 3.1 Problem Analysis

The original GearTrack application used `innerHTML` together with JavaScript template literals to display equipment and loan information.

I identified a potential cross-site scripting (XSS) vulnerability because dynamic values, such as equipment names and borrower details, could be interpreted as HTML rather than plain text.

I identified two functions that needed modification: `renderEquipmentList()` and `renderActiveLoans()` in `js/app.js`.


### 3.2 Alternative Solutions Considered

I considered three possible solutions:

- **HTML escaping:** HTML escaping converts special characters, such as < and >, into HTML entities to prevent them from being interpreted as HTML. I could implement this by creating a function to escape dynamic values before inserting them into innerHTML. This would require fewer changes to the existing code. However, every dynamic value would need to be escaped correctly, and missing one could introduce a security risk.
- **Native DOM methods:** This approach uses createElement() to create HTML elements and textContent to display dynamic values as plain text.

I could replace the existing innerHTML templates with DOM methods such as createElement(), textContent() and append(). This would reduce the risk of XSS without additional libraries. However, it would require more code and make the rendering functions longer.
- **Sanitisation library:** HTML sanitisation removes potentially dangerous content from HTML while allowing safe formatting.

I could use a library such as DOMPurify to clean dynamic HTML before displaying it. This would be useful if GearTrack needed to support formatted HTML. However, it would introduce an external dependency and additional maintenance.

### 3.2 Research and Learning

I explored how `innerHTML` works and how DOM methods can prevent HTML injection.

I studied `createElement()`, `textContent`, `append()`, `replaceChildren()`, `map()` and `find()`.

I also used AI explanations to improve my understanding of arrow functions, parameters, return and DOM manipulation.

- https://developer.mozilla.org/en-US/docs/Web/API/Element/innerHTML
- https://www.javascripttutorial.net/javascript-async-await/
- https://www.programiz.com/javascript/arrow-function
- https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html
- https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map
- https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/filter
- https://developer.mozilla.org/en-US/docs/Web/API/Node/textContent

-https://jcarpizo.github.io/owasp-info/cheatsheets/DOM_based_XSS_Prevention_Cheat_Sheet.html
-https://escapehtml.com/how-to-escape-html-strings-to-prevent-xss-attacks-in-frontend-development
-https://github.com/mganss/HtmlSanitizer

### 3.4 Selected Solution and Justification

I selected native DOM methods because GearTrack mainly displays plain-text information, such as equipment names, categories and borrower details.

Although this approach requires more code than HTML escaping, I considered it more suitable because it reduces the risk of XSS by preventing untrusted text from being interpreted as HTML. It also avoids external dependencies and provides a clearer separation between HTML structure and dynamic data, making the code easier to maintain.

### 3.5 Implementation

I updated `renderEquipmentList()` and `renderActiveLoans()` in `js/app.js`, replacing unsafe `innerHTML` templates with native DOM methods.

In `renderEquipmentList()`, I used `createElement()` and `textContent` to display equipment information safely, while `map()` generated each card. I also preserved the existing CSS classes and Checkout buttons.

In `renderActiveLoans()`, I used `find()` to match loans with equipment and `append()` to display borrower details and due dates as plain text. I also updated the empty-state message.

Both functions use `replaceChildren()` to update the displayed cards. I added JSDoc documentation and explanatory comments to improve code readability.

### 3.6 Testing and Error 

I tested the application using Live Server and Chrome DevTools.

I completed the following tests:

- Normal rendering: I checked that equipment and loan cards displayed correctly. Passed.
- JavaScript errors: I checked the Console and found no errors during normal loading. Passed.
- Equipment XSS test: I inserted `<img src="x" onerror="alert(1)">` into an equipment name. It appeared as plain text without executing. Passed.
- Borrower XSS test: I inserted the same payload into a borrower's name. It appeared as plain text without executing. Passed.
- Script injection: I inserted `<script>alert('xss')</script>` into an equipment name. It appeared as plain text without executing. Passed.

I inserted the test values into localStorage and checked the results after refreshing the application. I restored the original data after testing.

### 3.7 Problems Encountered and Fixes

During testing, I initially used the wrong localStorage key. I identified the correct keys using `Object.keys(localStorage)`.

The Console also displayed `undefined` after I saved data. I investigated this and learnt that it was the normal behaviour of `localStorage.setItem()`.

I created backups using `sessionStorage` so I could restore the original data after testing.

### 3.8 Critical Reflection and Learning Outcomes

GT-103 helped me understand how JavaScript interacts with HTML and why the way dynamic content is displayed can affect application security.

I improved my knowledge of DOM methods, arrow functions and array methods such as map() and find(). I also learnt how to create HTML elements dynamically without relying on innerHTML.

Although the new approach improved security in the tested cases, it made the functions longer and more complex. In the future, I could improve code organisation by separating card creation into smaller functions and using automated tests to check security more efficiently.

### 3.9 AI Use 

I used ChatGPT as a learning and development support tool for:

- Understanding the problem:To learn about XSS vulnerabilities and the risks of using `innerHTML`.
- Researching alternatives: To compare HTML escaping, native DOM methods and sanitisation libraries.
- Learning JavaScript: To understand arrow functions, parameters, `return`, `map()`, `find()` and `async/await`.
- Understanding DOM manipulation: To learn how `createElement()`, `textContent`, `append()`, `replaceChildren()` and `dataset` work.
- Implementation support: To understand how to improve rendering security while preserving the existing functionality and styling.



## 4. GT-102 — Equipment Category Filtering

**Files modified:** `index.html`, `js/app.js`, `cypress/e2e/app.cy.js`

### 4.1 Problem Analysis

The original GearTrack application displayed all equipment records together without allowing users to filter them by category. This made it less convenient to find specific equipment, particularly as the number of records increased.

GT-102 required a dropdown containing All categories and dynamically generated equipment categories. Selecting a category needed to update the equipment list immediately without reloading the webpage.

I identified the main tasks: adding an accessible dropdown to `index.html`, retrieving unique categories, implementing filtering and updating the displayed equipment cards.

I also needed to preserve the secure rendering developed in GT-103 and avoid unnecessary changes to `dataService.js`.


### 4.2 Alternative Solutions Considered

I considered three possible solutions:

- **JavaScript array filtering:** This approach uses `filter()` to create a new array containing equipment matching the selected category. The existing rendering function could then display the results. It is simple, readable and requires minimal changes. However, the cards need to be recreated when the category changes.

- **Show and hide existing cards:** I could use JavaScript and CSS to control the visibility of existing equipment cards. This would avoid recreating the elements, but it would require additional DOM management and could become harder to maintain when equipment data changes.

- **Filtering through dataService:** I could modify `dataService.js` to retrieve equipment based on the selected category. This could be useful in a larger application, but it would introduce unnecessary complexity for GearTrack, where the equipment records are already available.

### 4.3 Research and Learning

I explored JavaScript array methods, particularly `map()`, `filter()` and `forEach()`, to understand how to extract categories, filter equipment records and generate dropdown options.

I studied the `Set` object and spread syntax (`...`) to understand how to remove duplicate categories without hard-coding their values.

I also researched `addEventListener()` and the `change` event to understand how dropdown selections could update the equipment list without refreshing the webpage.

I reviewed DOM methods, including `createElement()`, `textContent` and `replaceChildren()`, to maintain compatibility with the secure rendering introduced in GT-103.

This research helped me compare different filtering approaches and understand why separating dropdown initialisation from equipment rendering could improve code organisation.

I also explored Jest and Cypress for automated testing. I investigated their purposes, configuration requirements and suitability for testing the existing application. This helped me compare function-level testing with end-to-end browser testing and select an appropriate approach.

**Relevant research sources:**

- https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map
- https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/filter
- https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/forEach
- https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set
- https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax
- https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/change_event
- https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener
- https://jestjs.io/docs/getting-started
- https://docs.cypress.io/app/end-to-end-testing/writing-your-first-end-to-end-test
- https://docs.cypress.io/app/core-concepts/best-practices


### 4.4 Selected Solution and Justification

I selected JavaScript array filtering because it was the simplest approach that met the ticket requirements without changing the existing data service.

The `filter()` method creates a new array without modifying the original equipment records. I also chose to generate categories dynamically using `Set`, reducing the need to maintain category names manually.

I decided to separate dropdown initialisation from equipment rendering to avoid duplicated options and improve maintainability.

For automated testing, I selected Cypress because it allowed me to verify the actual browser interactions without restructuring the existing application for Jest.

### 4.5 Implementation

I updated `index.html` by adding an accessible category dropdown with a label and an All categories option.

In `app.js`, I created `initialiseCategoryFilter()` to retrieve equipment records, extract unique categories using `map()` and `Set`, and generate options using `forEach()` and DOM methods.

I added a `change` event listener to detect category selections and update the displayed equipment.

I modified `renderEquipmentList()` to accept a selected category and use `filter()` before creating the equipment cards.

I reused the secure DOM rendering methods from GT-103 and updated the JSDoc documentation to reflect the new functionality.

### 4.6 Testing and Error Simulation

I tested the application using Live Server, Chrome DevTools and Cypress.

**Manual browser testing:**

- Category dropdown: I checked that the dropdown displayed the available categories correctly. `Passed`.
- Category selection: I checked that selecting a category displayed the matching equipment. `Passed`.
- All categories: I checked that selecting All categories restored the equipment list. `Passed`.
- Page behaviour: I verified that filtering worked without reloading the webpage. `Passed`.

**Chrome DevTools:**

I used the Console and temporary `console.log()` statements to inspect category values, investigate JavaScript errors and verify the filtering results during development.

**Jest investigation:**

I installed Jest and successfully executed an initial test. However, testing the existing `app.js` functions required additional configuration involving Babel and jsdom in order too keep function as they are without creating modular approach. I decided not to use Jest for the final GT-102 tests.

**Cypress automated testing:**

I created three end-to-end tests:

- Dropdown visibility: Verified that the category dropdown was visible. `Passed`.
- Cameras filtering: Verified that selecting Cameras displayed two cards, both belonging to the Cameras category. `Passed`.
- All categories: Verified that selecting All categories restored all four equipment cards. `Passed`.

Cypress reported three passing tests and no failures. I saved screenshots as testing evidence.

### 4.7 Problems Encountered and Fixes

During development, I encountered `ReferenceError` messages when attempting to access variables before they had been initialised. I corrected the order of the variable declarations and filtering operations.

I also encountered disappearing equipment cards and duplicated dropdown options. I resolved these problems by separating category initialisation from equipment rendering.

I also initially placed the All categories selection inside the Cameras test, affecting its intended result. I corrected the test structure and verified that all three Cypress tests passed.

### 4.8 Critical Reflection and Learning Outcomes

GT-102 improved my understanding of JavaScript array methods, arrow functions, event handling and dynamic DOM manipulation.

I learnt how `map()`, `filter()`, `forEach()` and `Set` can work together to create an interactive filtering feature.

The problems encountered helped me understand the importance of variable initialisation and separating responsibilities within the code.

Exploring Jest and Cypress also improved my understanding of automated testing. I learnt that selecting a testing tool should depend on the application structure and testing requirements rather than using multiple tools unnecessarily.

Although the completed feature works correctly, the dropdown categories are generated when the application starts. In future, I could improve this behaviour to handle changes to equipment categories while the page remains open.

### 4.9 AI Use

I used ChatGPT as a learning and development support tool for:

- Understanding JavaScript: Learning about arrow functions, `map()`, `filter()`, `forEach()`, `Set` and spread syntax.
- Researching alternatives: Comparing different filtering approaches and their advantages and disadvantages.
- DOM manipulation: Understanding dropdown creation, event handling and updating equipment cards.
- Implementation support: Reviewing suggested code, understanding its logic and integrating changes into the existing application.
- Debugging: Investigating `ReferenceError` messages, disappearing cards and duplicated category options.
- Automated testing: Learning about Jest and Cypress, understanding testing commands and investigating configuration problems.


## 5. GT-101 — Checkout Form Modal

### 5.1 Problem Analysis

The GT-101 ticket required the implementation of a checkout form modal to allow department staff to borrow available equipment. The application already displayed Checkout buttons for equipment marked as `available`, but these buttons did not have any functionality. This part has been implemented at begining of the prohject when i did't consider the fact of processing ticket number as first.

The main requirements were to open a modal containing Borrower Name, Borrower Email and Return Date fields, save the loan using `dataService.saveLoan()`, and automatically update the Equipment List and Active Loans sections without reloading the page.

### 5.2 Alternative Solutions

I considered three approaches for implementing the checkout interface.

**Alternative 1 — JavaScript prompt()**

Using `prompt()` would require very little code. However, it would not provide a suitable form containing multiple fields and would offer limited control over validation and presentation.

**Alternative 2 — Custom HTML modal**

A custom modal could be developed using HTML, CSS and JavaScript. This would provide greater flexibility, but additional code would be needed to manage keyboard interactions, focus and modal behaviour.

**Alternative 3 — Native HTML dialog**

The HTML `<dialog>` element provides built-in modal functionality through `showModal()` and `close()`. It supports keyboard interaction, including closing the modal with Escape, and reduces the need for additional JavaScript.

### 5.3 Research and Learning

I explored the HTML `<dialog>` element, JavaScript event listeners, form submission and asynchronous functions.

I developed my understanding of `async/await`, `try...catch`, `dataset`, `form.reset()` and the difference between HTML validation and JavaScript validation.

I also reviewed CSS Grid and Flexbox. Grid was suitable for arranging the form fields vertically, while Flexbox provided a simple solution for aligning the action buttons.

For testing, I explored how Cypress could simulate user interactions and how `localStorage` could be initialised with predictable test data.

### 5.4 Selected Solution and Justification

I selected the native HTML `<dialog>` element because it provided the required functionality with relatively little code and offered built-in accessibility features.

I decided to use one reusable modal for all available equipment. When a Checkout button is clicked, the selected equipment ID is stored using `dialog.dataset.equipmentId`.

The form uses native HTML validation for required fields and email format, alongside JavaScript checks for empty borrower names, equipment selection and future return dates.

I retained the existing separation between `app.js`, which manages the interface, and `dataService.js`, which manages loan data.

### 5.5 Implementation

I first added the checkout modal to `index.html`, containing the three required fields and Cancel and Confirm Checkout buttons.

In `app.js`, I connected each available equipment's Checkout button to the modal using an event listener. The selected equipment ID was stored in the dialog's dataset, allowing the same form to work with different equipment records.

I created `initialiseCheckoutModal()` to manage cancellation, form submission and validation. The submit handler collects the form values, constructs a `loanData` object and calls `dataService.saveLoan()` using `async/await`.

I also improved `saveLoan()` by checking that the selected equipment exists and is available before creating the loan. An error is raised if the equipment cannot be borrowed.

After a successful submission, the modal closes and the existing `renderEquipmentList()` and `renderActiveLoans()` functions are called to refresh both sections without reloading the page. The currently selected category is preserved.

I added a `close` event listener to reset the form when the modal closes through Cancel, Escape or successful submission.

Finally, I styled the modal in `components.css` using CSS Grid for the fields and Flexbox for the action buttons. I reused the existing CSS variables and button classes to maintain visual consistency.

### 5.6 Testing and Error Simulation

I carried out manual testing using Chrome DevTools and automated testing using Cypress.

During manual testing, I checked that the modal opened for the correct equipment, required fields were validated, invalid return dates were rejected and successful submissions created new loan records.

I also verified that unavailable equipment could not be borrowed again, that Cancel and Escape cleared the form, and that both lists updated automatically without refreshing the page.

For automated testing, I created four Cypress tests covering:

- Displaying Checkout buttons only for available equipment.
- Opening the modal and displaying the required fields.
- Closing the modal using Cancel without saving a loan.
- Saving a loan and updating both lists without reloading.

All four GT-101 Cypress tests passed, alongside the three existing GT-102 tests.

**Test isolation:** I used `http://127.0.0.1:5501` for Cypress and kept normal development on port `5500`. This separated their `localStorage` data. Cypress used `beforeEach()` and `onBeforeLoad()` to restore known sample equipment and loan records before each test, making the tests repeatable.

The successful checkout test used the fixed return date `2036-12-20` to satisfy future-date validation. This date will require updating from 20 December 2036 onwards.

### 5.7 Problems Encountered and Fixes

**Problem 1 — Using await without async**

When implementing the form submission, I initially used `await dataService.saveLoan()` inside an event handler that was not declared `async`.

I investigated the problem and corrected the event listener by adding `async` to its callback.

**Problem 2 — Equipment cards did not update automatically**

The loan was successfully saved in `localStorage`, but the equipment and loan cards did not change until the browser was refreshed.

I resolved this by calling the existing rendering functions after a successful save. This allowed the interface to update without reloading and preserved the selected category filter.

**Problem 3 — Cypress tests modified stored data**

The checkout test created real loan records in the browser's `localStorage`. Repeated test execution could therefore affect later tests.

I addressed this by using a separate local port for Cypress and preparing fresh sample data before each test. This prevented the test data from affecting my normal development environment and improved repeatability.

### 5.8 Critical Reflection and Learning Outcomes

GT-101 helped me understand how to connect HTML forms, JavaScript event handling and a data service to create a complete interactive feature.

One important lesson was the difference between successfully saving data and updating the user interface. Although `saveLoan()` worked correctly, the application still needed to call its rendering functions to display the new information immediately.

I also learned why validation should be applied at appropriate points. HTML provides useful built-in checks, while JavaScript can enforce additional rules. Checking equipment availability inside `dataService.js` also protects the saving operation independently of the interface.

Cypress helped me understand the importance of test isolation and predictable data. Preparing fresh test records allowed the tests to be repeated without affecting normal application data.

A remaining limitation is that GearTrack uses browser `localStorage` rather than a central database, so it is not designed for reliable multi-user access. However, this is appropriate for the scope of the coursework.

Overall, I met the GT-101 acceptance criteria while improving my understanding of asynchronous JavaScript, defensive programming, responsive design, accessibility and automated testing.

### 5.9 References

- https://web.dev/learn/html/dialog/
- https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms/Form_validation
- https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function
- https://www.joshwcomeau.com/css/interactive-guide-to-grid/
- https://design.dev/guides/flexbox/
- https://docs.cypress.io/app/core-concepts/test-isolation?

### 5.10 AI Use

I used ChatGPT to support my understanding of HTML dialog elements, JavaScript event handling, asynchronous operations, validation, error handling and CSS layout techniques and Cypress isolation test using a different port.

AI also supported the exploration of alternative implementations, suggested code examples and assisted with debugging and test planning. I reviewed the suggestions, adapted them to the existing GearTrack structure and verified the functionality through manual and automated testing.


## 6. GT-104 — Return Equipment Flow

**Files modified:** `js/dataService.js`, `js/app.js`, `cypress/e2e/app.cy.js`

### 6.1 Problem Analysis

The original GearTrack application allowed equipment to be borrowed but did not provide functionality for returning it.

The GT-104 ticket required a return action for each active loan. When equipment is returned, the loan status must change to `returned`, the equipment status must change to `available`, and the loan must disappear from the Active Loans section.

Both sections must update automatically without reloading the page.

### 6.2 Alternative Solutions

**Alternative 1 — Delete the loan record**

One possible solution was to remove the loan record completely when equipment was returned. This would simplify the management of active loans. However, previous loan information would be permanently lost, making it difficult to maintain a loan history.

**Alternative 2 — Update the loan status**

Another solution was to retain the loan record and change its status from `active` to `returned`. This would preserve historical information and allow the application to distinguish between active and completed loans.

**Alternative 3 — Separate active and returned loan collections**

Another approach would be to maintain separate collections for active and returned loans. However, this would introduce additional data management operations and unnecessary complexity for the current application.

### 6.3 Research and Learning

I explored how JavaScript array methods such as `find()` and `filter()` could be used to locate individual records and display only active loans.

I reviewed how native HTML buttons and `aria-label` attributes could improve accessibility.

### 6.4 Selected Solution and Justification

I selected the status update approach because it preserves loan history without introducing additional data collections.

I decided to implement the return operation inside `dataService.js` to maintain the existing Separation of Concerns principle.

The interface remains responsible for displaying information and handling user interactions, while the data service manages validation, status updates and data persistence.

I used `find()` to locate individual loan and equipment records and `filter()` to display only active loans.

### 6.5 Implementation

I first created the asynchronous `returnLoan(loanId)` method inside `dataService.js`.

The method retrieves the loan records and uses `find()` to locate the loan associated with the provided ID.

I introduced validation to check whether the loan exists, whether its status is active and whether the associated equipment exists. If any of these conditions are not satisfied, the method throws an error.

After successful validation, the loan status is changed to `returned`, and the equipment status is changed to `available`. Both updated arrays are then saved in `localStorage`.

In `app.js`, I modified `renderActiveLoans()` to use `filter()` so that only loans with an active status are displayed.

I also added a message informing the user when there are no active loans.

I created a Mark Returned button for each active loan using `document.createElement()` and `textContent`, maintaining the secure DOM rendering approach introduced in GT-103.

An asynchronous click event listener calls `dataService.returnLoan()` and uses `try...catch` to handle possible errors.

After a successful return, the existing `renderEquipmentList()` and `renderActiveLoans()` functions refresh both sections without reloading the page. The currently selected equipment category is preserved.

Finally, I added an `aria-label` containing the equipment name to make each return button more descriptive for screen reader users.

### 6.6 Testing and Error Simulation

I carried out manual testing using the browser and automated testing using Cypress.

During manual testing, I verified the following:

- Returning equipment removes its loan from the Active Loans section. **Passed.**
- Returned equipment becomes available and displays a Checkout button. **Passed.**
- Updated statuses remain saved after refreshing the browser. **Passed.**
- The selected equipment category remains unchanged after a return. **Passed.**
- A message appears when there are no active loans. **Passed.**
- Previously returned equipment can be borrowed again. **Passed.**
- The Mark Returned button can be accessed using the Tab key and activated using Enter. **Passed.**

For automated testing, I implemented three Cypress tests covering:

- Displaying the Mark Returned button for active loans.
- Returning equipment and automatically updating both lists.
- Preserving the returned equipment status after refreshing the page.

I reused the existing Cypress test environment on port `5501` and the shared `beforeEach()` function to prepare fresh sample data before each test.

### 6.7 Problems Encountered and Fixes

**Problem 1 — Cypress could not find the active loan card**

During automated testing, Cypress failed to locate the `.loan-card` element.

I investigated the test structure and discovered that the GT-104 test group had been placed outside the main GearTrack `describe()` block.

As a result, the shared `beforeEach()` function was not executed, meaning that the application was not opened and the sample data was not prepared.

I corrected the closing brackets and moved the GT-104 test group inside the main GearTrack test group. This allowed the tests to access the existing test preparation functionality.

### 6.8 Critical Reflection and Learning Outcomes

GT-104 improved my understanding of updating related records, preserving loan history and validating data before making changes.

Reusing existing rendering functions reduced code duplication, while Cypress testing improved my understanding of test organisation and data persistence.

A remaining limitation is that loan and equipment records are saved separately in `localStorage`. In future, database transactions could improve data consistency.

### 6.9 References

- https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/find
- https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/filter
- https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage
- https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-label

### 6.10 AI Use

I used ChatGPT to support my understanding of loan status management, JavaScript array methods, asynchronous operations, defensive programming and accessibility.

AI also provided implementation examples, assisted with debugging the Cypress test structure and supported the planning of manual and automated tests. I reviewed the suggestions and integrated them into the existing GearTrack application.