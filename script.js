const input = document.querySelector('.new-todo');
const list = document.querySelector('.todo-list');
const count = document.querySelector('.todo-count');
const filters = document.querySelectorAll('.filters button');
const clearBtn = document.querySelector('.clear-completed');
const footer = document.querySelector('.footer');
const toggleAllLabel = document.querySelector('.toggle-all-label');
const toggleAllCheckbox = document.getElementById('toggle-all');


let todos = JSON.parse(localStorage.getItem('todos-data')) || [];
let filter = 'all';
let editingIndex = null;
let focusIndex = null;


function saveToLocal() {
    localStorage.setItem('todos-data', JSON.stringify(todos));
}

function render() {
    
    saveToLocal();

    const filtered = todos.filter(t => {
        if (filter === 'active') return !t.done;
        if (filter === 'completed') return t.done;
        return true;
    });

    list.innerHTML = '';

    filtered.forEach((todo, index) => {
        const li = document.createElement('li');
        if (todo.done) li.classList.add('completed');
        if (index === editingIndex) li.classList.add('editing');
        if (index === focusIndex && editingIndex === null) li.classList.add('focused');

        const check = document.createElement('span');
        check.className = todo.done ? 'check done' : 'check';
        check.onclick = e => {
            e.stopPropagation();
            if (editingIndex !== null) finishEdit(editingIndex);
            focusIndex = index;
            todo.done = !todo.done;
            render();
        };

        const label = document.createElement('label');
        label.textContent = todo.text;

        const del = document.createElement('span');
        del.className = 'delete';
        del.textContent = '×';
        del.onclick = e => {
            e.stopPropagation();
            if (editingIndex !== null) finishEdit(editingIndex);
            focusIndex = null; 
            todos = todos.filter(t => t !== todo);
            render();
        };

        const edit = document.createElement('input');
        edit.className = 'edit';
        edit.value = todo.text;
        edit.onblur = () => finishEdit(index);
        edit.onkeyup = e => {
            if (e.key === 'Enter') edit.blur();
            if (e.key === 'Escape') {
                editingIndex = null;
                render();
            }
        };

        const content = document.createElement('div');
        content.className = 'todo-content';
        content.append(label, del, edit);

        li.append(check, content);
        list.appendChild(li);
    });

    const remaining = todos.filter(t => !t.done).length;
    const allDone = todos.length && remaining === 0;

    toggleAllCheckbox.checked = allDone;
    toggleAllLabel.classList.toggle('all-done', allDone);

    count.textContent = `${remaining} items left`;
    footer.style.display = todos.length ? 'flex' : 'none';
    clearBtn.style.display = todos.some(t => t.done) ? 'block' : 'none';
    toggleAllLabel.style.visibility = todos.length ? 'visible' : 'hidden';
}

function finishEdit(index) {
    const li = list.children[index];
    const editInput = li.querySelector('.edit');
    const val = editInput.value.trim();

    if (val) {
        todos[index].text = val;
    } else {
        todos.splice(index, 1);
    }

    editingIndex = null;
    focusIndex = null;
    render();
}



input.addEventListener('keyup', e => {
    if (e.key === 'Enter' && input.value.trim()) {
        todos.unshift({ text: input.value.trim(), done: false });
        input.value = '';
        focusIndex = null;
        editingIndex = null;
        render();
    }
});

input.addEventListener('focus', () => {
    focusIndex = null;
    editingIndex = null;
    render();
});

list.addEventListener('dblclick', e => {
    const li = e.target.closest('li');
    if (!li) return;
    if (e.target.classList.contains('check') || e.target.classList.contains('delete')) return;
    editingIndex = [...list.children].indexOf(li);
    focusIndex = null;
    render();
    const edit = li.querySelector('.edit');
    edit.focus();
    edit.select();
});

toggleAllLabel.onclick = () => {
    if (editingIndex !== null) finishEdit(editingIndex);
    const allDone = todos.every(t => t.done);
    todos.forEach(t => t.done = !allDone);
    focusIndex = null;
    editingIndex = null;
    render();
};

filters.forEach(btn => {
    btn.onclick = () => {
        if (editingIndex !== null) finishEdit(editingIndex);
        filters.forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        filter = btn.dataset.filter;
        focusIndex = null;
        editingIndex = null;
        render();
    };
});

clearBtn.onclick = () => {
    if (editingIndex !== null) finishEdit(editingIndex);
    todos = todos.filter(t => !t.done);
    focusIndex = null;
    editingIndex = null;
    render();
};

document.body.addEventListener('click', e => {
    if (e.target.closest('.todo-app')) return;
    focusIndex = null;
    editingIndex = null;
    render();
});


render();