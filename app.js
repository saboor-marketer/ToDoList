// DOM Elements
const taskForm = document.getElementById('task-form');
const taskTitle = document.getElementById('task-title');
const taskDescription = document.getElementById('task-description');
const taskList = document.getElementById('task-list');

// Array to store tasks
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

// Initialize the app
function init() {
    renderTasks();
    setupEventListeners();
}

// Set up event listeners
function setupEventListeners() {
    // Add new task
    taskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        addTask(taskTitle.value, taskDescription.value);
        taskForm.reset();
    });

    // Event delegation for task actions
    taskList.addEventListener('click', (e) => {
        const target = e.target;
        const taskItem = target.closest('.task-item');
        
        if (!taskItem) return;
        
        const taskId = parseInt(taskItem.dataset.id);
        
        // Complete task
        if (target.classList.contains('complete-btn')) {
            toggleTaskComplete(taskId);
        }
        
        // Edit task
        if (target.classList.contains('edit-btn')) {
            editTask(taskId);
            return;
        }
        
        // Delete task
        if (target.classList.contains('delete-btn')) {
            if (confirm('Are you sure you want to delete this task?')) {
                deleteTask(taskId);
            }
            return;
        }
    });
}

// Add a new task
function addTask(title, description) {
    if (!title.trim()) return;
    
    const newTask = {
        id: Date.now(),
        title: title.trim(),
        description: description.trim(),
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    tasks.push(newTask);
    saveTasks();
    renderTasks();
    showMessage('Task added successfully!');
}

// Toggle task completion status
function toggleTaskComplete(taskId) {
    tasks = tasks.map(task => 
        task.id === taskId ? { ...task, completed: !task.completed } : task
    );
    saveTasks();
    renderTasks();
    const task = tasks.find(t => t.id === taskId);
    showMessage(`Task marked as ${task.completed ? 'completed' : 'incomplete'}!`);
}

// Delete a task
function deleteTask(taskId) {
    tasks = tasks.filter(task => task.id !== taskId);
    saveTasks();
    renderTasks();
    showMessage('Task deleted successfully!');
}

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Render all tasks
function renderTasks() {
    if (tasks.length === 0) {
        taskList.innerHTML = '<p class="no-tasks">No tasks yet. Add one above!</p>';
        return;
    }
    
    taskList.innerHTML = tasks.map(task => `
        <li class="task-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
            <div class="task-content">
                <h3 class="task-title">${escapeHtml(task.title)}</h3>
                ${task.description ? `<p class="task-description">${escapeHtml(task.description)}</p>` : ''}
            </div>
            <div class="task-actions">
                <button class="complete-btn" aria-label="Mark as ${task.completed ? 'incomplete' : 'complete'}">
                    ${task.completed ? 'Undo' : 'Complete'}
                </button>
                <button class="edit-btn" aria-label="Edit task">Edit</button>
                <button class="delete-btn" aria-label="Delete task">Delete</button>
            </div>
        </li>
    `).join('');
}

// Edit a task
function editTask(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    const taskItem = document.querySelector(`.task-item[data-id="${taskId}"]`);
    if (!taskItem) return;

    const taskContent = taskItem.querySelector('.task-content');
    if (!taskContent) return;

    // Create edit form
    const editForm = document.createElement('form');
    editForm.className = 'edit-form';
    editForm.innerHTML = `
        <input type="text" class="edit-title" value="${escapeHtml(task.title)}" required>
        <textarea class="edit-description">${escapeHtml(task.description || '')}</textarea>
        <div class="form-actions">
            <button type="submit" class="save-btn">Save</button>
            <button type="button" class="cancel-btn">Cancel</button>
        </div>
    `;

    // Save the original content for cancel
    const originalContent = taskContent.innerHTML;
    
    // Replace content with edit form
    taskContent.innerHTML = '';
    taskContent.appendChild(editForm);
    
    // Focus on the title field
    const titleInput = editForm.querySelector('.edit-title');
    titleInput.focus();
    titleInput.select();

    // Handle form submission
    editForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const newTitle = titleInput.value.trim();
        const newDescription = editForm.querySelector('.edit-description').value.trim();
        
        if (newTitle) {
            task.title = newTitle;
            task.description = newDescription;
            saveTasks();
            renderTasks();
            showMessage('Task updated successfully!');
        }
    });

    // Handle cancel
    const cancelBtn = editForm.querySelector('.cancel-btn');
    cancelBtn.addEventListener('click', () => {
        taskContent.innerHTML = originalContent;
    });
}

// Show a temporary message to the user
function showMessage(message, isError = false) {
    const messageElement = document.createElement('div');
    messageElement.className = `message ${isError ? 'error' : ''}`;
    messageElement.textContent = message;
    
    document.body.appendChild(messageElement);
    
    // Remove the message after animation completes
    setTimeout(() => {
        messageElement.remove();
    }, 2000);
}

// Helper function to escape HTML
function escapeHtml(unsafe) {
    if (!unsafe) return '';
    return unsafe
        .toString()
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// Initialize the app when the DOM is fully loaded
document.addEventListener('DOMContentLoaded', init);
