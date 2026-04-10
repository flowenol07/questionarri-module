<?php include __DIR__ . '/layouts/header.php'; ?>
<?php include __DIR__ . '/layouts/sidebar.php'; ?>

<div class="main-content">
    <div class="container">
        <div class="content-header">
            <div>
                <h1>Audit Questions Management</h1>
                <div class="breadcrumb" id="breadcrumb">
                    Showing all categories from <span>all menus</span>
                </div>
            </div>
            <div class="global-actions">
                <button class="global-btn" onclick="openAddModal('category')">
                    <span>+</span> Add Category
                </button>
                <button class="global-btn" onclick="openAddModal('header')">
                    <span>+</span> Add Header
                </button>
                <button class="global-btn primary" onclick="openAddModal('question')">
                    <span>+</span> Add Question
                </button>
            </div>
        </div>

        <div class="search-container">
            <input type="text" class="search-box" id="searchInput" placeholder="Search questions by text...">
        </div>

        <div id="categoriesContainer">
            <div class="loading-placeholder">Loading questions...</div>
        </div>
    </div>
</div>

<?php include __DIR__ . '/partials/modals.php'; ?>
<?php include __DIR__ . '/layouts/footer.php'; ?>
