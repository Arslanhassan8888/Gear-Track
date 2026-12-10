/*
 * CYPRESS - QUICK REFERENCE
 *
 * describe()             -> Groups related tests.
 * it()                   -> Defines a test.
 * beforeEach()           -> Runs before every test.
 * cy.visit()             -> Opens the application.
 * cy.get()               -> Finds an HTML element.
 * .click()               -> Clicks an element.
 * .type()                -> Enters text.
 * .select()              -> Selects an option.
 * .should()              -> Checks the expected result.
 * .first()               -> Selects the first matching element.
 * .find()                -> Finds a child element.
 * cy.contains()          -> Finds an element containing text.
 *
 * TEST ISOLATION:
 * Tests run on port 5501, separate from normal GearTrack
 * on port 5500. Each test starts with fresh sample data.
 */

describe("GearTrack Tests", () => {
  beforeEach(() => {
    cy.visit("http://127.0.0.1:5501", {
      onBeforeLoad(win) {
        // Prepare sample equipment for each test.
        const equipment = [
          {
            id: "EQ-101",
            name: "Canon EOS R6",
            category: "Cameras",
            status: "available",
          },
          {
            id: "EQ-102",
            name: "Sony FX3",
            category: "Cameras",
            status: "loaned",
          },
          {
            id: "EQ-103",
            name: "Manfrotto Tripod",
            category: "Accessories",
            status: "available",
          },
          {
            id: "EQ-104",
            name: 'MacBook Pro 16"',
            category: "Laptops",
            status: "available",
          },
        ];

        // Prepare one existing loan.
        const loans = [
          {
            id: "LN-501",
            equipmentId: "EQ-102",
            borrowerName: "Alex Root",
            borrowerEmail: "alexroot@college.ac.uk",
            dueDate: "2036-08-15",
            status: "active",
          },
        ];

        // Reset only the Cypress test environment data.
        win.localStorage.setItem(
          "geartrack_equipment",
          JSON.stringify(equipment),
        );
        win.localStorage.setItem("geartrack_loans", JSON.stringify(loans));
      },
    });
  });

  /*
   * GT-102 - CATEGORY FILTERING TESTS
   */

  describe("GT-102: Category Filtering", () => {
    // Test 1: Check that the category dropdown is visible.
    it("displays the category dropdown", () => {
      cy.get("#category-filter").should("be.visible");
    });

    // Test 2: Display only camera equipment.
    it("displays only cameras when Cameras is selected", () => {
      cy.get("#category-filter").select("Cameras");

      cy.get("#equipment-list .equipment-card").should("have.length", 2);

      cy.get("#equipment-list .equipment-card").each((card) => {
        cy.wrap(card).find(".badge").should("have.text", "Cameras");
      });
    });

    // Test 3: Restore all equipment.
    it("displays all equipment when All categories is selected", () => {
      cy.get("#category-filter").select("Cameras");
      cy.get("#category-filter").select("all");

      cy.get("#equipment-list .equipment-card").should("have.length", 4);
    });
  });

  /*
   * GT-101 - CHECKOUT FORM MODAL TESTS
   */

  describe("GT-101: Checkout Form Modal", () => {
    // Test 1: Only available equipment displays Checkout.
    it("shows Checkout only for available equipment", () => {
      cy.get(".status-available .btn").should("have.length", 3);

      cy.get(".status-loaned .btn").should("not.exist");
    });

    // Test 2: Checkout opens the form with three fields.
    it("opens the checkout modal", () => {
      cy.get(".status-available .btn").first().click();

      cy.get("#checkout-dialog").should("be.visible");
      cy.get("#borrower-name").should("be.visible");
      cy.get("#borrower-email").should("be.visible");
      cy.get("#return-date").should("be.visible");
    });

    // Test 3: Cancel closes the modal without saving.
    it("closes the modal when Cancel is clicked", () => {
      cy.get(".status-available .btn").first().click();

      cy.get("#cancel-checkout").click();

      cy.get("#checkout-dialog").should("not.be.visible");
      cy.get(".loan-card").should("have.length", 1);
    });

    // Test 4: Save a loan and update both lists without refreshing.
    // A future date (2036) is used to satisfy the date validation.
    // Test data is reset automatically before every test.
    it("saves a loan and updates the page", () => {
      cy.get(".status-available .btn").first().click();

      cy.get("#borrower-name").type("Test Student");
      cy.get("#borrower-email").type("test@example.com");
      cy.get("#return-date").type("2036-12-20");

      cy.get('#checkout-form button[type="submit"]').click();

      // Check that the modal closes.
      cy.get("#checkout-dialog").should("not.be.visible");

      // Check that the equipment list updates.
      cy.get(".status-available").should("have.length", 2);

      // Check that a new loan appears.
      cy.get(".loan-card").should("have.length", 2);
      cy.get(".loan-card").should("contain.text", "Test Student");
    });
  });

  /*
 * GT-104 - RETURN EQUIPMENT FLOW TESTS
 */

  describe("GT-104: Return Equipment Flow", () => {
    // Test 1: Check that active loans display a Mark Returned button.
    it("displays the Mark Returned button for active loans", () => {
      cy.get(".loan-card").should("have.length", 1);

      cy.get(".loan-card")
        .find("button")
        .should("be.visible")
        .and("have.text", "Mark Returned");
    });

    // Test 2: Return equipment and update both lists.
    it("returns equipment and updates both lists", () => {
      // Return the active loan.
      cy.contains("button", "Mark Returned").click();

      // Check that the active loan is removed.
      cy.get(".loan-card").should("not.exist");

      // Check that all four equipment items are available.
      cy.get(".status-available").should("have.length", 4);

      // Check that no equipment remains loaned.
      cy.get(".status-loaned").should("not.exist");

      // Check that all equipment displays a Checkout button.
      cy.get(".status-available .btn").should("have.length", 4);
    });

    // Test 3: Verify that returned equipment remains available after refreshing.
    it("preserves the returned equipment status after refreshing", () => {
      // Return the active loan.
      cy.contains("button", "Mark Returned").click();

      // Confirm that the return has completed.
      cy.get(".loan-card").should("not.exist");

      // Refresh the application.
      cy.reload();

      // Check that the returned loan does not reappear.
      cy.get(".loan-card").should("not.exist");

      // Check that all equipment remains available.
      cy.get(".status-available").should("have.length", 4);

      // Check that no equipment remains loaned.
      cy.get(".status-loaned").should("not.exist");
    });
  });


/*
 * GT-105 - OVERDUE LOAN TESTS
 */
describe("GT-105: Overdue Loan Highlighting", () => {
// Test 1: Check overdue highlighting and the due-today boundary.
it("highlights overdue loans and handles loans due today", () => {
  // Set a fixed date after the existing loan's due date.
  cy.clock(new Date(2036, 7, 16, 12).getTime(), ["Date"]);

  // Reload the application using the fixed date.
  cy.reload();

  // Check that the active loan has the overdue class.
  cy.get(".loan-card")
    .should("have.class", "overdue")
    .and("not.have.class", "not-overdue");

  // Check that the overdue status is displayed.
  cy.get(".loan-card").should("contain.text", "Status: Overdue");

  // Change the loan's due date to today's fixed date.
  cy.window().then((win) => {
    const loans = JSON.parse(win.localStorage.getItem("geartrack_loans"));

    loans[0].dueDate = "2036-08-16";

    win.localStorage.setItem("geartrack_loans", JSON.stringify(loans));
  });

  // Reload the application with the updated due date.
  cy.reload();

  // Check that a loan due today is not overdue.
  cy.get(".loan-card")
    .should("have.class", "not-overdue")
    .and("not.have.class", "overdue");

  cy.get(".loan-card").should("contain.text", "Status: Not overdue");
});

// Test 2: Check that the loan summary counters are correct.
it("displays the correct active and overdue loan totals", () => {
  // Set a fixed date to make the existing loan overdue.
  cy.clock(new Date(2036, 7, 16, 12).getTime(), ["Date"]);
  cy.reload();

  // Check the initial loan totals.
  cy.get("#active-summary").should("have.text", "Total Active Loans: 1");
  cy.get("#overdue-summary").should("have.text", "Total Overdue Loans: 1");

  // Create a new loan with a future return date.
  cy.get(".status-available .btn").first().click();

  cy.get("#borrower-name").type("Test Student");
  cy.get("#borrower-email").type("test@example.com");
  cy.get("#return-date").type("2036-12-20");

  cy.get('#checkout-form button[type="submit"]').click();

  // Check that both active loans are displayed.
  cy.get(".loan-card").should("have.length", 2);

  // Check that one loan is overdue and one is not.
  cy.get(".loan-card.overdue").should("have.length", 1);
  cy.get(".loan-card.not-overdue").should("have.length", 1);

  // Check that the non-overdue status is displayed.
  cy.get(".loan-card.not-overdue")
    .should("contain.text", "Status: Not overdue");

  // Check that the summary counters have updated correctly.
  cy.get("#active-summary").should("have.text", "Total Active Loans: 2");
  cy.get("#overdue-summary").should("have.text", "Total Overdue Loans: 1");

  // Check that the overdue summary has the correct CSS class.
  cy.get("#overdue-summary").should("have.class", "overdue");
});

// Test 3: Check that returning an overdue loan updates the summary.
it("updates the loan summary after returning an overdue loan", () => {
  // Set a fixed date to make the existing loan overdue.
  cy.clock(new Date(2036, 7, 16, 12).getTime(), ["Date"]);
  cy.reload();

  // Check the initial loan counters.
  cy.get("#active-summary").should("have.text", "Total Active Loans: 1");
  cy.get("#overdue-summary").should("have.text", "Total Overdue Loans: 1");

  // Check that the overdue summary has the red status class.
  cy.get("#overdue-summary").should("have.class", "overdue");

  // Return the overdue equipment.
  cy.get(".loan-card.overdue").find("button").click();

  // Check that the returned loan is removed.
  cy.get(".loan-card").should("not.exist");

  // Check that both counters have updated.
  cy.get("#active-summary").should("have.text", "Total Active Loans: 0");
  cy.get("#overdue-summary").should("have.text", "Total Overdue Loans: 0");

  // Check that the overdue summary changes to the green status class.
  cy.get("#overdue-summary")
    .should("have.class", "not-overdue")
    .and("not.have.class", "overdue");

  // Check that the empty loan message is displayed.
  cy.get("#active-loans-list").should("contain.text", "No active loans.");
});

});


describe("GT-106: Live Inventory Search", () => {
  it("searches equipment by name and ID with debouncing", () => {
    cy.clock(0, ["setTimeout", "clearTimeout"]);

    // Search by name using uppercase letters.
    cy.get("#equipment-search").type("CANON");

    // Verify that filtering has not happened immediately.
    cy.get(".equipment-card").should("have.length", 4);

    // Advance the timer by 300 milliseconds.
    cy.tick(2000);

    cy.get(".equipment-card")
      .should("have.length", 1)
      .and("contain.text", "Canon EOS R6");

    // Search by equipment ID using lowercase letters.
    cy.get("#equipment-search").clear().type("eq-103");

    cy.tick(2000);

    cy.get(".equipment-card")
      .should("have.length", 1)
      .and("contain.text", "Manfrotto Tripod");
  });

  it("combines category and search filters and handles empty results", () => {
    // Select the Cameras category.
    cy.get("#category-filter").select("Cameras");
    cy.get(".equipment-card").should("have.length", 2);

    // Search for equipment outside the selected category.
    cy.get("#equipment-search").type("tripod");

    cy.get(".equipment-card").should("not.exist");

    cy.get(".search-message")
      .should("be.visible")
      .and("have.text", "No equipment matching your search.");

    // Clear the search while keeping the selected category.
    cy.get("#equipment-search").clear();

    cy.get(".equipment-card").should("have.length", 2);
    cy.get(".search-message").should("not.exist");

    // Restore the complete equipment list.
    cy.get("#category-filter").select("all");
    cy.get(".equipment-card").should("have.length", 4);
  });
});

/*
 * GT-108 - CSV EXPORT TESTS
 */
describe("GT-108: CSV Export", () => {
  it("exports active loans with correct headers and data", () => {
    // Intercept the download link.
    cy.window().then((win) => {
      cy.stub(win.HTMLAnchorElement.prototype, "click")
        .as("download");
    });

    // Click the CSV export button.
    cy.get("#export-csv").click();

    // Verify that the download was triggered.
    cy.get("@download").should("have.been.calledOnce");

    // Retrieve the generated download link.
    cy.get("@download").then((stub) => {
      const link = stub.firstCall.thisValue;

      // Verify the filename format.
      expect(link.download).to.match(
        /^geartrack-loans-\d{4}-\d{2}-\d{2}\.csv$/
      );

      // Decode the generated CSV content.
      const csvContent = decodeURIComponent(link.href.split(",")[1]);

      // Verify the CSV headers.
      expect(csvContent).to.include(
        "Loan ID,Equipment Name,Borrower Name,Borrower Email,Due Date"
      );

      // Verify the exported active loan details.
      expect(csvContent).to.include(
        '"LN-501","Sony FX3","Alex Root","alexroot@college.ac.uk","2036-08-15"'
      );
    });
  });
});

});