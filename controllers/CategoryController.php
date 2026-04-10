<?php
require_once __DIR__ . '/../models/Category.php';

class CategoryController {
    private $model;

    public function __construct() {
        $this->model = new Category();
    }

    public function getAll() {
        return $this->model->getAllWithMenu();
    }

    public function create($data) {
        return $this->model->create([
            'menu_id' => $data['menu_id'],
            'name' => $data['name'],
            'question_set_ids' => $data['question_set_ids']
        ]);
    }

    public function update($id, $data) {
        return $this->model->update($id, [
            'menu_id' => $data['menu_id'],
            'name' => $data['name'],
            'question_set_ids' => $data['question_set_ids']
        ]);
    }

    public function delete($id) {
        return $this->model->delete($id);
    }
}
