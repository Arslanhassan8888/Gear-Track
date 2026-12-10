/**
 * Application entry point for rendering equipment and loan data.
 * @module app
 */

import { dataService } from "./dataService.js";

let notificationTimer;

window.addEventListener("DOMContentLoaded", start);

/**
 * Displays a success notification for four seconds.
 *
 * @param {string} message - The message to display.
 * @returns {void}
 */
function showSuccessNotification(message) {
  const notification = document.getElementById("success-notification");

  // Cancel any previous notification timer.
  clearTimeout(notificationTimer);

  // Display the success message.
  notification.textContent = message;

  // Clear the message after four seconds.
  notificationTimer = setTimeout(() => {
    notification.textContent = "";
  }, 5000);
}

/**
 * Initialises the application and displays equipment and loans.
 *
 * @returns {void}
 */
function start() {
  initialiseCategoryFilter();
  renderEquipmentList();
  renderActiveLoans();
  initialiseCheckoutModal();
  initialiseEquipmentSearch();
  initialiseCsvExport();
}

/**
 * Initialises the checkout modal and its event handlers.
 *
 * Handles form cancellation, validation and loan submission.
 * Refreshes the equipment and loan lists after a successful checkout.
 *
 * @returns {void}
 */
function initialiseCheckoutModal() {
  const dialog = document.getElementById("checkout-dialog");
  const cancelButton = document.getElementById("cancel-checkout");
  const form = document.getElementById("checkout-form");

  // Close the modal without submitting the form.
  cancelButton.addEventListener("click", () => {
    dialog.close();
  });

  // Clear the form whenever the modal closes.
  dialog.addEventListener("close", () => {
    form.reset();
  });

  // Read the form values when the user submits it.
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const equipmentId = dialog.dataset.equipmentId;
    const borrowerName = document.getElementById("borrower-name").value.trim();
    const borrowerEmail = document
      .getElementById("borrower-email")
      .value.trim();
    const dueDate = document.getElementById("return-date").value;

    // Check that an equipment item has been selected.
    if (!equipmentId) {
      alert("No equipment selected.");
      return;
    }

    // Check that the borrower name is not empty.
    if (!borrowerName) {
      alert("Please enter a borrower name.");
      return;
    }

    // Convert the selected return date to a local date at midnight.
    const selectedDate = new Date(`${dueDate}T00:00:00`);

    // Check that the return date is valid.
    if (!dueDate || Number.isNaN(selectedDate.getTime())) {
      alert("Please select a valid return date.");
      return;
    }

    // Create the loan data from the form values.
    const loanData = {
      equipmentId,
      borrowerName,
      borrowerEmail,
      dueDate,
    };

    // Save the loan and handle saving errors.
    try {
      await dataService.saveLoan(loanData);
    } catch (error) {
      alert(error.message);
      return;
    }

    // Close the modal after a successful save.
    dialog.close();

    // Keep the selected category.
    const categoryFilter = document.getElementById("category-filter");

    // Refresh both lists without reloading.
    await renderEquipmentList(categoryFilter.value);
    await renderActiveLoans();

    // Display a successful checkout notification.
    showSuccessNotification("Equipment checked out successfully.");

    // Scroll back to the equipment heading.
    document.querySelector(".equipment-header").scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  });
}

/**
 * Initialises the category dropdown and its change event.
 *
 * Loads the available equipment categories and adds each unique
 * category to the dropdown.
 *
 * @returns {Promise<void>} Resolves when the dropdown is ready.
 */
async function initialiseCategoryFilter() {
  const categoryFilter = document.getElementById("category-filter");

  // Retrieve the equipment records.
  const items = await dataService.getEquipment();

  // Extract unique categories from the equipment records.
  const categories = [...new Set(items.map((item) => item.category))];

  // Keep the default option and remove any previous category options.
  categoryFilter.replaceChildren(categoryFilter.options[0]);

  // Create an option for each category.
  categories.forEach((category) => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    categoryFilter.append(option);
  });

  // Update the equipment list when the selected category changes.
  categoryFilter.addEventListener("change", () => {
    renderEquipmentList(categoryFilter.value);
  });
}

/**
 * Delays a function until the user stops triggering it.
 *
 * @param {Function} callback - Function to execute.
 * @param {number} delay - Waiting time in milliseconds.
 * @returns {Function} The debounced function.
 */
