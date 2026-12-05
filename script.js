
const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");

// LocalStorage key
const STORAGE_KEY = "todoTasks";

// Load saved tasks
let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

// Save tasks in browser
function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// Get local date in YYYY-MM-DD format
function getDateKey(timestamp) {
    const date = new Date(timestamp);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Format date heading
function getDateLabel(dateKey) {
    const today = getDateKey(Date.now());

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    const yesterdayKey = getDateKey(yesterday.getTime());

    if (dateKey === today) {
        return "Today";
    }

    if (dateKey === yesterdayKey) {
        return "Yesterday";
    }

    const [year, month, day] = dateKey.split("-");

    return new Date(
        Number(year),
        Number(month) - 1,
        Number(day)
    ).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

// Remove tasks older than 30 days
function removeOldTasks() {
    const thirtyDaysAgo =
        Date.now() - (30 * 24 * 60 * 60 * 1000);

    tasks = tasks.filter(task => task.createdAt >= thirtyDaysAgo);

    saveTasks();
}

// Display tasks date-wise
function displayTasks() {

    taskList.innerHTML = "";

    // Group tasks by creation date
    const groupedTasks = {};

    tasks.forEach(task => {

        const dateKey = getDateKey(task.createdAt);

        if (!groupedTasks[dateKey]) {
            groupedTasks[dateKey] = [];
        }

        groupedTasks[dateKey].push(task);

    });

    // Sort dates: newest first
    const sortedDates = Object.keys(groupedTasks).sort(
        (a, b) => b.localeCompare(a)
    );

    sortedDates.forEach(dateKey => {

        // Create date group
        const group = document.createElement("div");
        group.className = "task-group";

        const heading = document.createElement("h3");
        heading.textContent = getDateLabel(dateKey);

        group.appendChild(heading);

        // Create task list for this date
        const ul = document.createElement("ul");

        groupedTasks[dateKey].forEach(task => {

            const li = document.createElement("li");

            // Checkbox
            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.checked = task.completed;

            // Task text
            const span = document.createElement("span");
            span.textContent = task.text;

            if (task.completed) {
                span.classList.add("completed");
            }

            // Delete button
            const deleteBtn = document.createElement("button");
            deleteBtn.textContent = "Delete";

            // Update completed status
            checkbox.addEventListener("change", function () {

                task.completed = checkbox.checked;

                saveTasks();
                displayTasks();

            });

            // Delete task
            deleteBtn.addEventListener("click", function () {

                tasks = tasks.filter(item => item.id !== task.id);

                saveTasks();
                displayTasks();

            });

            li.appendChild(checkbox);
            li.appendChild(span);
            li.appendChild(deleteBtn);

            ul.appendChild(li);

        });

        group.appendChild(ul);
        taskList.appendChild(group);

    });

}

// Add new task
addTaskBtn.addEventListener("click", function () {

    const taskText = taskInput.value.trim();

    if (taskText === "") {
        alert("Please enter a task!");
        return;
    }

    const newTask = {
        id: Date.now() + Math.random(),
        text: taskText,
        completed: false,
        createdAt: Date.now()
    };

    tasks.push(newTask);

    saveTasks();

    displayTasks();

    taskInput.value = "";

});

// Initial application load
removeOldTasks();
displayTasks();
