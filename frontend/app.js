const API_URL = '/api';

const itemInput = document.getElementById('itemInput');
const addBtn = document.getElementById('addBtn');
const itemsList = document.getElementById('itemsList');
const status = document.getElementById('status');

document.addEventListener('DOMContentLoaded', () => {
    loadItems();
});

addBtn.addEventListener('click', addItem);

itemInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addItem();
    }
});

async function loadItems() {
    try {
        showStatus('loading', 'Загрузка...');
        const response = await fetch(`${API_URL}/items`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const items = await response.json();
        renderItems(items);
        showStatus('success', `Загружено ${items.length} пунктов`);
    } catch (error) {
        console.error('Error loading items:', error);
        showStatus('error', 'Failed to load items');
    }
}

function renderItems(items) {
    itemsList.innerHTML = '';
    
    if (items.length === 0) {
        itemsList.innerHTML = '<div class="empty-message">Список пуст. Добавьте что-нибудь.</div>';
        return;
    }
    
    items.forEach(item => {
        const li = document.createElement('li');
        li.className = 'item';
        li.innerHTML = `
            <input 
                type="checkbox" 
                class="item-checkbox" 
                onchange="deleteItem(${item.id})"
            >
            <span class="item-name">${escapeHtml(item.name)}</span>
            <button class="item-delete" onclick="deleteItem(${item.id})">Удалить</button>
        `;
        itemsList.appendChild(li);
    });
}

async function addItem() {
    const name = itemInput.value.trim();
    
    if (!name) {
        showStatus('error', 'Пожалуйста введите пункт');
        return;
    }
    
    try {
        showStatus('loading', 'Добавление...');
        
        const response = await fetch(`${API_URL}/items`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ name })
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        itemInput.value = '';
        itemInput.focus();
        loadItems();
        showStatus('success', 'Пункт добавлен');
    } catch (error) {
        console.error('Error adding item:', error);
        showStatus('error', 'Failed to add item');
    }
}

async function deleteItem(id) {
    try {
        showStatus('loading', 'Updating...');
        
        const response = await fetch(`${API_URL}/items/${id}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        loadItems();
        showStatus('success', 'Пункт удален');
    } catch (error) {
        console.error('Error deleting item:', error);
        showStatus('error', 'Failed to delete item');
    }
}

function showStatus(type, message) {
    status.className = `status ${type}`;
    status.textContent = message;
    
    if (type !== 'loading') {
        setTimeout(() => {
            status.className = 'status';
            status.textContent = '';
        }, 3000);
    }
}

function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}