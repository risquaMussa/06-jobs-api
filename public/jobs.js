import {
  inputEnabled,
  setDiv,
  message,
  setToken,
  token,
  enableInput,
} from "./index.js";
import { showLoginRegister } from "./loginRegister.js";
import { showAddEdit } from "./addEdit.js";

let jobsDiv, jobsTable, jobsTableHeader;

export const handleJobs = () => {
  jobsDiv = document.getElementById("jobs");
  const logoff = document.getElementById("logoff");
  const addJob = document.getElementById("add-job");
  jobsTable = document.getElementById("jobs-table");
  jobsTableHeader = document.getElementById("jobs-table-header");

  jobsDiv.addEventListener("click", async (e) => {
    if (!(inputEnabled && e.target.nodeName === "BUTTON")) return;

    if (e.target === addJob) {
      showAddEdit(null);
    } else if (e.target === logoff) {
      setToken(null);
      message.textContent = "You have been logged off.";
      jobsTable.replaceChildren(jobsTableHeader);
      showLoginRegister();
    } else if (e.target.classList.contains("editButton")) {
      message.textContent = "";
      showAddEdit(e.target.dataset.id);
    } else if (e.target.classList.contains("deleteButton")) {
      // DELETE flow
      enableInput(false);
      const jobId = e.target.dataset.id;
      try {
        const response = await fetch(`/api/v1/jobs/${jobId}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json().catch(() => ({}));
        if (response.status === 200) {
          message.textContent = data.msg || "The entry was deleted.";
          await showJobs(); // refresh the table
        } else {
          message.textContent = data.msg || "Delete failed.";
        }
      } catch (err) {
        console.error(err);
        message.textContent = "A communication error occurred.";
      }
      enableInput(true);
    }
  });
};

export const showJobs = async () => {
  try {
    enableInput(false);
    const response = await fetch("/api/v1/jobs", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    const data = await response.json();

    const children = [jobsTableHeader];
    if (response.status === 200) {
      if (data.count > 0) {
        for (const job of data.jobs) {
          const tr = document.createElement("tr");
          tr.innerHTML = `
            <td>${job.company}</td>
            <td>${job.position}</td>
            <td>${job.status}</td>
            <td><button type="button" class="editButton" data-id="${job._id}">edit</button></td>
            <td><button type="button" class="deleteButton" data-id="${job._id}">delete</button></td>
          `;
          children.push(tr);
        }
      }
      jobsTable.replaceChildren(...children);
    } else {
      message.textContent = data.msg;
    }
  } catch (err) {
    console.error(err);
    message.textContent = "A communication error occurred.";
  }
  enableInput(true);
  setDiv(jobsDiv);
};
