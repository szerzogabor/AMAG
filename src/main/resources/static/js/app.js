(function () {
    'use strict';

    // ===== Constants =====
    const API_BASE = '/api/projects';
    const PLATFORMS = ['ANDROID', 'FLUTTER', 'REACT_NATIVE'];

    // ===== DOM References =====
    const views = {
        dashboard: document.getElementById('view-dashboard'),
        create: document.getElementById('view-create'),
        detail: document.getElementById('view-detail')
    };

    const toastContainer = document.getElementById('toast-container');

    // ===== API Client =====
    async function apiRequest(url, options = {}) {
        const config = {
            headers: { 'Content-Type': 'application/json' },
            ...options
        };
        const response = await fetch(url, config);
        const data = await response.json();
        if (!response.ok) {
            throw { status: response.status, data };
        }
        return data;
    }

    const api = {
        getAllProjects: () => apiRequest(API_BASE),
        getProject: (id) => apiRequest(`${API_BASE}/${id}`),
        createProject: (body) => apiRequest(API_BASE, { method: 'POST', body: JSON.stringify(body) }),
        addFeature: (id, body) => apiRequest(`${API_BASE}/${id}/features`, { method: 'POST', body: JSON.stringify(body) }),
        fixBug: (id, body) => apiRequest(`${API_BASE}/${id}/fix`, { method: 'POST', body: JSON.stringify(body) })
    };

    // ===== Utilities =====
    function escapeHtml(str) {
        if (!str) return '';
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    function formatDate(dateStr) {
        if (!dateStr) return '-';
        const d = new Date(dateStr);
        return d.toLocaleDateString('en-US', {
            year: 'numeric', month: 'short', day: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });
    }

    function formatPlatform(platform) {
        if (!platform) return '-';
        return platform.replace('_', ' ');
    }

    function badgeClass(status) {
        if (!status) return 'badge-pending';
        return 'badge-' + status.toLowerCase();
    }

    function showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        toastContainer.appendChild(toast);
        setTimeout(() => {
            toast.style.animation = 'fadeOut 0.3s ease forwards';
            setTimeout(() => toast.remove(), 300);
        }, 4000);
    }

    function setLoading(container, loading) {
        if (loading) {
            container.innerHTML = '<div class="loading-center"><div class="spinner spinner-lg"></div></div>';
        }
    }

    function setBtnLoading(btn, loading) {
        if (loading) {
            btn.disabled = true;
            btn.dataset.originalText = btn.textContent;
            btn.innerHTML = '<div class="spinner"></div> Working...';
        } else {
            btn.disabled = false;
            btn.textContent = btn.dataset.originalText || btn.textContent;
        }
    }

    // ===== Router =====
    function getRoute() {
        const hash = window.location.hash || '#dashboard';
        if (hash.startsWith('#project/')) {
            return { view: 'detail', id: hash.substring(9) };
        }
        if (hash === '#create') {
            return { view: 'create' };
        }
        return { view: 'dashboard' };
    }

    function navigate(hash) {
        window.location.hash = hash;
    }

    function showView(name) {
        Object.entries(views).forEach(([key, el]) => {
            el.classList.toggle('active', key === name);
        });

        // Update active nav link
        document.querySelectorAll('.navbar-nav a').forEach(a => {
            a.classList.remove('active');
            if (a.dataset.view === name) a.classList.add('active');
        });
    }

    function handleRoute() {
        const route = getRoute();
        showView(route.view);

        switch (route.view) {
            case 'dashboard':
                renderDashboard();
                break;
            case 'create':
                resetCreateForm();
                break;
            case 'detail':
                renderDetail(route.id);
                break;
        }
    }

    // ===== Dashboard =====
    async function renderDashboard() {
        const grid = document.getElementById('project-grid');
        setLoading(grid, true);

        try {
            const projects = await api.getAllProjects();
            if (projects.length === 0) {
                grid.innerHTML = `
                    <div class="empty-state" style="grid-column: 1 / -1;">
                        <div class="empty-state-icon">&#128241;</div>
                        <h3>No projects yet</h3>
                        <p>Create your first AI-generated mobile app</p>
                        <a href="#create" class="btn btn-primary">+ New Project</a>
                    </div>
                `;
                return;
            }

            grid.innerHTML = projects.map(p => `
                <div class="project-card" onclick="location.hash='#project/${escapeHtml(p.id)}'">
                    <div class="project-card-header">
                        <div class="project-card-title">${escapeHtml(p.name)}</div>
                        <span class="badge ${badgeClass(p.status)}">${escapeHtml(p.status)}</span>
                    </div>
                    <div class="project-card-prompt">${escapeHtml(p.prompt)}</div>
                    <div class="project-card-footer">
                        <span class="platform-tag">${escapeHtml(formatPlatform(p.platform))}</span>
                        <span>${formatDate(p.createdAt)}</span>
                    </div>
                </div>
            `).join('');
        } catch (err) {
            grid.innerHTML = `<div class="empty-state" style="grid-column: 1 / -1;">
                <h3>Failed to load projects</h3>
                <p>${escapeHtml(err.data?.message || 'Server error')}</p>
                <button class="btn btn-secondary" onclick="location.reload()">Retry</button>
            </div>`;
        }
    }

    // ===== Create Project =====
    function resetCreateForm() {
        const form = document.getElementById('create-form');
        if (form) form.reset();
        // Clear any previous error messages
        form.querySelectorAll('.form-error').forEach(el => el.remove());
    }

    function handleCreateSubmit(e) {
        e.preventDefault();
        const form = e.target;
        const btn = form.querySelector('button[type="submit"]');

        // Clear previous errors
        form.querySelectorAll('.form-error').forEach(el => el.remove());

        const body = {
            name: form.elements.name.value.trim(),
            prompt: form.elements.prompt.value.trim(),
            platform: form.elements.platform.value
        };

        if (!body.name || !body.prompt || !body.platform) {
            showToast('Please fill in all fields', 'error');
            return;
        }

        setBtnLoading(btn, true);

        api.createProject(body)
            .then(project => {
                showToast(`Project "${escapeHtml(project.name)}" created!`);
                navigate(`#project/${project.id}`);
            })
            .catch(err => {
                if (err.data?.errors) {
                    Object.entries(err.data.errors).forEach(([field, msg]) => {
                        const input = form.elements[field];
                        if (input) {
                            const errorEl = document.createElement('div');
                            errorEl.className = 'form-error';
                            errorEl.textContent = msg;
                            input.parentNode.appendChild(errorEl);
                        }
                    });
                } else {
                    showToast(err.data?.message || 'Failed to create project', 'error');
                }
            })
            .finally(() => setBtnLoading(btn, false));
    }

    // ===== Project Detail =====
    async function renderDetail(id) {
        const container = document.getElementById('detail-content');
        setLoading(container, true);

        try {
            const project = await api.getProject(id);
            container.innerHTML = `
                <a href="#dashboard" class="back-link">&larr; Back to Dashboard</a>

                <div class="detail-header">
                    <div>
                        <h1 class="detail-title">${escapeHtml(project.name)}</h1>
                        <div class="detail-meta">
                            <span class="platform-tag">${escapeHtml(formatPlatform(project.platform))}</span>
                            <span class="badge ${badgeClass(project.status)}">${escapeHtml(project.status)}</span>
                        </div>
                    </div>
                </div>

                <div class="detail-section">
                    <h3>Project Info</h3>
                    <div class="detail-info-grid">
                        <div class="detail-info-item">
                            <label>Created</label>
                            <span>${formatDate(project.createdAt)}</span>
                        </div>
                        <div class="detail-info-item">
                            <label>Last Updated</label>
                            <span>${formatDate(project.updatedAt)}</span>
                        </div>
                        <div class="detail-info-item">
                            <label>ID</label>
                            <span style="font-size:0.8rem; color:var(--text-muted); font-family:monospace;">${escapeHtml(project.id)}</span>
                        </div>
                    </div>
                </div>

                <div class="detail-section">
                    <h3>Original Prompt</h3>
                    <div class="detail-prompt">${escapeHtml(project.prompt)}</div>
                </div>

                <div class="detail-section">
                    <h3>Add Feature</h3>
                    <form id="feature-form" class="inline-form" data-project-id="${escapeHtml(project.id)}">
                        <div class="form-group">
                            <input type="text" class="form-input" name="prompt"
                                   placeholder="Describe the feature to add..." required>
                        </div>
                        <button type="submit" class="btn btn-success">+ Add Feature</button>
                    </form>
                </div>

                <div class="detail-section">
                    <h3>Fix Bug</h3>
                    <form id="fix-form" class="inline-form" data-project-id="${escapeHtml(project.id)}">
                        <div class="form-group">
                            <input type="text" class="form-input" name="bugDescription"
                                   placeholder="Describe the bug to fix..." required>
                        </div>
                        <button type="submit" class="btn btn-danger">Fix Bug</button>
                    </form>
                </div>
            `;

            // Attach form handlers
            document.getElementById('feature-form').addEventListener('submit', handleFeatureSubmit);
            document.getElementById('fix-form').addEventListener('submit', handleFixSubmit);

        } catch (err) {
            container.innerHTML = `
                <a href="#dashboard" class="back-link">&larr; Back to Dashboard</a>
                <div class="empty-state">
                    <h3>Project not found</h3>
                    <p>${escapeHtml(err.data?.message || 'The project could not be loaded.')}</p>
                    <a href="#dashboard" class="btn btn-secondary">Go to Dashboard</a>
                </div>
            `;
        }
    }

    function handleFeatureSubmit(e) {
        e.preventDefault();
        const form = e.target;
        const btn = form.querySelector('button[type="submit"]');
        const projectId = form.dataset.projectId;
        const prompt = form.elements.prompt.value.trim();

        if (!prompt) {
            showToast('Please describe the feature', 'error');
            return;
        }

        setBtnLoading(btn, true);

        api.addFeature(projectId, { prompt })
            .then(() => {
                showToast('Feature request submitted!');
                form.reset();
                renderDetail(projectId);
            })
            .catch(err => showToast(err.data?.message || 'Failed to add feature', 'error'))
            .finally(() => setBtnLoading(btn, false));
    }

    function handleFixSubmit(e) {
        e.preventDefault();
        const form = e.target;
        const btn = form.querySelector('button[type="submit"]');
        const projectId = form.dataset.projectId;
        const bugDescription = form.elements.bugDescription.value.trim();

        if (!bugDescription) {
            showToast('Please describe the bug', 'error');
            return;
        }

        setBtnLoading(btn, true);

        api.fixBug(projectId, { bugDescription })
            .then(() => {
                showToast('Bug fix submitted!');
                form.reset();
                renderDetail(projectId);
            })
            .catch(err => showToast(err.data?.message || 'Failed to fix bug', 'error'))
            .finally(() => setBtnLoading(btn, false));
    }

    // ===== Initialize =====
    function init() {
        // Route handling
        window.addEventListener('hashchange', handleRoute);
        handleRoute();

        // Create form
        const createForm = document.getElementById('create-form');
        if (createForm) {
            createForm.addEventListener('submit', handleCreateSubmit);
        }
    }

    // Start the app
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
