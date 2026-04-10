let appState = {
    menus: [],
    categories: [],
    sets: [],
    headers: [],
    questions: [],
    riskCategories: [],
    auditSections: [],
    annexures: [],
    questionInputMethodArray: {},
    questionTypeArray: {},
    riskParametersArray: {},
    applicableToArray: {},
    setTypesArray: {},
    auditFrequencyArray: {},
    schemeTypesArray: {}
};

let currentAction = '';
let currentEntity = '';
let currentId = null;
let currentMenuId = null;
let currentSetId = null;
let currentHeaderId = null;
let selectedSets = [];
let isLoading = false;

function setLoading(loading) {
    isLoading = loading;
    document.getElementById('loadingSpinner').style.display = loading ? 'block' : 'none';
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = 'toast ' + (type === 'error' ? 'error' : '');
    toast.style.display = 'block';
    setTimeout(() => {
        toast.style.display = 'none';
    }, 3000);
}

async function loadAllData() {
    setLoading(true);
    try {
        const response = await fetch('', {
            method: 'POST',
            headers: {'Content-Type': 'application/x-www-form-urlencoded'},
            body: 'action=get_all_data'
        });
        const result = await response.json();

        if (result.success) {
            appState = {
                ...appState,
                ...result.data
            };

            renderSidebar();
            renderCategories();
            updateStats();
        } else {
            showToast('Error loading data', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showToast('Error loading data', 'error');
    } finally {
        setLoading(false);
    }
}

function renderSidebar() {
    const container = document.getElementById('sidebarMenuContainer');
    let html = '';

    appState.menus.forEach(menu => {
        const menuCategories = appState.categories.filter(c => parseInt(c.menu_id) === menu.id);
        const auditSection = appState.auditSections.find(s => s.id === parseInt(menu.section_type_id));
        const sectionName = auditSection ? auditSection.name : 'Unknown';

        html += `
            <div class="menu-section">
                <div class="menu-title">
                    ${escapeHtml(menu.name)}
                    <span style="font-size:0.7rem; color:rgba(255, 255, 255, 0.6);">${escapeHtml(sectionName)}</span>
                    <div class="menu-actions">
                        <button onclick="openEditModal('menu', ${menu.id}, event)">✏️</button>
                        <button onclick="deleteEntity('menu', ${menu.id}, event)" style="color:#fca5a5;">🗑️</button>
                    </div>
                </div>
                <div class="menu-item" onclick="filterByMenu(${menu.id}, this)">
                    📌 ${escapeHtml(menu.name)}
                    <span class="menu-badge">${menuCategories.length}</span>
                </div>
        `;

        if (menuCategories.length > 0) {
            html += `<div class="category-list" id="menu-${menu.id}-categories">`;
            menuCategories.forEach(category => {
                html += `
                    <div class="category-item" onclick="scrollToCategory(${category.id}, event)">
                        <span>${escapeHtml(category.name)}</span>
                        <div class="cat-actions">
                            <button onclick="openEditModal('category', ${category.id}, event)">✏️</button>
                            <button onclick="deleteEntity('category', ${category.id}, event)">🗑️</button>
                        </div>
                    </div>
                `;
            });
            html += '</div>';
        } else {
            html += `
                <div style="padding:5px 20px 10px 35px; color:rgba(255,255,255,0.6); font-size:0.85rem; font-style:italic;">
                    No categories
                    <button onclick="openAddModal('category', ${menu.id}, null, event)" style="float:right; background:transparent; border:none; color:#FFC107; cursor:pointer;">➕ Add</button>
                </div>
            `;
        }

        html += '</div>';
    });

    container.innerHTML = html;
}

function renderCategories() {
    const container = document.getElementById('categoriesContainer');

    if (appState.categories.length === 0) {
        container.innerHTML = '<div class="loading-placeholder">No categories found. Click "Add Category" to create one.</div>';
        return;
    }

    let html = '';

    appState.categories.forEach(category => {
        const setIds = category.question_set_ids ? category.question_set_ids.split(',').map(id => parseInt(id.trim())).filter(id => id) : [];
        const menuName = appState.menus.find(m => m.id === parseInt(category.menu_id))?.name || 'Unknown';

        const setNames = setIds.map(id => {
            const set = appState.sets.find(s => s.id === id);
            return set ? set.name : 'Unknown';
        }).join(', ');

        html += `
            <div class="category-card" id="category-${category.id}" data-menu-id="${category.menu_id || 0}">
                <div class="category-header" onclick="toggleCategory(this)">
                    <h2>
                        ${escapeHtml(category.name)}
                        <span class="category-id">ID: ${category.id}</span>
                        <span class="menu-tag">Menu: ${escapeHtml(menuName)}</span>
                    </h2>
                    <div class="category-actions" onclick="event.stopPropagation()">
                        <button onclick="openEditModal('category', ${category.id}, event)">✏️ Edit</button>
                        <button onclick="deleteEntity('category', ${category.id}, event)" style="background:#ef4444;">🗑️ Delete</button>
                        <button onclick="openAddModal('set', null, null, event)">➕ Add Set</button>
                    </div>
                </div>

                <div class="category-content active-content">
        `;

        if (setNames) {
            html += `<div style="padding:12px; background:#f1f5f9; border-radius:8px; margin-bottom:16px;">
                <strong>Question Sets:</strong> ${escapeHtml(setNames)}
            </div>`;
        }

        if (setIds.length > 0) {
            setIds.forEach(setId => {
                const set = appState.sets.find(s => s.id === setId);
                if (!set) return;

                const headers = appState.headers.filter(h => parseInt(h.question_set_id) === set.id);

                html += `
                    <div class="set-section">
                        <div class="set-header">
                            <h3>${escapeHtml(set.name)}</h3>
                            <div class="set-actions">
                                <button onclick="openEditModal('set', ${set.id}, event)">✏️ Edit</button>
                                <button class="danger" onclick="deleteEntity('set', ${set.id}, event)">🗑️ Delete</button>
                                <button onclick="openAddModal('header', ${set.id}, null, event)">➕ Add Header</button>
                            </div>
                        </div>
                `;

                if (headers.length > 0) {
                    headers.forEach(header => {
                        const questions = appState.questions.filter(q => parseInt(q.header_id) === header.id);

                        html += `
                            <div class="header-section">
                                <h4>
                                    <span>📌 ${escapeHtml(header.name)} <span class="header-id">ID: ${header.id}</span></span>
                                    <div class="header-actions">
                                        <button onclick="openEditModal('header', ${header.id}, event)">✏️</button>
                                        <button onclick="deleteEntity('header', ${header.id}, event)" style="background:#ef4444;">🗑️</button>
                                        <button onclick="openAddModal('question', ${header.id}, ${set.id}, event)">➕</button>
                                    </div>
                                </h4>
                        `;

                        if (questions.length > 0) {
                            html += '<ul class="question-list">';
                            questions.forEach(question => {
                                const riskCat = appState.riskCategories.find(r => r.id === parseInt(question.risk_category_id));
                                const optionType = appState.questionInputMethodArray[question.option_id];
                                const questionType = appState.questionTypeArray[question.question_type_id];
                                const params = question.parameters;

                                let riskWeightClass = '';
                                if (riskCat && riskCat.risk_weight) {
                                    if (riskCat.risk_weight <= 3) riskWeightClass = 'risk-low';
                                    else if (riskCat.risk_weight <= 6) riskWeightClass = 'risk-medium';
                                    else riskWeightClass = 'risk-high';
                                }

                                html += `
                                    <li class="question-item">
                                        <div class="question-content">
                                            <div class="question-text">
                                                <span>${escapeHtml(question.question)}</span>
                                                <div class="question-actions">
                                                    <button class="edit-btn" onclick="openEditModal('question', ${question.id}, event)">✏️</button>
                                                    <button class="delete-btn" onclick="deleteEntity('question', ${question.id}, event)">🗑️</button>
                                                </div>
                                            </div>

                                            <div class="question-meta">
                                                <span>QID: ${question.id}</span>
                                                ${riskCat ? `<span>Risk: ${escapeHtml(riskCat.name)} ${riskCat.risk_weight ? `<span class="risk-badge ${riskWeightClass}">W: ${riskCat.risk_weight}</span>` : ''}</span>` : ''}
                                                ${optionType ? `<span>Type: ${escapeHtml(optionType.title)}</span>` : ''}
                                                ${questionType ? `<span>Q Type: ${escapeHtml(questionType)}</span>` : ''}
                                            </div>
                                `;

                                if (params) {
                                    html += '<div style="font-size:0.8rem; color:#64748b; margin-top:6px;">';
                                    if (question.option_id == 4 && params.annexure_id) {
                                        const annexure = appState.annexures.find(a => a.id === parseInt(params.annexure_id));
                                        html += `<strong>Annexure:</strong> ${escapeHtml(annexure?.name || 'Unknown')} (ID: ${params.annexure_id})`;
                                    } else if (Array.isArray(params) && params.length > 0) {
                                        html += '<strong>Options:</strong> ';
                                        params.forEach((p, index) => {
                                            if (p.rt) {
                                                html += `${escapeHtml(p.rt)} (BR: ${p.br || 0}, CR: ${p.cr || 0})`;
                                                if (index < params.length - 1) html += ' | ';
                                            }
                                        });
                                    }
                                    html += '</div>';
                                }

                                html += `
                                        </div>
                                    </li>
                                `;
                            });
                            html += '</ul>';
                        }

                        html += '</div>';
                    });
                }

                html += '</div>';
            });
        }

        html += `
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

function updateStats() {
    document.getElementById('statMenus').textContent = appState.menus.length;
    document.getElementById('statCategories').textContent = appState.categories.length;
    document.getElementById('statSets').textContent = appState.sets.length;
    document.getElementById('statHeaders').textContent = appState.headers.length;
    document.getElementById('statQuestions').textContent = appState.questions.length;
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function getMenusDropdown(selectedId = null) {
    let options = '<option value="">Select Menu</option>';
    appState.menus.forEach(menu => {
        const selected = (selectedId && menu.id == selectedId) ? 'selected' : '';
        options += `<option value="${menu.id}" ${selected}>${escapeHtml(menu.name)}</option>`;
    });
    return options;
}

function getAuditSectionsDropdown(selectedId = null) {
    let options = '<option value="">Select Section</option>';
    appState.auditSections.forEach(section => {
        const selected = (selectedId && section.id == selectedId) ? 'selected' : '';
        options += `<option value="${section.id}" ${selected}>${escapeHtml(section.name)}</option>`;
    });
    return options;
}

function getSetsDropdown(selectedId = null) {
    let options = '<option value="">Select Set</option>';
    appState.sets.forEach(set => {
        const selected = (selectedId && set.id == selectedId) ? 'selected' : '';
        options += `<option value="${set.id}" ${selected}>${escapeHtml(set.name)}</option>`;
    });
    return options;
}

function getHeadersBySet(setId, selectedId = null) {
    if (!setId) return '<option value="">Select a set first</option>';

    const headers = appState.headers.filter(h => parseInt(h.question_set_id) === parseInt(setId));
    let options = '<option value="">Select Header</option>';
    headers.forEach(header => {
        const selected = (selectedId && header.id == selectedId) ? 'selected' : '';
        options += `<option value="${header.id}" ${selected}>${escapeHtml(header.name)}</option>`;
    });
    return options;
}

function getRiskCategoriesDropdown(selectedId = null) {
    let options = '<option value="">Select Risk Category</option>';
    options += '<option value="10">NOT APPLICABLE</option>';
    appState.riskCategories.forEach(cat => {
        const selected = (selectedId && cat.id == selectedId) ? 'selected' : '';
        options += `<option value="${cat.id}" ${selected}>${escapeHtml(cat.name)}</option>`;
    });
    return options;
}

function getAnnexuresDropdown(selectedId = null) {
    let options = '<option value="">Select Annexure</option>';
    appState.annexures.forEach(annexure => {
        const selected = (selectedId && annexure.id == selectedId) ? 'selected' : '';
        options += `<option value="${annexure.id}" ${selected}>${escapeHtml(annexure.name)}</option>`;
    });
    return options;
}

function getOptionTypesDropdown(selectedId = null) {
    let options = '<option value="">Select Option Type</option>';
    Object.values(appState.questionInputMethodArray).forEach(type => {
        const selected = (selectedId && type.id == selectedId) ? 'selected' : '';
        options += `<option value="${type.id}" ${selected}>${escapeHtml(type.title)}</option>`;
    });
    return options;
}

function getQuestionTypesDropdown(selectedId = null) {
    let options = '<option value="">Select Question Type</option>';
    Object.entries(appState.questionTypeArray).forEach(([id, title]) => {
        const selected = (selectedId && id == selectedId) ? 'selected' : '';
        options += `<option value="${id}" ${selected}>${escapeHtml(title)}</option>`;
    });
    return options;
}

function renderSetSelection(selectedIds = []) {
    selectedSets = selectedIds.map(id => parseInt(id));

    let html = `
        <div class="form-group">
            <label>Question Sets</label>
            <div class="set-checkbox-list">
    `;

    appState.sets.forEach(set => {
        const checked = selectedSets.includes(set.id) ? 'checked' : '';
        html += `
            <div class="set-checkbox-item">
                <label>
                    <input type="checkbox" value="${set.id}" ${checked} onchange="toggleSet(${set.id})">
                    ${escapeHtml(set.name)} (ID: ${set.id})
                </label>
            </div>
        `;
    });

    html += `
            </div>
        </div>
        <div class="form-group">
            <label>Selected Sets:</label>
            <div class="selected-sets-container" id="selectedSetsContainer">
    `;

    selectedSets.forEach(id => {
        const set = appState.sets.find(s => s.id === id);
        if (set) {
            html += `<span class="selected-set-item">${escapeHtml(set.name)} <span class="remove-set" onclick="removeSet(${id})">✖</span></span>`;
        }
    });

    html += `
            </div>
        </div>
        <input type="hidden" id="questionSetIds" value="${selectedSets.join(',')}">
    `;

    return html;
}

function toggleSet(setId) {
    const index = selectedSets.indexOf(setId);
    if (index === -1) {
        selectedSets.push(setId);
    } else {
        selectedSets.splice(index, 1);
    }
    updateSelectedSetsDisplay();
}

function removeSet(setId) {
    const index = selectedSets.indexOf(setId);
    if (index !== -1) {
        selectedSets.splice(index, 1);
        updateSelectedSetsDisplay();

        const checkbox = document.querySelector(`input[type="checkbox"][value="${setId}"]`);
        if (checkbox) {
            checkbox.checked = false;
        }
    }
}

function updateSelectedSetsDisplay() {
    const container = document.getElementById('selectedSetsContainer');
    const hiddenInput = document.getElementById('questionSetIds');

    if (container) {
        let html = '';
        selectedSets.forEach(id => {
            const set = appState.sets.find(s => s.id === id);
            if (set) {
                html += `<span class="selected-set-item">${escapeHtml(set.name)} <span class="remove-set" onclick="removeSet(${id})">✖</span></span>`;
            }
        });
        container.innerHTML = html;
    }

    if (hiddenInput) {
        hiddenInput.value = selectedSets.join(',');
    }
}

function updateOptionTypeFields() {
    const optionType = document.getElementById('optionId').value;
    const parametersContainer = document.getElementById('parameters-container');
    const annexureContainer = document.getElementById('annexure-container');
    const addParamBtn = document.getElementById('addParamBtn');
    const paramHelpText = document.getElementById('paramHelpText');

    if (!parametersContainer || !annexureContainer) return;

    parametersContainer.innerHTML = '';

    if (optionType == '4') {
        annexureContainer.style.display = 'block';
        if (addParamBtn) addParamBtn.style.display = 'none';
        if (paramHelpText) paramHelpText.textContent = 'Select an annexure from the dropdown above';

        document.getElementById('annexureId').value = '';
    } else if (optionType == '1' || optionType == '2') {
        annexureContainer.style.display = 'none';
        if (addParamBtn) addParamBtn.style.display = 'block';
        if (paramHelpText) paramHelpText.textContent = 'Add response options for MULTIPLE or YES/NO type questions';

        if (currentAction === 'add') {
            addParameter();
        }
    } else {
        annexureContainer.style.display = 'none';
        if (addParamBtn) addParamBtn.style.display = 'none';
        if (paramHelpText) paramHelpText.textContent = 'No parameters needed for this question type';
    }
}

function addParameter(param = {rt: '', br: '', cr: ''}) {
    const container = document.getElementById('parameters-container');
    if (!container) return;

    const div = document.createElement('div');
    div.className = 'parameter-row';
    div.innerHTML = `
        <input type="text" placeholder="RT (Response Text)" value="${escapeHtml(param.rt || '')}">
        <input type="number" placeholder="BR (Base Rating)" value="${param.br || ''}">
        <input type="number" placeholder="CR (Compliance Rating)" value="${param.cr || ''}">
        <button type="button" class="remove-param-btn" onclick="this.parentElement.remove()">✖</button>
    `;
    container.appendChild(div);
}

function updateHeaders(selectedHeaderId = null) {
    const setSelect = document.getElementById('questionSetSelect');
    const headerSelect = document.getElementById('questionHeaderSelect');
    const headerIdInput = document.getElementById('questionHeaderId');
    const setIdInput = document.getElementById('questionSetId');

    if (!setSelect || !headerSelect) return;

    const setId = setSelect.value;
    if (setId) {
        if (setIdInput) setIdInput.value = setId;
        headerSelect.innerHTML = getHeadersBySet(setId, selectedHeaderId);

        if (selectedHeaderId) {
            headerSelect.value = selectedHeaderId;
        }

        headerSelect.onchange = function() {
            if (headerIdInput) headerIdInput.value = this.value;
        };

        if (headerSelect.value && headerIdInput) {
            headerIdInput.value = headerSelect.value;
        }
    } else {
        headerSelect.innerHTML = '<option value="">Select a set first</option>';
    }
}

async function openAddModal(entity, param1, param2, event) {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }

    currentAction = 'add';
    currentEntity = entity;
    selectedSets = [];

    if (entity === 'category' && param1) currentMenuId = param1;
    if (entity === 'header' && param1) currentSetId = param1;
    if (entity === 'question' && param1) {
        currentHeaderId = param1;
        if (param2) currentSetId = param2;
    }

    document.getElementById('modalTitle').textContent = `Add New ${entity.charAt(0).toUpperCase() + entity.slice(1)}`;

    let html = '';

    switch(entity) {
        case 'menu':
            html = `
                <div class="form-group">
                    <label>Menu Name</label>
                    <input type="text" id="menuName" placeholder="Enter menu name" required>
                </div>
                <div class="form-group">
                    <label>Section</label>
                    <select id="sectionTypeId" required>
                        ${getAuditSectionsDropdown()}
                    </select>
                </div>
            `;
            break;

        case 'category':
            html = `
                <div class="form-group">
                    <label>Select Menu</label>
                    <select id="categoryMenuId" required>
                        ${getMenusDropdown(currentMenuId)}
                    </select>
                </div>
                <div class="form-group">
                    <label>Category Name</label>
                    <input type="text" id="categoryName" placeholder="Enter category name" required>
                </div>
                ${renderSetSelection()}
            `;
            break;

        case 'set':
            html = `
                <div class="form-group">
                    <label>Set Name</label>
                    <input type="text" id="setName" placeholder="Enter set name" required>
                </div>
                <div class="form-group">
                    <label>Set Type ID</label>
                    <input type="number" id="setTypeId" value="1">
                </div>
            `;
            break;

        case 'header':
            html = `
                <div class="form-group">
                    <label>Select Set</label>
                    <select id="headerSetId" required>
                        ${getSetsDropdown(currentSetId)}
                    </select>
                </div>
                <div class="form-group">
                    <label>Header Name</label>
                    <input type="text" id="headerName" placeholder="Enter header name" required>
                </div>
            `;
            break;

        case 'question':
            html = `
                <div class="form-row">
                    <div class="form-group">
                        <label>Select Set</label>
                        <select id="questionSetSelect" onchange="updateHeaders()" required>
                            ${getSetsDropdown(currentSetId)}
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Select Header</label>
                        <select id="questionHeaderSelect" required>
                            ${currentSetId ? getHeadersBySet(currentSetId, currentHeaderId) : '<option value="">Select a set first</option>'}
                        </select>
                    </div>
                </div>
                <input type="hidden" id="questionHeaderId" value="${currentHeaderId || ''}">
                <input type="hidden" id="questionSetId" value="${currentSetId || ''}">
                <div class="form-group">
                    <label>Question Text</label>
                    <textarea id="questionText" rows="3" placeholder="Enter question text" required></textarea>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Risk Category</label>
                        <select id="riskCategoryId">
                            ${getRiskCategoriesDropdown()}
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Option Type</label>
                        <select id="optionId" onchange="updateOptionTypeFields()">
                            ${getOptionTypesDropdown()}
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Question Type</label>
                        <select id="questionTypeId">
                            ${getQuestionTypesDropdown()}
                        </select>
                    </div>
                </div>
                <div id="annexure-container" style="display: none;" class="form-group">
                    <label>Select Annexure</label>
                    <select id="annexureId">
                        ${getAnnexuresDropdown()}
                    </select>
                </div>
                <div class="form-group">
                    <label>Parameters</label>
                    <div id="parameters-container"></div>
                    <button type="button" class="add-param-btn" onclick="addParameter()" id="addParamBtn" style="display: none;">+ Add Parameter</button>
                    <small style="color:#64748b; display:block; margin-top:8px;" id="paramHelpText">Select an option type to configure parameters</small>
                </div>
            `;
            break;
    }

    document.getElementById('modalBody').innerHTML = html;
    document.getElementById('modal').style.display = 'block';

    if (entity === 'question' && currentSetId) {
        setTimeout(() => {
            const headerSelect = document.getElementById('questionHeaderSelect');
            const headerIdInput = document.getElementById('questionHeaderId');
            if (headerSelect && headerIdInput) {
                headerSelect.onchange = function() {
                    headerIdInput.value = this.value;
                };
            }
        }, 100);
    }
}

function openEditModal(entity, id, event) {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }

    currentAction = 'edit';
    currentEntity = entity;
    currentId = id;

    document.getElementById('modalTitle').textContent = `Edit ${entity.charAt(0).toUpperCase() + entity.slice(1)}`;

    let data;
    if (entity === 'menu') {
        data = appState.menus.find(m => m.id === id);
    } else if (entity === 'category') {
        data = appState.categories.find(c => c.id === id);
    } else if (entity === 'set') {
        data = appState.sets.find(s => s.id === id);
    } else if (entity === 'header') {
        data = appState.headers.find(h => h.id === id);
    } else if (entity === 'question') {
        data = appState.questions.find(q => q.id === id);
    }

    if (!data) {
        showToast('Data not found', 'error');
        return;
    }

    let html = '';

    switch(entity) {
        case 'menu':
            html = `
                <div class="form-group">
                    <label>Menu Name</label>
                    <input type="text" id="menuName" value="${escapeHtml(data.name)}" required>
                </div>
                <div class="form-group">
                    <label>Section</label>
                    <select id="sectionTypeId" required>
                        ${getAuditSectionsDropdown(data.section_type_id)}
                    </select>
                </div>
            `;
            break;

        case 'category':
            html = `
                <div class="form-group">
                    <label>Select Menu</label>
                    <select id="categoryMenuId" required>
                        ${getMenusDropdown(data.menu_id)}
                    </select>
                </div>
                <div class="form-group">
                    <label>Category Name</label>
                    <input type="text" id="categoryName" value="${escapeHtml(data.name)}" required>
                </div>
                ${renderSetSelection(data.question_set_ids ? data.question_set_ids.split(',').map(id => parseInt(id)) : [])}
            `;
            break;

        case 'set':
            html = `
                <div class="form-group">
                    <label>Set Name</label>
                    <input type="text" id="setName" value="${escapeHtml(data.name)}" required>
                </div>
                <div class="form-group">
                    <label>Set Type ID</label>
                    <input type="number" id="setTypeId" value="${data.set_type_id || 1}">
                </div>
            `;
            break;

        case 'header':
            html = `
                <div class="form-group">
                    <label>Select Set</label>
                    <select id="headerSetId" required>
                        ${getSetsDropdown(data.question_set_id)}
                    </select>
                </div>
                <div class="form-group">
                    <label>Header Name</label>
                    <input type="text" id="headerName" value="${escapeHtml(data.name)}" required>
                </div>
            `;
            break;

        case 'question':
            html = `
                <div class="form-row">
                    <div class="form-group">
                        <label>Select Set</label>
                        <select id="questionSetSelect" onchange="updateHeaders(${data.header_id})" required>
                            ${getSetsDropdown(data.set_id)}
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Select Header</label>
                        <select id="questionHeaderSelect" required>
                            ${getHeadersBySet(data.set_id, data.header_id)}
                        </select>
                    </div>
                </div>
                <input type="hidden" id="questionId" value="${data.id}">
                <input type="hidden" id="questionHeaderId" value="${data.header_id}">
                <input type="hidden" id="questionSetId" value="${data.set_id}">
                <div class="form-group">
                    <label>Question Text</label>
                    <textarea id="questionText" rows="3" required>${escapeHtml(data.question)}</textarea>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Risk Category</label>
                        <select id="riskCategoryId">
                            ${getRiskCategoriesDropdown(data.risk_category_id)}
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Option Type</label>
                        <select id="optionId" onchange="updateOptionTypeFields()">
                            ${getOptionTypesDropdown(data.option_id)}
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Question Type</label>
                        <select id="questionTypeId">
                            ${getQuestionTypesDropdown(data.question_type_id)}
                        </select>
                    </div>
                </div>
                <div id="annexure-container" style="display: ${data.option_id == 4 ? 'block' : 'none'};" class="form-group">
                    <label>Select Annexure</label>
                    <select id="annexureId">
                        ${getAnnexuresDropdown(data.parameters?.annexure_id)}
                    </select>
                </div>
                <div class="form-group">
                    <label>Parameters</label>
                    <div id="parameters-container"></div>
                    <button type="button" class="add-param-btn" onclick="addParameter()" id="addParamBtn" style="display: ${data.option_id == 4 ? 'none' : (data.option_id == 1 || data.option_id == 2) ? 'block' : 'none'};">+ Add Parameter</button>
                    <small style="color:#64748b; display:block; margin-top:8px;" id="paramHelpText">${data.option_id == 4 ? 'Select an annexure from the dropdown above' : (data.option_id == 1 || data.option_id == 2) ? 'Add response options for MULTIPLE or YES/NO type questions' : 'No parameters needed for this question type'}</small>
                </div>
            `;

            document.getElementById('modalBody').innerHTML = html;
            document.getElementById('modal').style.display = 'block';

            setTimeout(() => {
                if (data.parameters && Array.isArray(data.parameters) && data.parameters.length > 0) {
                    data.parameters.forEach(p => addParameter(p));
                }
            }, 100);

            const headerSelect = document.getElementById('questionHeaderSelect');
            const headerIdInput = document.getElementById('questionHeaderId');
            if (headerSelect && headerIdInput) {
                headerSelect.onchange = function() {
                    headerIdInput.value = this.value;
                };
            }
            return;
    }

    document.getElementById('modalBody').innerHTML = html;
    document.getElementById('modal').style.display = 'block';
}

async function saveEntity() {
    setLoading(true);

    let data = {action: currentAction + '_' + currentEntity};

    if (currentAction === 'edit') data.id = currentId;

    switch(currentEntity) {
        case 'menu':
            data.name = document.getElementById('menuName').value;
            data.section_type_id = document.getElementById('sectionTypeId').value;
            break;

        case 'category':
            data.menu_id = document.getElementById('categoryMenuId').value;
            data.name = document.getElementById('categoryName').value;
            data.question_set_ids = document.getElementById('questionSetIds').value;
            break;

        case 'set':
            data.name = document.getElementById('setName').value;
            data.set_type_id = document.getElementById('setTypeId').value;
            break;

        case 'header':
            data.question_set_id = document.getElementById('headerSetId').value;
            data.name = document.getElementById('headerName').value;
            break;

        case 'question':
            data.header_id = document.getElementById('questionHeaderId')?.value ||
                            document.getElementById('questionHeaderSelect')?.value;
            data.set_id = document.getElementById('questionSetId')?.value ||
                         document.getElementById('questionSetSelect')?.value;
            data.question = document.getElementById('questionText').value;
            data.risk_category_id = document.getElementById('riskCategoryId').value;
            data.option_id = document.getElementById('optionId').value;
            data.question_type_id = document.getElementById('questionTypeId').value;

            if (data.option_id == '4') {
                data.annexure_id = document.getElementById('annexureId').value;
                if (!data.annexure_id) {
                    data.annexure_id = '0';
                }
            } else if (data.option_id == '1' || data.option_id == '2') {
                const params = [];
                document.querySelectorAll('.parameter-row').forEach(row => {
                    const inputs = row.querySelectorAll('input');
                    if (inputs.length >= 3) {
                        const rt = inputs[0].value.trim();
                        if (rt) {
                            params.push({
                                rt: rt,
                                br: inputs[1].value || '0',
                                cr: inputs[2].value || '0'
                            });
                        }
                    }
                });

                if (params.length === 0) {
                    showToast('Please add at least one parameter option', 'error');
                    setLoading(false);
                    return;
                }
                data.parameters = params;
            }
            break;
    }

    if (currentEntity === 'question' && !data.question) {
        showToast('Please enter question text', 'error');
        setLoading(false);
        return;
    }

    const formData = new URLSearchParams();
    Object.keys(data).forEach(key => {
        if (key === 'parameters') {
            formData.append(key, JSON.stringify(data[key]));
        } else {
            formData.append(key, data[key]);
        }
    });

    try {
        const response = await fetch('', {
            method: 'POST',
            headers: {'Content-Type': 'application/x-www-form-urlencoded'},
            body: formData.toString()
        });
        const result = await response.json();

        if (result.success) {
            showToast(`${currentEntity} saved successfully`);
            closeModal();

            if (currentAction === 'add') {
                if (currentEntity === 'menu') {
                    appState.menus.push(result.data);
                } else if (currentEntity === 'category') {
                    appState.categories.push(result.data);
                } else if (currentEntity === 'set') {
                    appState.sets.push(result.data);
                } else if (currentEntity === 'header') {
                    appState.headers.push(result.data);
                } else if (currentEntity === 'question') {
                    appState.questions.push(result.data);
                }
            } else if (currentAction === 'edit') {
                if (currentEntity === 'menu') {
                    const index = appState.menus.findIndex(m => m.id === result.data.id);
                    if (index !== -1) appState.menus[index] = result.data;
                } else if (currentEntity === 'category') {
                    const index = appState.categories.findIndex(c => c.id === result.data.id);
                    if (index !== -1) appState.categories[index] = result.data;
                } else if (currentEntity === 'set') {
                    const index = appState.sets.findIndex(s => s.id === result.data.id);
                    if (index !== -1) appState.sets[index] = result.data;
                } else if (currentEntity === 'header') {
                    const index = appState.headers.findIndex(h => h.id === result.data.id);
                    if (index !== -1) appState.headers[index] = result.data;
                } else if (currentEntity === 'question') {
                    const index = appState.questions.findIndex(q => q.id === result.data.id);
                    if (index !== -1) appState.questions[index] = result.data;
                }
            }

            renderSidebar();
            renderCategories();
            updateStats();
        } else {
            showToast('Error: ' + (result.error || 'Unknown error'), 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showToast('Error: ' + error, 'error');
    } finally {
        setLoading(false);
    }
}

async function deleteEntity(entity, id, event) {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }

    if (confirm(`Are you sure you want to delete this ${entity}?`)) {
        setLoading(true);

        const formData = new URLSearchParams();
        formData.append('action', 'delete_' + entity);
        formData.append('id', id);

        try {
            const response = await fetch('', {
                method: 'POST',
                headers: {'Content-Type': 'application/x-www-form-urlencoded'},
                body: formData.toString()
            });
            const result = await response.json();

            if (result.success) {
                showToast(`${entity} deleted successfully`);

                if (entity === 'menu') {
                    appState.menus = appState.menus.filter(m => m.id !== id);
                    appState.categories = appState.categories.filter(c => parseInt(c.menu_id) !== id);
                } else if (entity === 'category') {
                    appState.categories = appState.categories.filter(c => c.id !== id);
                } else if (entity === 'set') {
                    appState.sets = appState.sets.filter(s => s.id !== id);
                    appState.headers = appState.headers.filter(h => parseInt(h.question_set_id) !== id);
                    appState.questions = appState.questions.filter(q => parseInt(q.set_id) !== id);
                } else if (entity === 'header') {
                    appState.headers = appState.headers.filter(h => h.id !== id);
                    appState.questions = appState.questions.filter(q => parseInt(q.header_id) !== id);
                } else if (entity === 'question') {
                    appState.questions = appState.questions.filter(q => q.id !== id);
                }

                renderSidebar();
                renderCategories();
                updateStats();
            } else {
                showToast('Error: ' + (result.error || 'Unknown error'), 'error');
            }
        } catch (error) {
            console.error('Error:', error);
            showToast('Error: ' + error, 'error');
        } finally {
            setLoading(false);
        }
    }
}

function closeModal() {
    document.getElementById('modal').style.display = 'none';
    currentAction = '';
    currentEntity = '';
    currentId = null;
    currentMenuId = null;
    currentSetId = null;
    currentHeaderId = null;
    selectedSets = [];
}

function toggleCategory(header) {
    const content = header.nextElementSibling;

    if(content.classList.contains('active-content')) {
        content.classList.remove('active-content');
        content.classList.add('collapsed-content');
    } else {
        content.classList.remove('collapsed-content');
        content.classList.add('active-content');
    }
}

function filterByMenu(menuId, element) {
    document.querySelectorAll('.menu-item').forEach(item => item.classList.remove('active'));
    element.classList.add('active');

    document.querySelectorAll('.category-card').forEach(card => {
        card.style.display = parseInt(card.dataset.menuId) === menuId ? '' : 'none';
    });

    const menuName = element.textContent.replace('📌', '').replace(/\d+$/, '').trim();
    document.getElementById('breadcrumb').innerHTML = `Showing categories from <span>${menuName}</span>`;
}

function scrollToCategory(categoryId, event) {
    event.stopPropagation();
    document.getElementById(`category-${categoryId}`).scrollIntoView({ behavior: 'smooth' });
}

let searchTimeout;
document.getElementById('searchInput').addEventListener('keyup', function() {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        const searchTerm = this.value.toLowerCase();
        document.querySelectorAll('.question-item').forEach(q => {
            const text = q.querySelector('.question-text').textContent.toLowerCase();
            q.style.display = text.includes(searchTerm) ? '' : 'none';
        });
    }, 300);
});

function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

window.onclick = function(event) {
    const modal = document.getElementById('modal');
    if (event.target == modal) {
        closeModal();
    }
};

document.addEventListener('DOMContentLoaded', function() {
    loadAllData();
});
