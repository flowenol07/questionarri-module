<?php
require_once __DIR__ . '/BaseModel.php';

class Menu extends BaseModel {
    protected $table = 'menu_master';

    public function getAllWithSection() {
        $query = "SELECT m.*, a.name as section_name
                  FROM {$this->table} m
                  LEFT JOIN audit_section_master a ON m.section_type_id = a.id
                  WHERE m.is_active = 1 AND m.deleted_at IS NULL
                  ORDER BY m.id";
        $stmt = $this->db->query($query);
        return $stmt->fetchAll();
    }
}
