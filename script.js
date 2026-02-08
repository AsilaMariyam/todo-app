document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const taskInput = document.getElementById('taskInput');
    const taskDate = document.getElementById('taskDate');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const taskList = document.getElementById('taskList');
    const emptyState = document.getElementById('emptyState');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const currentDateEl = document.getElementById('currentDate');

    // State
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let currentFilter = 'all';

    // Initialize
    init();

    function init() {
        // Set current date
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        currentDateEl.textContent = new Date().toLocaleDateString('en-US', options);

        // Render tasks
        renderTasks();

        // Event Listeners
        addTaskBtn.addEventListener('click', addTask);
        taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') addTask();
        });
        
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // Update active button
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                // Update filter state and render
                currentFilter = btn.dataset.filter;
                renderTasks();
            });
        });
    }

    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
        checkEmptyState();
    }

    function checkEmptyState() {
        if (tasks.filter(getFilterPredicate()).length === 0) {
            emptyState.style.display = 'block';
            emptyState.querySelector('p').textContent = getEmptyStateMessage();
        } else {
            emptyState.style.display = 'none';
        }
    }

    function getFilterPredicate() {
        return (task) => {
            if (currentFilter === 'active') return !task.completed;
            if (currentFilter === 'completed') return task.completed;
            return true;
        };
    }

    function getEmptyStateMessage() {
        if (currentFilter === 'active') return 'No active tasks. Great job!';
        if (currentFilter === 'completed') return 'No completed tasks yet.';
        return 'No tasks found. Start by adding one!';
    }

    function addTask() {
        const text = taskInput.value.trim();
        const date = taskDate.value;

        if (text === '') {
            alert('Please enter a task!');
            return;
        }

        const newTask = {
            id: Date.now(),
            text: text,
            date: date ? new Date(date).toLocaleString() : '',
            completed: false
        };

        tasks.unshift(newTask); // Add to top
        saveTasks();
        renderTasks();

        // Reset inputs
        taskInput.value = '';
        taskDate.value = '';
    }

    function deleteTask(id) {
        tasks = tasks.filter(task => task.id !== id);
        saveTasks();
        renderTasks();
    }

    function toggleComplete(id) {
        tasks = tasks.map(task => {
            if (task.id === id) {
                return { ...task, completed: !task.completed };
            }
            return task;
        });
        saveTasks();
        renderTasks();
    }

    function editTask(id) {
        const task = tasks.find(t => t.id === id);
        if (!task) return;

        // Simple prompt for now - can be enhanced with a modal later
        const newText = prompt('Edit your task:', task.text);
        if (newText !== null && newText.trim() !== '') {
            tasks = tasks.map(t => {
                if (t.id === id) {
                    return { ...t, text: newText.trim() };
                }
                return t;
            });
            saveTasks();
            renderTasks();
        }
    }

    function renderTasks() {
        taskList.innerHTML = '';
        
        const filteredTasks = tasks.filter(getFilterPredicate());

        if (filteredTasks.length === 0) {
            checkEmptyState();
            return;
        } else {
            emptyState.style.display = 'none';
        }

        filteredTasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''}`;
            li.innerHTML = `
                <div class="task-content">
                    <span class="task-text">${escapeHtml(task.text)}</span>
                    ${task.date ? `<span class="task-date"><i class="far fa-clock"></i> ${task.date}</span>` : ''}
                </div>
                <div class="task-actions">
                    <button class="action-btn complete-btn" title="${task.completed ? 'Mark Active' : 'Mark Completed'}" onclick="window.toDoApp.toggleComplete(${task.id})">
                        <i class="fas ${task.completed ? 'fa-undo' : 'fa-check'}"></i>
                    </button>
                    <button class="action-btn edit-btn" title="Edit" onclick="window.toDoApp.editTask(${task.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn delete-btn" title="Delete" onclick="window.toDoApp.deleteTask(${task.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
            taskList.appendChild(li);
        });
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Expose functions to global scope for HTML onclick handlers
    window.toDoApp = {
        deleteTask,
        toggleComplete,
        editTask
    };
});
