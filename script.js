// Initialize data from localStorage
let projects = JSON.parse(localStorage.getItem("projects")) || [];
let teams = JSON.parse(localStorage.getItem("teams")) || [
    { id: 1, name: "Frontend Team", members: ["John", "Sarah", "Mike"] },
    { id: 2, name: "Backend Team", members: ["Alice", "Bob", "Emma"] }
];
let allTasks = JSON.parse(localStorage.getItem("allTasks")) || [];

// DOM Elements
const addProjectBtn = document.getElementById("addProjectBtn");
const addProjectBtn2 = document.getElementById("addProjectBtn2");
const addTaskBtn = document.getElementById("addTaskBtn");
const addTeamBtn = document.getElementById("addTeamBtn");
const projectModal = document.getElementById("projectModal");
const closeModal = document.getElementById("closeModal");
const saveProject = document.getElementById("saveProject");
const projectList = document.getElementById("projectList");
const allProjectList = document.getElementById("allProjectList");
const searchProject = document.getElementById("searchProject");
const searchProject2 = document.getElementById("searchProject2");
const filterStatus = document.getElementById("filterStatus");
const filterStatus2 = document.getElementById("filterStatus2");
const toast = document.getElementById("toast");

const totalProjects = document.getElementById("totalProjects");
const completedProjects = document.getElementById("completedProjects");
const pendingProjects = document.getElementById("pendingProjects");

// Sidebar navigation
const menuItems = document.querySelectorAll(".sidebar ul li");
const sections = document.querySelectorAll(".section");

menuItems.forEach((item, index) => {
    item.addEventListener("click", () => {
        // Update active menu item
        menuItems.forEach(m => m.classList.remove("active"));
        item.classList.add("active");
        
        // Show corresponding section
        const sectionNames = ["dashboard", "projects", "tasks", "teams", "reports"];
        sections.forEach(s => s.classList.remove("active"));
        document.getElementById(`${sectionNames[index]}-section`).classList.add("active");
        
        // Refresh the section data
        if (sectionNames[index] === "projects") {
            updateAllProjectsUI();
        } else if (sectionNames[index] === "tasks") {
            updateAllTasksUI();
        } else if (sectionNames[index] === "teams") {
            updateTeamsUI();
        } else if (sectionNames[index] === "reports") {
            updateReports();
        }
    });
});

// Modal handlers
addProjectBtn.onclick = () => projectModal.style.display = "flex";
addProjectBtn2.onclick = () => projectModal.style.display = "flex";
closeModal.onclick = () => projectModal.style.display = "none";

function showToast(msg) {
    toast.textContent = msg;
    toast.style.display = "block";
    setTimeout(() => toast.style.display = "none", 2000);
}

function saveToLocal() {
    localStorage.setItem("projects", JSON.stringify(projects));
    localStorage.setItem("teams", JSON.stringify(teams));
    localStorage.setItem("allTasks", JSON.stringify(allTasks));
}

// Save Project
saveProject.onclick = () => {
    const name = document.getElementById("projectName").value;
    const deadline = document.getElementById("projectDeadline").value;

    if (!name) return alert("Enter project name");

    const newProject = {
        id: Date.now(),
        name,
        deadline,
        tasks: []
    };
    
    projects.push(newProject);
    saveToLocal();
    updateUI();
    updateAllProjectsUI();
    projectModal.style.display = "none";
    
    // Clear form
    document.getElementById("projectName").value = "";
    document.getElementById("projectDeadline").value = "";
    
    showToast("Project Added");
};

// Delete Project
function deleteProject(id) {
    projects = projects.filter(p => p.id !== id);
    saveToLocal();
    updateUI();
    updateAllProjectsUI();
    showToast("Project Deleted");
}

// Add Task to Project
function addTask(id) {
    const taskName = prompt("Enter Task Name:");
    if (!taskName) return;

    const project = projects.find(p => p.id === id);
    project.tasks.push({ name: taskName, done: false });
    saveToLocal();
    updateUI();
    updateAllProjectsUI();
}

// Toggle Task
function toggleTask(projectId, taskIndex) {
    const project = projects.find(p => p.id === projectId);
    project.tasks[taskIndex].done = !project.tasks[taskIndex].done;
    saveToLocal();
    updateUI();
    updateAllProjectsUI();
    updateAllTasksUI();
}

// Calculate Progress
function calculateProgress(tasks) {
    if (tasks.length === 0) return 0;
    const completed = tasks.filter(t => t.done).length;
    return Math.round((completed / tasks.length) * 100);
}

