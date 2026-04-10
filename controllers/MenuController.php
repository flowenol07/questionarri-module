<?php
require_once __DIR__ . '/../models/Menu.php';

class MenuController {
    private $model;

    public function __construct() {
        $this->model = new Menu();
    }

    public function getAll() {
        return $this->model->getAllWithSection();
    }

    public function create($data) {
        return $this->model->create([
            'name' => $data['name'],
            'section_type_id' => $data['section_type_id']
        ]);
    }

    public function update($id, $data) {
        return $this->model->update($id, [
            'name' => $data['name'],
            'section_type_id' => $data['section_type_id']
        ]);
    }

    public function delete($id) {
        return $this->model->delete($id);
    }
}
