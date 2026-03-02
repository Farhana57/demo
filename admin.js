// ১. এলিমেন্ট সিলেক্ট করা
const projectForm = document.getElementById('project-form');
const messageContainer = document.getElementById('message-container');
const projectList = document.getElementById('project-list'); // প্রজেক্ট লিস্ট দেখানোর জন্য
// --- ২. নতুন প্রজেক্ট সেভ করার লজিক (POST) ---
projectForm?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const projectData = {
        title: document.getElementById('title').value,
        description: document.getElementById('description').value,
        image: document.getElementById('image').value,
        category: document.getElementById('category').value,
        liveLink: document.getElementById('liveLink').value,
        githubLink: document.getElementById('githubLink').value
    };

    try {
        const response = await fetch('http://localhost:5000/api/projects', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(projectData)
        });

        if (response.ok) {
            alert("✅ Project added successfully!");
            projectForm.reset();
            fetchAdminProjects(); // নতুন প্রজেক্ট অ্যাড হলে লিস্ট আপডেট হবে
        }
    } catch (error) {
        alert("❌ Failed to add project. Is the server running?");
    }
});

// --- ৩. ডাটাবেস থেকে প্রজেক্টগুলো নিয়ে আসা (GET) ---
async function fetchAdminProjects() {
    if (!projectList) return;
    try {
        const response = await fetch('http://localhost:5000/api/projects');
        const projects = await response.json();
        
        if (projects.length === 0) {
            projectList.innerHTML = '<p class="text-gray-500 p-4">No projects added yet.</p>';
            return;
        }
        renderAdminProjects(projects);
    } catch (error) {
        projectList.innerHTML = '<p class="text-red-500 p-4">❌ Error: Server not running!</p>';
    }
}

// --- ৪. প্রজেক্টগুলো অ্যাডমিন প্যানেলে দেখানো ---
function renderAdminProjects(projects) {
    projectList.innerHTML = '';
    projects.forEach(project => {
        const div = document.createElement('div');
        div.className = "flex items-center justify-between p-3 border-b dark:border-gray-700";
        div.innerHTML = `
            <div class="flex items-center gap-3">
                <img src="${project.image}" class="w-12 h-12 rounded object-cover">
                <div>
                    <h4 class="font-bold text-sm dark:text-white">${project.title}</h4>
                    <p class="text-xs text-gray-500">${project.category}</p>
                </div>
            </div>
            <button onclick="deleteProject('${project._id}')" class="text-red-500 hover:text-red-700">
                <i class='bx bx-trash'></i>
            </button>
        `;
        projectList.appendChild(div);
    });
}

// --- ৫. ইনবক্সের মেসেজগুলো নিয়ে আসা (GET) ---
async function fetchMessages() {
    if (!messageContainer) return;
    try {
        const response = await fetch('http://localhost:5000/api/messages');
        const messages = await response.json();
        if (messages.length === 0) {
            messageContainer.innerHTML = '<p class="text-gray-500">No messages yet.</p>';
            return;
        }
        renderMessages(messages);
    } catch (error) {
        messageContainer.innerHTML = '<p class="text-red-500">Failed to load messages.</p>';
    }
}

// --- ৬. মেসেজগুলো ডোম-এ দেখানো ---
function renderMessages(messages) {
    messageContainer.innerHTML = '';
    messages.forEach(msg => {
        const msgCard = document.createElement('div');
        msgCard.className = "p-4 border-l-4 border-orange-500 bg-gray-50 dark:bg-gray-700 rounded shadow-sm relative group mb-4";
        msgCard.innerHTML = `
            <button onclick="deleteMessage('${msg._id}')" class="absolute top-2 right-2 text-red-500 opacity-0 group-hover:opacity-100 transition">
                <i class='bx bx-trash text-xl'></i>
            </button>
            <h4 class="font-bold text-gray-800 dark:text-white">${msg.name} 
                <span class="text-xs font-normal text-gray-400">(${msg.email})</span>
            </h4>
            <p class="text-sm text-orange-600 font-medium">${msg.subject}</p>
            <p class="mt-2 text-gray-700 dark:text-gray-300 text-sm">${msg.message}</p>
            <span class="text-[10px] text-gray-400">${new Date(msg.date).toLocaleString()}</span>
        `;
        messageContainer.appendChild(msgCard);
    });
}

// --- ৭. ডিলিট ফাংশনসমূহ (মেসেজ এবং প্রজেক্ট) ---
window.deleteMessage = async (id) => {
    if (confirm("Delete this message?")) {
        await fetch(`http://localhost:5000/api/messages/${id}`, { method: 'DELETE' });
        fetchMessages();
    }
};

window.deleteProject = async (id) => {
    if (confirm("Delete this project?")) {
        await fetch(`http://localhost:5000/api/projects/${id}`, { method: 'DELETE' });
        fetchAdminProjects();
    }
};

// --- ৮. পেজ লোড হলে সব ডাটা আসবে ---
window.addEventListener('DOMContentLoaded', () => {
    fetchAdminProjects();
    fetchMessages();
});