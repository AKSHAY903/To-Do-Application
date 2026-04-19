/**
 * SELECT ELEMENTS
 */
const inputTask = document.getElementById("inputTask");
const addBtn = document.getElementById("addBtn");
const clrBtn = document.getElementById("clrBtn");
const totalCnt = document.getElementById("totalCnt");
const cmpTask = document.getElementById("cmpTask");
const pndTask = document.getElementById("pndTask");
const taskList = document.getElementById("taskList");
const searchBar = document.getElementById("searchBar");
const lighDarkBtn = document.getElementById("theme-toggle");

/**
 * INITIAL STATE
 */
let total = 0;
let cmp = 0;
let pend = 0;

// RUN ON START: Load saved tasks from browser memory
window.onload = loadTasks;

/**
 * CORE LOGIC: UI & STORAGE UPDATES
 */
function updateDisplayAndStorage() {
    // 1. Update the HTML counters
    totalCnt.innerHTML = total;
    cmpTask.innerHTML = cmp;
    pndTask.innerHTML = pend;

    // 2. Prepare an array of task objects to save
    const tasks = [];
    document.querySelectorAll("#taskList li").forEach(li => {
        tasks.push({
            text: li.querySelector("span").textContent,
            isDone: li.classList.contains("done")
        });
    });

    // 3. Save to LocalStorage as a String
    localStorage.setItem("myTodoTasks", JSON.stringify(tasks));
}

/**
 * TASK CREATION LOGIC
 */
function addTask() {
    const taskValue = inputTask.value.trim();
    
    if (taskValue === "") {
        alert("Please enter a task!");
        return;
    }

    createTaskElement(taskValue, false);
    inputTask.value = ""; // Clear input after adding
}

/**
 * HELPER: Build the List Item Element
 * This is used by both addTask() and loadTasks()
 */
function createTaskElement(text, isDone) {
    const li = document.createElement("li");
    const span = document.createElement("span");
    span.textContent = text;
    
    // Apply styling if the task is already completed (from storage)
    if (isDone) {
        li.classList.add("done");
        span.style.textDecoration = "line-through";
        cmp++;
    } else {
        pend++;
    }
    total++;

    li.appendChild(span);

    // 1. Delete Button Logic
    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", function(event) {
        event.stopPropagation(); // 🛑 FIX: Prevents the click from bubbling to the 'li'
        
        // Decrement the correct counter based on task state
        if (li.classList.contains("done")) {
            cmp--;
        } else {
            pend--;
        }
        total--;
        
        li.remove();
        updateDisplayAndStorage();
    });
    
    // 2. Toggle Complete Logic
    li.addEventListener("click", function() {
        if (li.classList.contains("done")) {
            li.classList.remove("done");
            span.style.textDecoration = "";
            cmp--;
            pend++;
        } else {
            li.classList.add("done");
            span.style.textDecoration = "line-through";
            cmp++;
            pend--;
        }
        updateDisplayAndStorage();
    });

    li.appendChild(deleteBtn);
    taskList.appendChild(li);
    
    // Update display after element is added
    updateDisplayAndStorage();
}

/**
 * LOAD DATA FROM LOCAL STORAGE
 */
function loadTasks() {
    const savedData = localStorage.getItem("myTodoTasks");
    if (savedData) {
        const tasks = JSON.parse(savedData); // Convert string back to array
        tasks.forEach(task => {
            createTaskElement(task.text, task.isDone);
        });
    }
}

/**
 * SEARCH FUNCTIONALITY
 */
searchBar.addEventListener("input", function() {
    const filter = searchBar.value.toLowerCase();
    const tasks = taskList.getElementsByTagName("li");
    const noTaskFound = document.getElementById("noTaskFound");
    let hasMatch = false;

    Array.from(tasks).forEach(function(li) {
        const taskText = li.querySelector("span").textContent.toLowerCase();
        
        if (taskText.includes(filter)) {
            li.style.display = "flex"; 
            hasMatch = true;
        } else {
            li.style.display = "none";
        }
    });

    // Show "No Results" message if search fails
    if (noTaskFound) {
        noTaskFound.style.display = hasMatch || filter === "" ? "none" : "block";
    }
});

/**
 * THEME TOGGLE (Dark/Light)
 */
lighDarkBtn.addEventListener("click", function() {
    const sunIcon = document.querySelector(".sun-icon");
    const moonIcon = document.querySelector(".moon-icon");

    document.body.classList.toggle("dark-mode");

    const isDarkMode = document.body.classList.contains("dark-mode");
    
    // Switch Icons
    sunIcon.style.display = isDarkMode ? "none" : "block";
    moonIcon.style.display = isDarkMode ? "block" : "none";
});

/**
 * GLOBAL EVENT LISTENERS
 */
addBtn.addEventListener("click", addTask);

inputTask.addEventListener("keydown", (e) => {
    if (e.key === "Enter") addTask();
});

clrBtn.addEventListener("click", () => {
    if (confirm("Are you sure you want to clear all tasks?")) {
        taskList.innerHTML = "";
        total = 0; cmp = 0; pend = 0;
        localStorage.removeItem("myTodoTasks");
        updateDisplayAndStorage();
    }
});
