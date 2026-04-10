<?php
require_once __DIR__ . '/../models/QuestionHeader.php';

class QuestionHeaderController {
    private $model;

    public function __construct() {
        $this->model = new QuestionHeader();
    }

    public function getAll() {
        return $this->model->getAll();
    }

    public function getBySetId($setId) {
        return $this->model->getBySetId($setId);
    }

    public function create($data) {
        return $this->model->create([
            'question_set_id' => $data['question_set_id'],
            'name' => $data['name']
        ]);
    }

    public function update($id, $data) {
        return $this->model->update($id, [
            'question_set_id' => $data['question_set_id'],
            'name' => $data['name']
        ]);
    }

    public function delete($id) {
        return $this->model->delete($id);
    }
}