function debounce(callback, delay) {
  let timer;

  return () => {
    clearTimeout(timer);
    timer = setTimeout(callback, delay);
  };
}
/**
 * Initialises the live equipment search.
 *
 * @returns {void}
 */
function initialiseEquipmentSearch() {
  const searchInput = document.getElementById("equipment-search");
  const categoryFilter = document.getElementById("category-filter");

  // Update the equipment list when the user types.
  searchInput.addEventListener(
    "input",
    debounce(() => {
      renderEquipmentList(categoryFilter.value);
    }, 2000),
  );
}

/**
 * Renders the equipment list safely on the webpage.
 *
 * Retrieves equipment records asynchronously through dataService.
 * Filters equipment by the selected category and creates each card
 * using DOM methods instead of inserting dynamic HTML strings.
 *
 * Displays Checkout buttons only for available equipment.
 *
 * @param {string} [selectedCategory="all"] - Category to display, or "all".
 * @returns {Promise<void>} Resolves when the list has been rendered.
 */
async function renderEquipmentList(selectedCategory = "all") {
  // Find the HTML element where the equipment cards will be displayed.
  const container = document.getElementById("equipment-list");

  // Retrieve the equipment records from the data service.
  const items = await dataService.getEquipment();

  // Retrieve and normalise the search input.
  const searchInput = document.getElementById("equipment-search");
  const searchQuery = searchInput.value.trim().toLowerCase();

  // Filter equipment by category and search query.
  const filteredItems = items.filter((item) => {
    const matchesCategory =
      selectedCategory === "all" || item.category === selectedCategory;

    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery) ||
      item.id.toLowerCase().includes(searchQuery);

    return matchesCategory && matchesSearch;
  });
  // Display a message when no matching equipment is found.
  if (filteredItems.length === 0) {
    const message = document.createElement("li");
    message.textContent = "No equipment matching your search.";
    message.classList.add("search-message");

    container.replaceChildren(message);
    return;
  }
  // Create a new HTML card for each filtered equipment record.
  const cards = filteredItems.map((item) => {
    // Create a list item to represent an equipment card.
    const card = document.createElement("li");

    // Apply the existing CSS classes.
    card.classList.add("equipment-card", `status-${item.status}`);

    // Create and display the equipment name safely.
    const heading = document.createElement("h3");
    heading.textContent = item.name;

    // Display the unique equipment identifier.
    const equipmentId = document.createElement("p");
    equipmentId.classList.add("equipment-id");
    equipmentId.textContent = `Equipment ID: ${item.id}`;

    // Create and display the equipment category.
    const badge = document.createElement("span");
    badge.classList.add("badge");
    badge.textContent = item.category;

    // Create the status paragraph.
    const paragraph = document.createElement("p");
    paragraph.append("Status: ");

    const status = document.createElement("strong");
    status.textContent = item.status;

    // Add the status to the paragraph.
    paragraph.append(status);

    // Add the equipment details to the card.
    card.append(heading, equipmentId, badge, paragraph);

    // Display the Checkout button only for available equipment.
    if (item.status === "available") {
      const button = document.createElement("button");
      button.classList.add("btn");
      button.textContent = "Checkout";

      // Open the checkout modal for the selected equipment.
      button.addEventListener("click", () => {
        const dialog = document.getElementById("checkout-dialog");

        // Store the equipment ID in the dialog's dataset for later use.
        dialog.dataset.equipmentId = item.id;
        dialog.showModal();
      });

      card.append(button);
    }

    // Return the completed card to map().
    return card;
  });

  // Replace the previous cards with the filtered cards.
  container.replaceChildren(...cards);
}

/**
 * Checks whether a loan is overdue by comparing its return date
 * with today's date in local time.
 *
 * Loans due today are not considered overdue.
 *
 * @param {string} dueDate - The return date in YYYY-MM-DD format.
 * @returns {boolean} True if the due date is before today.
 */
function isOverdue(dueDate) {
  // Get today's date and reset the time to midnight.
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Convert the due date to a local date at midnight.
  const returnDate = new Date(dueDate + "T00:00:00");

  return returnDate < today;
}

/**
 * Retrieves active loans and prepares their details for CSV export.
 *
 * @returns {Promise<Array>} Active loan records with equipment names.
 */
