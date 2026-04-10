<?php
require_once __DIR__ . '/BaseModel.php';

class RiskCategory extends BaseModel {
    protected $table = 'risk_category_master';

    public function getAll() {
        $query = "SELECT id, risk_category as name, risk_weight,
                  risk_appetite_percent_from, risk_appetite_percent_to
                  FROM {$this->table}
                  WHERE is_active = 1 AND deleted_at IS NULL
                  ORDER BY risk_category";
        $stmt = $this->db->query($query);
        return $stmt->fetchAll();
    }
}
