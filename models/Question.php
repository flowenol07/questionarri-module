<?php
require_once __DIR__ . '/BaseModel.php';

class Question extends BaseModel {
    protected $table = 'question_master';

    public function getAll() {
        $query = "SELECT * FROM {$this->table} WHERE is_active = 1 AND deleted_at IS NULL ORDER BY id";
        $stmt = $this->db->query($query);
        $questions = $stmt->fetchAll();

        foreach ($questions as &$q) {
            if ($q['parameters']) {
                $q['parameters'] = json_decode($q['parameters'], true);
            }
        }

        return $questions;
    }
}