async function getActiveLoanExportData() {
  // Retrieve loan and equipment records.
  const loans = await dataService.getLoans();
  const equipment = await dataService.getEquipment();

  // Select only active loans.
  const activeLoans = loans.filter((loan) => {
    return loan.status === "active";
  });

  // Prepare the required export fields.
  const exportData = activeLoans.map((loan) => {
    const item = equipment.find((e) => e.id === loan.equipmentId);

    let equipmentName = "Unknown Equipment";

    if (item) {
      equipmentName = item.name;
    }

    return {
      loanId: loan.id,
      equipmentName: equipmentName,
      borrowerName: loan.borrowerName,
      borrowerEmail: loan.borrowerEmail,
      dueDate: loan.dueDate,
    };
  });

  return exportData;
}

/**
 * Escapes CSV values and reduces the risk of formula injection.
 *
 * @param {string} value - The value to prepare for CSV export.
 * @returns {string} The escaped CSV value.
 */
function escapeCsvValue(value) {
  // Convert the value to a string.
  let text = String(value ?? "");

  // Identify characters that may start spreadsheet formulas.
  const unsafeCharacters = ["=", "+", "-", "@"];
  const firstCharacter = text.trimStart().charAt(0);

  // Reduce the risk of formula injection.
  if (
    unsafeCharacters.includes(firstCharacter) ||
    text.startsWith("\t") ||
    text.startsWith("\r") ||
    text.startsWith("\n")
  ) {
    text = "'" + text;
  }

  // Escape existing double quotation marks.
  text = text.replaceAll('"', '""');

  // Enclose the value in double quotation marks.
  return `"${text}"`;
}

/**
 * Converts active loan records into CSV content.
 *
 * @param {Array} exportData - Active loan records to export.
 * @returns {string} The complete CSV content as a string.
 */
function generateCsvContent(exportData) {
  // Define the CSV column headers.
  const header = [
    "Loan ID",
    "Equipment Name",
    "Borrower Name",
    "Borrower Email",
    "Due Date",
  ];

  // Convert each loan record into a CSV row.
  const rows = exportData.map((loan) => {
    const values = [
      loan.loanId,
      loan.equipmentName,
      loan.borrowerName,
      loan.borrowerEmail,
      loan.dueDate,
    ];

    return values.map(escapeCsvValue).join(",");
  });

  // Combine the header and rows into a single CSV string.
  return [header.join(","), ...rows].join("\n");
}

/**
 * Generates a CSV filename based on the current date.
 *
 * @return {string} The generated CSV filename
 */

function generateCsvFilename() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `geartrack-loans-${year}-${month}-${day}.csv`;
}

/**
 * Downloads the generated CSV content.
 *
 * @param {string} csvContent - The CSV content.
 * @param {string} filename - The name of the file.
 */
function downloadCsvFile(csvContent, filename) {
  const link = document.createElement("a");
  const encodedContent = encodeURIComponent(csvContent);

  link.href = "data:text/csv;charset=utf-8," + encodedContent;
  link.download = filename;
  link.click();
}

/**
 * Initialises the CVS export button and its click event.
 *
 * @return {void}
 *
 */

function initialiseCsvExport() {
  const exportButton = document.getElementById("export-csv");

  exportButton.addEventListener("click", async () => {
    try {
      const exportData = await getActiveLoanExportData();
      const csvContent = generateCsvContent(exportData);
      const filename = generateCsvFilename();
      downloadCsvFile(csvContent, filename);
    } catch (error) {
      alert("Error exporting CSV: " + error.message);
    }
  });
}

/**
 * Renders the active loan cards using safe DOM methods.
 *
 * Retrieves loan and equipment records from dataService.
 * Displays only active loans and highlights overdue loans
 * based on their return dates.
 *
 * Updates the active and overdue loan summary counters.
 * Provides a return button for each active loan and refreshes
 * both lists after a successful return.
 *
 * @returns {Promise<void>} Resolves when rendering is complete.
 */
