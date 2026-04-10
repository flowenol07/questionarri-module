<?php
require_once __DIR__ . '/BaseModel.php';

class QuestionHeader extends BaseModel {
    protected $table = 'question_header_master';

    public function getBySetId($setId) {
        $query = "SELECT * FROM {$this->table}
                  WHERE question_set_id = ? AND is_active = 1 AND deleted_at IS NULL
                  ORDER BY name";
        $stmt = $this->db->prepare($query);
        $stmt->execute([$setId]);
        return $stmt->fetchAll();
    }
}
