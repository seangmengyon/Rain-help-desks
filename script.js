// Rain Help Desk - all tickets are stored in JavaScript memory only.
// Refreshing or closing this page clears every ticket. No database or local storage is used.

let tickets = [];
let nextTicketNumber = 1001;

const $ = (selector) => document.querySelector(selector);
const dialog = $("#ticket-dialog");
const ticketForm = $("#ticket-form");

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function statusClass(status) {
  return "status-" + status.toLowerCase().replaceAll(" ", "-");
}

function priorityClass(priority) {
  return "priority-" + priority.toLowerCase();
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2400);
}

function formatDate(date) {
  return new Intl.DateTimeFormat(undefined, {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit"
  }).format(date);
}

function ticketRows(items) {
  if (!items.length) {
    return '<div class="empty-state"><strong>No tickets yet</strong>Create a ticket to see it listed here.</div>';
  }

  return `<table class="ticket-table">
    <thead><tr><th>Ticket</th><th>Issue</th><th>Requester</th><th>Priority</th><th>Status</th><th>Created</th><th>Actions</th></tr></thead>
    <tbody>${items.map(ticket => `
      <tr>
        <td class="ticket-id">#${ticket.id}</td>
        <td><span class="ticket-title">${escapeHTML(ticket.title)}</span><br><small>${escapeHTML(ticket.category)}</small></td>
        <td>${escapeHTML(ticket.requester)}</td>
        <td><span class="${priorityClass(ticket.priority)}">${escapeHTML(ticket.priority)}</span></td>
        <td><span class="pill ${statusClass(ticket.status)}">${escapeHTML(ticket.status)}</span></td>
        <td>${formatDate(ticket.createdAt)}</td>
        <td><div class="actions">
          <select class="small-select" aria-label="Update status for ticket ${ticket.id}" onchange="updateStatus(${ticket.id}, this.value)">
            ${["Open", "In Progress", "Resolved", "Closed"].map(status =>
              `<option ${ticket.status === status ? "selected" : ""}>${status}</option>`).join("")}
          </select>
          <button class="delete-btn" onclick="deleteTicket(${ticket.id})" aria-label="Delete ticket ${ticket.id}">Delete</button>
        </div></td>
      </tr>
      <tr><td colspan="7" style="padding-top:0;color:#8a93a3;font-size:11px">Description: ${escapeHTML(ticket.description)}</td></tr>
    `).join("")}</tbody>
  </table>`;
}

function render() {
  $("#total-count").textContent = tickets.length;
  $("#open-count").textContent = tickets.filter(t => t.status === "Open").length;
  $("#progress-count").textContent = tickets.filter(t => t.status === "In Progress").length;
  $("#resolved-count").textContent = tickets.filter(t => t.status === "Resolved").length;

  const newest = [...tickets].sort((a, b) => b.id - a.id).slice(0, 5);
  $("#recent-list").innerHTML = ticketRows(newest);

  const query = $("#search-input").value.trim().toLowerCase();
  const status = $("#status-filter").value;
  const filtered = [...tickets].reverse().filter(ticket => {
    const matchesQuery = [ticket.id, ticket.title, ticket.requester, ticket.category]
      .some(value => String(value).toLowerCase().includes(query));
    return matchesQuery && (!status || ticket.status === status);
  });
  $("#ticket-list").innerHTML = ticketRows(filtered);
}

function openView(view) {
  const dashboard = view === "dashboard";
  $("#dashboard-view").classList.toggle("hidden", !dashboard);
  $("#tickets-view").classList.toggle("hidden", dashboard);
  $("#page-title").textContent = dashboard ? "Dashboard" : "All Tickets";
  document.querySelectorAll(".nav-item").forEach(button =>
    button.classList.toggle("active", button.dataset.view === view));
  render();
}

function createTicket(event) {
  event.preventDefault();
  const form = new FormData(ticketForm);
  const ticket = {
    id: nextTicketNumber++,
    requester: form.get("requester").trim(),
    title: form.get("title").trim(),
    category: form.get("category"),
    priority: form.get("priority"),
    description: form.get("description").trim(),
    status: "Open",
    createdAt: new Date()
  };

  tickets.push(ticket);
  ticketForm.reset();
  $("#priority").value = "Medium";
  dialog.close();
  render();
  showToast(`Ticket #${ticket.id} created`);
}

function updateStatus(id, newStatus) {
  const ticket = tickets.find(item => item.id === id);
  if (!ticket) return;
  ticket.status = newStatus;
  render();
  showToast(`Ticket #${id} updated to ${newStatus}`);
}

function deleteTicket(id) {
  const ticket = tickets.find(item => item.id === id);
  if (!ticket) return;
  if (!confirm(`Delete ticket #${id} (${ticket.title})?`)) return;
  tickets = tickets.filter(item => item.id !== id);
  render();
  showToast(`Ticket #${id} deleted`);
}

$("#new-ticket-btn").addEventListener("click", () => dialog.showModal());
$("#close-dialog").addEventListener("click", () => dialog.close());
$("#cancel-btn").addEventListener("click", () => dialog.close());
ticketForm.addEventListener("submit", createTicket);
$("#search-input").addEventListener("input", render);
$("#status-filter").addEventListener("change", render);
$("#view-all-btn").addEventListener("click", () => openView("tickets"));
document.querySelectorAll(".nav-item").forEach(button =>
  button.addEventListener("click", () => openView(button.dataset.view)));

render();