async function renderActiveLoans() {
  const container = document.getElementById("active-loans-list");

  const loans = await dataService.getLoans();
  const equipment = await dataService.getEquipment();

  // Filter the loans to display only active records.
  const activeLoans = loans.filter((loan) => {
    return loan.status === "active";
  });

  // Filter the active loans to identify overdue records.
  const overdueLoans = activeLoans.filter((loan) => {
    return isOverdue(loan.dueDate);
  });

  // Calculate the loan totals.
  const activeCount = activeLoans.length;
  const overdueCount = overdueLoans.length;

  // Retrieve the summary elements.
  const activeSummary = document.getElementById("active-summary");
  const overdueSummary = document.getElementById("overdue-summary");

  // Update the loan summary counters.
  activeSummary.textContent = `Total Active Loans: ${activeCount}`;
  overdueSummary.textContent = `Total Overdue Loans: ${overdueCount}`;

  // Highlight the summary in red when overdue loans exist,
  // or green when there are no overdue loans.
  if (overdueCount > 0) {
    overdueSummary.classList.remove("not-overdue");
    overdueSummary.classList.add("overdue");
  } else {
    overdueSummary.classList.remove("overdue");
    overdueSummary.classList.add("not-overdue");
  }

  // Display a message when no active loans are found.
  if (activeLoans.length === 0) {
    const message = document.createElement("li");
    message.textContent = "No active loans.";

    container.replaceChildren(message);
    return;
  }

  // Create a card for each active loan.
  const cards = activeLoans.map((loan) => {
    // Find the equipment associated with the loan.
    const item = equipment.find((e) => e.id === loan.equipmentId);

    // Create the loan card and apply its CSS class.
    const card = document.createElement("li");
    card.classList.add("loan-card");
    card.dataset.loanId = loan.id;

    // Create a text indicator for the loan status.
    const loanStatus = document.createElement("p");
    const statusLabel = document.createElement("strong");

    // Apply the appropriate CSS class and status text.
    if (isOverdue(loan.dueDate)) {
      card.classList.add("overdue");
      statusLabel.textContent = "Status: Overdue";
    } else {
      card.classList.add("not-overdue");
      statusLabel.textContent = "Status: Not overdue";
    }

    loanStatus.append(statusLabel);

    // Create the equipment heading.
    const heading = document.createElement("h3");
    heading.textContent = item ? item.name : "Unknown Equipment";

    // Create the borrower name details.
    const borrower = document.createElement("p");

    const borrowerLabel = document.createElement("strong");
    borrowerLabel.textContent = "Borrower: ";

    borrower.append(borrowerLabel, loan.borrowerName);

    // Create the borrower email details.
    const email = document.createElement("p");

    const emailLabel = document.createElement("strong");
    emailLabel.textContent = "Email: ";

    email.append(emailLabel, loan.borrowerEmail);

    // Create the due date details.
    const dueDate = document.createElement("p");

    const dueDateLabel = document.createElement("strong");
    dueDateLabel.textContent = "Due Date: ";

    // Convert the date from YYYY-MM-DD to British DD-MM-YYYY format.
    const formattedDate = loan.dueDate.split("-").reverse().join("-");

    dueDate.append(dueDateLabel, ` ${formattedDate}`);

    // Add the details to the loan card.
    card.append(heading, borrower, email, dueDate, loanStatus);

    // Create the Mark Returned button.
    const button = document.createElement("button");
    button.classList.add("btn");
    button.type = "button";
    button.textContent = "Mark Returned";

    // Provide an accessible name for the return button.
    button.setAttribute("aria-label", `Mark Returned: ${heading.textContent}`);

    // Handle the equipment return.
    button.addEventListener("click", async () => {
      // Ask for confirmation before returning equipment.
      const confirmed = confirm(
        `Are you sure you want to return ${heading.textContent}?`,
      );

      if (!confirmed) {
        return;
      }
      try {
        await dataService.returnLoan(loan.id);

        // Keep the selected category.
        const categoryFilter = document.getElementById("category-filter");

        // Refresh both lists without reloading.
        await renderEquipmentList(categoryFilter.value);
        await renderActiveLoans();

        // Display a successful return notification.
        showSuccessNotification("Equipment returned successfully.");

        // Scroll back to the equipment heading.
        document.querySelector(".equipment-header").scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      } catch (error) {
        alert(error.message);
      }
    });

    // Add the button to the loan card.
    card.append(button);

    return card;
  });

  // Replace the previous loan cards.
  container.replaceChildren(...cards);
}
