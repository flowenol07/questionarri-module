<?php
require_once __DIR__ . '/../models/Question.php';

class QuestionController {
    private $model;

    public function __construct() {
        $this->model = new Question();
    }

    public function getAll() {
        return $this->model->getAll();
    }

    public function create($data) {
        $params = $this->prepareParameters($data);

        return $this->model->create([
            'header_id' => $data['header_id'],
            'set_id' => $data['set_id'],
            'question' => $data['question'],
            'risk_category_id' => $data['risk_category_id'] ?: null,
            'option_id' => $data['option_id'] ?: null,
            'question_type_id' => $data['question_type_id'] ?: null,
            'parameters' => $params
        ]);
    }

    public function update($id, $data) {
        $params = $this->prepareParameters($data);

        return $this->model->update($id, [
            'header_id' => $data['header_id'],
            'set_id' => $data['set_id'],
            'question' => $data['question'],
            'risk_category_id' => $data['risk_category_id'] ?: null,
            'option_id' => $data['option_id'] ?: null,
            'question_type_id' => $data['question_type_id'] ?: null,
            'parameters' => $params
        ]);
    }

    public function delete($id) {
        return $this->model->delete($id);
    }

    private function prepareParameters($data) {
        $params = null;

        if ($data['option_id'] == 4) {
            $annexureId = !empty($data['annexure_id']) ? $data['annexure_id'] : null;
            if ($annexureId) {
                $params = json_encode(['annexure_id' => $annexureId], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
            }
        } else if (in_array($data['option_id'], [1, 2])) {
            if (!empty($data['parameters'])) {
                $params = is_string($data['parameters']) ?
                         json_encode(json_decode($data['parameters'], true), JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) :
                         json_encode($data['parameters'], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
            }
        }

        return $params;
    }
}
