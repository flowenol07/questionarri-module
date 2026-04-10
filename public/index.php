<?php
session_start();

if (!isset($_SESSION['logged_in'])) {
    $_SESSION['logged_in'] = true;
}

require_once __DIR__ . '/../controllers/MenuController.php';
require_once __DIR__ . '/../controllers/CategoryController.php';
require_once __DIR__ . '/../controllers/QuestionSetController.php';
require_once __DIR__ . '/../controllers/QuestionHeaderController.php';
require_once __DIR__ . '/../controllers/QuestionController.php';
require_once __DIR__ . '/../controllers/DataController.php';

if (isset($_POST['action'])) {
    header('Content-Type: application/json');

    try {
        $response = ['success' => false];

        switch ($_POST['action']) {
            case 'add_menu':
                $controller = new MenuController();
                $result = $controller->create($_POST);
                $response = ['success' => true, 'data' => $result];
                break;

            case 'edit_menu':
                $controller = new MenuController();
                $result = $controller->update($_POST['id'], $_POST);
                $response = ['success' => true, 'data' => $result];
                break;

            case 'delete_menu':
                $controller = new MenuController();
                $controller->delete($_POST['id']);
                $response = ['success' => true, 'id' => $_POST['id']];
                break;

            case 'add_category':
                $controller = new CategoryController();
                $result = $controller->create($_POST);
                $response = ['success' => true, 'data' => $result];
                break;

            case 'edit_category':
                $controller = new CategoryController();
                $result = $controller->update($_POST['id'], $_POST);
                $response = ['success' => true, 'data' => $result];
                break;

            case 'delete_category':
                $controller = new CategoryController();
                $controller->delete($_POST['id']);
                $response = ['success' => true, 'id' => $_POST['id']];
                break;

            case 'add_set':
                $controller = new QuestionSetController();
                $result = $controller->create($_POST);
                $response = ['success' => true, 'data' => $result];
                break;

            case 'edit_set':
                $controller = new QuestionSetController();
                $result = $controller->update($_POST['id'], $_POST);
                $response = ['success' => true, 'data' => $result];
                break;

            case 'delete_set':
                $controller = new QuestionSetController();
                $controller->delete($_POST['id']);
                $response = ['success' => true, 'id' => $_POST['id']];
                break;

            case 'add_header':
                $controller = new QuestionHeaderController();
                $result = $controller->create($_POST);
                $response = ['success' => true, 'data' => $result];
                break;

            case 'edit_header':
                $controller = new QuestionHeaderController();
                $result = $controller->update($_POST['id'], $_POST);
                $response = ['success' => true, 'data' => $result];
                break;

            case 'delete_header':
                $controller = new QuestionHeaderController();
                $controller->delete($_POST['id']);
                $response = ['success' => true, 'id' => $_POST['id']];
                break;

            case 'add_question':
                $controller = new QuestionController();
                $result = $controller->create($_POST);
                $response = ['success' => true, 'data' => $result];
                break;

            case 'edit_question':
                $controller = new QuestionController();
                $result = $controller->update($_POST['id'], $_POST);
                $response = ['success' => true, 'data' => $result];
                break;

            case 'delete_question':
                $controller = new QuestionController();
                $controller->delete($_POST['id']);
                $response = ['success' => true, 'id' => $_POST['id']];
                break;

            case 'get_all_data':
                $controller = new DataController();
                $data = $controller->getAllData();
                $response = ['success' => true, 'data' => $data];
                break;

            case 'get_headers_by_set':
                $controller = new QuestionHeaderController();
                $data = $controller->getBySetId($_POST['set_id']);
                $response = ['success' => true, 'data' => $data];
                break;
        }

        echo json_encode($response);
        exit;

    } catch (Exception $e) {
        echo json_encode(['success' => false, 'error' => $e->getMessage()]);
        exit;
    }
}

require_once __DIR__ . '/../views/dashboard.php';
