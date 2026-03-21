

// Update time every second in heading (keeping original feature)
function updateTitle() {
    const heading = document.getElementById("heading");
    // If heading doesn't exist (we removed it in HTML), we create a dynamic one
    let timeHeading = document.querySelector('.time-heading');
    if (!timeHeading) {
        timeHeading = document.createElement('h2');
        timeHeading.className = 'time-heading';
        timeHeading.style.textAlign = 'center';
        timeHeading.style.margin = '10px 0';
        timeHeading.style.color = '#b33f1d';
        document.querySelector('.container')?.prepend(timeHeading);
    }
    const now = new Date();
    timeHeading.innerText = `POLLO TIME: ${now.toLocaleTimeString()}`;
}
setInterval(updateTitle, 1000);

// Theme toggle functionality
const themeButton = document.getElementById("themeToggle");

themeButton.addEventListener("click", function() {
    document.body.classList.toggle("dark-mode");
    localStorage.setItem("theme", document.body.classList.contains("dark-mode") ? "dark" : "light");
    // Update button text
    this.textContent = document.body.classList.contains("dark-mode") ? "DAY MODE" : "NIGHT MODE";
});

// Apply saved theme on page load
if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark-mode");
    themeButton.textContent = "DAY MODE";
} else {
    themeButton.textContent = "NIGHT MODE";
}

// Add task functionality
document.getElementById("addTask").addEventListener("click", function() {
    const taskInput = document.getElementById("taskInput");
    const taskText = taskInput.value.trim();

    if (taskText === "") {
        showModalMessage("Please enter a task, amigo!");
        return;
    }

    const taskList = document.getElementById("taskList");
    const newTask = document.createElement("li");
    newTask.innerHTML = `${taskText} <button class="removeTask">✖ DONE</button>`;
    taskList.appendChild(newTask);
    taskInput.value = "";
    showModalMessage("Task added to pollo list!");
});

// Remove task functionality (event delegation)
document.getElementById("taskList").addEventListener("click", function(event) {
    if (event.target.classList.contains("removeTask")) {
        const taskItem = event.target.parentElement;
        taskItem.remove();
        showModalMessage("Task removed · Buen trabajo!");
    }
});

// Contact form submission
document.getElementById("contactForm").addEventListener("submit", function(event) {
    event.preventDefault();
    const email = document.getElementById("email").value.trim();
    
    if (email === "") {
        showModalMessage("Please enter an email address!");
    } else if (!email.includes("@") || !email.includes(".")) {
        showModalMessage(" Invalid email format, señor!");
    } else {
        showModalMessage("Form Submitted Successfully! Gracias.");
        document.getElementById("email").value = ""; // Clear email field
    }
});

// Modal functionality
const modal = document.getElementById("modal");
const modalMessage = document.getElementById("modalMessage");
const closeModal = document.getElementById("closeModal");

function showModalMessage(message) {
    modalMessage.innerText = message;
    modal.style.display = "block";
    
    // Auto-hide after 2.5 seconds
    setTimeout(() => {
        modal.style.display = "none";
    }, 2500);
}

closeModal.addEventListener("click", function() {
    modal.style.display = "none";
});

window.addEventListener("click", function(event) {
    if (event.target === modal) {
        modal.style.display = "none";
    }
});

// KEYBOARD SHORTCUTS
document.addEventListener("keydown", function(event) {
    // Toggle blue background with 'B' key
    if (event.key.toLowerCase() === 'b') {
        // Check if background is currently blue (inline style)
        const isBlue = document.body.style.backgroundColor === "blue" || 
                       document.body.style.backgroundColor === "rgb(0, 0, 255)";
        
        if (isBlue) {
            // Reset to theme default
            document.body.style.backgroundColor = "";
            document.body.style.background = "";
            showModalMessage("Background restored to theme!");
        } else {
            // Set to blue
            document.body.style.backgroundColor = "blue";
            document.body.style.background = "blue";
            showModalMessage("Blue background activated! Press B again to reset");
        }
    }
    
    // Reset with 'R' key - reset to current theme
    if (event.key.toLowerCase() === 'r') {
        // Clear any inline background styles
        document.body.style.backgroundColor = "";
        document.body.style.background = "";
        
        // Force reflow to ensure theme applies
        void document.body.offsetHeight;
        
        const theme = document.body.classList.contains("dark-mode") ? "dark" : "light";
        showModalMessage(`Reset to ${theme} mode theme!`);
    }
});

// Smooth scroll for navigation links
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', function(e) {
        e.preventDefault();
        const targetId = this.getAttribute('href').substring(1);
        const targetElement = document.getElementById(targetId);
        if (targetElement) {
            targetElement.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// Add a little pollo greeting on load
window.addEventListener('load', function() {
    setTimeout(() => {
        showModalMessage("Welcome to Los Pollos Hermanos!");
    }, 500);
});