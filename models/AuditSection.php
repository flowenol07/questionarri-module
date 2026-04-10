<?php
require_once __DIR__ . '/BaseModel.php';

class AuditSection extends BaseModel {
    protected $table = 'audit_section_master';

    public function getAll() {
        $query = "SELECT id, name FROM {$this->table}
                  WHERE is_active = 1 AND deleted_at IS NULL
                  ORDER BY name";
        $stmt = $this->db->query($query);
        return $stmt->fetchAll();
    }
}