// Update Dashboard UI
function updateUI() {
    projectList.innerHTML = "";
    let completedCount = 0;

    const search = searchProject.value.toLowerCase();
    const filter = filterStatus.value;

    projects.forEach(p => {
        const progress = calculateProgress(p.tasks);
        const status = progress === 100 ? "Completed" : "Pending";

        if (
            (search && !p.name.toLowerCase().includes(search)) ||
            (filter !== "All" && filter !== status)
        ) return;

        if (status === "Completed") completedCount++;

        const card = document.createElement("div");
        card.className = "project-card";
        card.innerHTML = `
            <h4>${p.name}</h4>
            <small>Deadline: ${p.deadline || "Not set"}</small>
            <p>Status: ${status}</p>
            <div class="progress-bar">
                <div class="progress" style="width:${progress}%"></div>
            </div>
            <p>${progress}% Completed</p>
            <button class="task-btn" onclick="addTask(${p.id})">+ Task</button>
            <button class="delete-btn" onclick="deleteProject(${p.id})">Delete</button>
            <div>
                ${p.tasks.map((t, i) =>
                    `<div>
                        <input type="checkbox" ${t.done ? "checked" : ""} 
                        onclick="toggleTask(${p.id},${i})"> ${t.name}
                    </div>`
                ).join("")}
            </div>
        `;
        projectList.appendChild(card);
    });

    totalProjects.textContent = projects.length;
    completedProjects.textContent = completedCount;
    pendingProjects.textContent = projects.length - completedCount;

    updateChart(completedCount);
}

// Update All Projects UI
function updateAllProjectsUI() {
    allProjectList.innerHTML = "";

    const search = searchProject2.value.toLowerCase();
    const filter = filterStatus2.value;

    projects.forEach(p => {
        const progress = calculateProgress(p.tasks);
        const status = progress === 100 ? "Completed" : "Pending";

        if (
            (search && !p.name.toLowerCase().includes(search)) ||
            (filter !== "All" && filter !== status)
        ) return;

        const card = document.createElement("div");
        card.className = "project-card";
        card.innerHTML = `
            <h4>${p.name}</h4>
            <small>Deadline: ${p.deadline || "Not set"}</small>
            <p>Status: ${status}</p>
            <div class="progress-bar">
                <div class="progress" style="width:${progress}%"></div>
            </div>
            <p>${progress}% Completed (${p.tasks.length} tasks)</p>
        `;
        allProjectList.appendChild(card);
    });
}

// Update All Tasks UI
function updateAllTasksUI() {
    const allTasksList = document.getElementById("allTasksList");
    const searchTask = document.getElementById("searchTask").value.toLowerCase();
    const filterTaskStatus = document.getElementById("filterTaskStatus").value;
    
    allTasksList.innerHTML = "";

    // Collect all tasks from projects
    let collectedTasks = [];
    projects.forEach(p => {
        p.tasks.forEach((t, i) => {
            collectedTasks.push({
                ...t,
                projectName: p.name,
                projectId: p.id,
                taskIndex: i
            });
        });
    });

    collectedTasks.forEach(t => {
        const status = t.done ? "Completed" : "Pending";
        
        if (
            (searchTask && !t.name.toLowerCase().includes(searchTask)) ||
            (filterTaskStatus !== "All" && filterTaskStatus !== status)
        ) return;

        const taskItem = document.createElement("div");
        taskItem.className = `task-item ${t.done ? "completed" : ""}`;
        taskItem.innerHTML = `
            <div class="task-info">
                <input type="checkbox" ${t.done ? "checked" : ""} 
                onchange="toggleTask(${t.projectId}, ${t.taskIndex})">
                <div>
                    <span class="task-name">${t.name}</span>
                    <small style="color: #666;"> - ${t.projectName}</small>
                </div>
            </div>
            <span class="${t.done ? "positive" : "negative"}">${status}</span>
        `;
        allTasksList.appendChild(taskItem);
    });
    
    if (collectedTasks.length === 0) {
        allTasksList.innerHTML = "<p>No tasks found. Add tasks to your projects.</p>";
    }
}

// Add Task Button
addTaskBtn.onclick = () => {
    if (projects.length === 0) {
        alert("Please create a project first!");
        return;
    }
    const projectId = prompt("Enter Project ID to add task to (or click Cancel to see all projects):");
    if (!projectId) return;
    
    const project = projects.find(p => p.id === parseInt(projectId));
    if (!project) {
        alert("Project not found!");
        return;
    }
    
    const taskName = prompt(`Add task to "${project.name}":`);
    if (taskName) {
        project.tasks.push({ name: taskName, done: false });
        saveToLocal();
        updateUI();
        updateAllTasksUI();
        showToast("Task Added");
    }
};

