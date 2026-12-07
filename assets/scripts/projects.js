const projectGrid = document.getElementById("project-grid");
const template = document.getElementById("project-card-template");

async function fetchProjectData() {
    const response = await fetch("/assets/data/projects.json");
    if (!response.ok) throw new Error(`Failed to load projects: ${response.status}`);
    return response.json();
}

function createProjectCard(project) {
    const fragment = template.content.cloneNode(true);
    const card = fragment.firstElementChild;
    const projectImage = card.querySelector(".project-img");
    const projectTitle = card.querySelector(".project-title");
    const projectDescription = card.querySelector(".project-description");
    const projectButton = card.querySelector(".project-button");

    projectImage.src = project.image;
    projectTitle.textContent = project.name;
    projectDescription.textContent = project.description;
    projectButton.href = project.repo;

    projectGrid.appendChild(card);
}

function handleGridClick(event) {
    const button = event.target.closest(".expand-btn");
    if (!button) return;
    const card = button.closest(".project-card");
    
    const isExpanded = card.classList.toggle("expanded");
    button.setAttribute("aria-expanded", isExpanded);
    if (isExpanded) {
        button.textContent = "Show less…";
    } else {
        button.textContent = "Read more…";
    }
}

async function renderProjects() {
    try {
        const projects = await fetchProjectData();
        projects.forEach(createProjectCard);
    } catch (err) {
        console.error("Project load failed:", err);
        const failureMessage = document.createElement("p");
        failureMessage.textContent = "The projects could not be loaded. You can find all the projects that would have otherwise been listed here on my GitHub page linked above.";
        failureMessage.setAttribute("role", "alert");
        projectGrid.before(failureMessage);
    }
}

renderProjects();
projectGrid.addEventListener("click", handleGridClick);