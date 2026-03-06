class TodoApp {
    constructor() {
        this.todos = JSON.parse(localStorage.getItem('tasks')) || [];
        this.filter = 'all';
        
        // DOM Elements
        this.form = document.getElementById('todo-form');
        this.input = document.getElementById('todo-input');
        this.list = document.getElementById('todo-list');
        this.itemsLeft = document.getElementById('items-left');
        this.clearBtn = document.getElementById('clear-completed');
        
        this.init();
    }

    init() {
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        this.clearBtn.addEventListener('click', () => this.clearCompleted());
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.setFilter(e));
        });
        
        document.getElementById('date-display').innerText = new Date().toLocaleDateString('en-US', { 
            weekday: 'long', month: 'long', day: 'numeric' 
        });

        this.render();
    }

    handleSubmit(e) {
        e.preventDefault();
        const text = this.input.value.trim();
        if (!text) return;

        const newTodo = {
            id: Date.now(),
            text,
            completed: false
        };

        this.todos.push(newTodo);
        this.saveAndRender();
        this.input.value = '';
    }

    toggleTodo(id) {
        this.todos = this.todos.map(todo => 
            todo.id === id ? { ...todo, completed: !todo.completed } : todo
        );
        this.saveAndRender();
    }

    deleteTodo(id) {
        this.todos = this.todos.filter(todo => todo.id !== id);
        this.saveAndRender();
    }

    clearCompleted() {
        this.todos = this.todos.filter(todo => !todo.completed);
        this.saveAndRender();
    }

    setFilter(e) {
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        this.filter = e.target.dataset.filter;
        this.render();
    }

    saveAndRender() {
        localStorage.setItem('tasks', JSON.stringify(this.todos));
        this.render();
    }

    render() {
        let filteredTodos = this.todos;
        if (this.filter === 'active') filteredTodos = this.todos.filter(t => !t.completed);
        if (this.filter === 'completed') filteredTodos = this.todos.filter(t => t.completed);

        this.list.innerHTML = '';
        
        filteredTodos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            li.innerHTML = `
                <input type="checkbox" ${todo.completed ? 'checked' : ''}>
                <span>${this.escapeHtml(todo.text)}</span>
                <button class="delete-btn">&times;</button>
            `;

            li.querySelector('input').addEventListener('change', () => this.toggleTodo(todo.id));
            li.querySelector('span').addEventListener('click', () => this.toggleTodo(todo.id));
            li.querySelector('.delete-btn').addEventListener('click', () => this.deleteTodo(todo.id));

            this.list.appendChild(li);
        });

        const activeCount = this.todos.filter(t => !t.completed).length;
        this.itemsLeft.innerText = `${activeCount} item${activeCount !== 1 ? 's' : ''} left`;
        
        document.getElementById('empty-state').classList.toggle('hidden', filteredTodos.length > 0);
    }

    // Security: Prevent XSS attacks
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Start the app
new TodoApp();