// Update Teams UI
function updateTeamsUI() {
    const teamsList = document.getElementById("teamsList");
    const searchTeam = document.getElementById("searchTeam").value.toLowerCase();
    
    teamsList.innerHTML = "";

    teams.forEach(team => {
        if (searchTeam && !team.name.toLowerCase().includes(searchTeam)) return;

        const teamCard = document.createElement("div");
        teamCard.className = "team-card";
        teamCard.innerHTML = `
            <h3>${team.name}</h3>
            <p>Members: ${team.members.length}</p>
            <div class="team-members">
                ${team.members.map(m => `<span class="member-badge">${m}</span>`).join("")}
            </div>
            <button class="task-btn" onclick="addMemberToTeam(${team.id})">+ Member</button>
            <button class="delete-btn" onclick="deleteTeam(${team.id})">Delete</button>
        `;
        teamsList.appendChild(teamCard);
    });
    
    if (teams.length === 0) {
        teamsList.innerHTML = "<p>No teams found. Click 'Add Team' to create one.</p>";
    }
}

// Add Team Button
addTeamBtn.onclick = () => {
    const teamName = prompt("Enter Team Name:");
    if (teamName) {
        const newTeam = {
            id: Date.now(),
            name: teamName,
            members: []
        };
        teams.push(newTeam);
        saveToLocal();
        updateTeamsUI();
        showToast("Team Added");
    }
};

// Add Member to Team
function addMemberToTeam(teamId) {
    const memberName = prompt("Enter Member Name:");
    if (memberName) {
        const team = teams.find(t => t.id === teamId);
        team.members.push(memberName);
        saveToLocal();
        updateTeamsUI();
        showToast("Member Added");
    }
}

// Delete Team
function deleteTeam(teamId) {
    if (confirm("Are you sure you want to delete this team?")) {
        teams = teams.filter(t => t.id !== teamId);
        saveToLocal();
        updateTeamsUI();
        showToast("Team Deleted");
    }
}

// Update Reports
function updateReports() {
    // Project Completion Chart
    const completedCount = projects.filter(p => calculateProgress(p.tasks) === 100).length;
    const pendingCount = projects.length - completedCount;
    
    if (window.completionChart) window.completionChart.destroy();
    const ctx1 = document.getElementById("completionChart").getContext("2d");
    window.completionChart = new Chart(ctx1, {
        type: "doughnut",
        data: {
            labels: ["Completed", "Pending"],
            datasets: [{
                data: [completedCount, pendingCount],
                backgroundColor: ["#10b981", "#ef4444"]
            }]
        }
    });
    
    // Task Distribution Chart
    let totalTasks = 0;
    let completedTasks = 0;
    projects.forEach(p => {
        totalTasks += p.tasks.length;
        completedTasks += p.tasks.filter(t => t.done).length;
    });
    const pendingTasks = totalTasks - completedTasks;
    
    if (window.taskChart) window.taskChart.destroy();
    const ctx2 = document.getElementById("taskChart").getContext("2d");
    window.taskChart = new Chart(ctx2, {
        type: "pie",
        data: {
            labels: ["Completed Tasks", "Pending Tasks"],
            datasets: [{
                data: [completedTasks, pendingTasks],
                backgroundColor: ["#3b82f6", "#f59e0b"]
            }]
        }
    });
    
    // Timeline Analysis (Mock data)
    if (window.timelineChart) window.timelineChart.destroy();
    const ctx3 = document.getElementById("timelineChart").getContext("2d");
    window.timelineChart = new Chart(ctx3, {
        type: "bar",
        data: {
            labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
            datasets: [{
                label: "Tasks Completed",
                data: [5, 12, 8, 15],
                backgroundColor: "#3b82f6"
            }]
        },
        options: {
            scales: {
                y: { beginAtZero: true }
            }
        }
    });
    
    // Team Performance (Mock data)
    if (window.performanceChart) window.performanceChart.destroy();
    const ctx4 = document.getElementById("performanceChart").getContext("2d");
    window.performanceChart = new Chart(ctx4, {
        type: "bar",
        data: {
            labels: teams.map(t => t.name),
            datasets: [{
                label: "Team Size",
                data: teams.map(t => t.members.length),
                backgroundColor: ["#10b981", "#3b82f6", "#f59e0b", "#ef4444"]
            }]
        },
        options: {
            scales: {
                y: { beginAtZero: true }
            }
        }
    });
}

// Update Chart
function updateChart(completedCount) {
    if (window.myChart) window.myChart.destroy();

    const ctx = document.getElementById("projectChart");

    window.myChart = new Chart(ctx, {
        type: "doughnut",
        data: {
            labels: ["Completed", "Pending"],
            datasets: [{
                data: [completedCount, projects.length - completedCount],
                backgroundColor: ["#10b981", "#ef4444"]
            }]
        }
    });
}

// Event Listeners
searchProject.oninput = updateUI;
filterStatus.onchange = updateUI;
searchProject2.oninput = updateAllProjectsUI;
filterStatus2.onchange = updateAllProjectsUI;
document.getElementById("searchTask").oninput = updateAllTasksUI;
document.getElementById("filterTaskStatus").onchange = updateAllTasksUI;
document.getElementById("searchTeam").oninput = updateTeamsUI;

document.getElementById("toggleTheme").onclick = () => {
    document.body.classList.toggle("dark");
};

// Initialize
updateUI();
