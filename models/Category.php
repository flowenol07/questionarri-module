<?php
require_once __DIR__ . '/BaseModel.php';

class Category extends BaseModel {
    protected $table = 'category_master';

    public function getAllWithMenu() {
        $query = "SELECT c.*, m.name as menu_name
                  FROM {$this->table} c
                  LEFT JOIN menu_master m ON c.menu_id = m.id AND m.deleted_at IS NULL
                  WHERE c.is_active = 1 AND c.deleted_at IS NULL
                  ORDER BY c.menu_id, c.id";
        $stmt = $this->db->query($query);
        return $stmt->fetchAll();
    }

    public function getByMenuId($menuId) {
        $query = "SELECT * FROM {$this->table}
                  WHERE menu_id = ? AND is_active = 1 AND deleted_at IS NULL
                  ORDER BY id";
        $stmt = $this->db->prepare($query);
        $stmt->execute([$menuId]);
        return $stmt->fetchAll();
    }
}
