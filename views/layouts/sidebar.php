<div class="sidebar" id="sidebar">
    <div class="sidebar-header">
        <div class="logo-container">
            <div class="logo-icon">
                <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect width="40" height="40" rx="8" fill="url(#gradient)"/>
                    <path d="M12 20h16M20 12v16" stroke="white" stroke-width="2" stroke-linecap="round"/>
                    <defs>
                        <linearGradient id="gradient" x1="0" y1="0" x2="40" y2="40">
                            <stop offset="0%" stop-color="#0052CC"/>
                            <stop offset="100%" stop-color="#0747A6"/>
                        </linearGradient>
                    </defs>
                </svg>
            </div>
            <div>
                <h2>AuditPro</h2>
                <p>Banking Management</p>
            </div>
        </div>
        <div class="admin-controls">
            <button class="admin-btn" onclick="openAddModal('menu')">
                <span>+</span> Menu
            </button>
            <button class="admin-btn secondary" onclick="openAddModal('set')">
                <span>+</span> Set
            </button>
        </div>
    </div>

    <div id="sidebarMenuContainer">
        <div class="loading-placeholder">Loading menus...</div>
    </div>

    <div class="sidebar-footer">
        <div class="stats-box" id="statsContainer">
            <div class="stat-item">
                <span class="stat-label">Menus</span>
                <span class="stat-value" id="statMenus">0</span>
            </div>
            <div class="stat-item">
                <span class="stat-label">Categories</span>
                <span class="stat-value" id="statCategories">0</span>
            </div>
            <div class="stat-item">
                <span class="stat-label">Sets</span>
                <span class="stat-value" id="statSets">0</span>
            </div>
            <div class="stat-item">
                <span class="stat-label">Headers</span>
                <span class="stat-value" id="statHeaders">0</span>
            </div>
            <div class="stat-item">
                <span class="stat-label">Questions</span>
                <span class="stat-value" id="statQuestions">0</span>
            </div>
        </div>
    </div>
</div>
