<?php
require_once __DIR__ . '/../models/QuestionSet.php';

class QuestionSetController {
    private $model;

    public function __construct() {
        $this->model = new QuestionSet();
    }

    public function getAll() {
        return $this->model->getAll();
    }

    public function create($data) {
        return $this->model->create([
            'name' => $data['name'],
            'set_type_id' => $data['set_type_id']
        ]);
    }

    public function update($id, $data) {
        return $this->model->update($id, [
            'name' => $data['name'],
            'set_type_id' => $data['set_type_id']
        ]);
    }

    public function delete($id) {
        return $this->model->delete($id);
    }
}
