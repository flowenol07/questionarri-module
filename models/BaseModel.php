<?php
require_once __DIR__ . '/../config/database.php';

class BaseModel {
    protected $db;
    protected $table;

    public function __construct() {
        $database = new Database();
        $this->db = $database->connect();
    }

    public function getAll() {
        $query = "SELECT * FROM {$this->table} WHERE is_active = 1 AND deleted_at IS NULL ORDER BY id";
        $stmt = $this->db->query($query);
        return $stmt->fetchAll();
    }

    public function getById($id) {
        $query = "SELECT * FROM {$this->table} WHERE id = ? AND deleted_at IS NULL";
        $stmt = $this->db->prepare($query);
        $stmt->execute([$id]);
        return $stmt->fetch();
    }

    public function create($data) {
        $fields = array_keys($data);
        $placeholders = array_fill(0, count($fields), '?');

        $query = "INSERT INTO {$this->table} (" . implode(', ', $fields) . ", is_active, admin_id, created_at)
                  VALUES (" . implode(', ', $placeholders) . ", 1, 1, NOW())";

        $stmt = $this->db->prepare($query);
        $stmt->execute(array_values($data));

        return $this->getById($this->db->lastInsertId());
    }

    public function update($id, $data) {
        $fields = [];
        foreach (array_keys($data) as $field) {
            $fields[] = "$field = ?";
        }

        $query = "UPDATE {$this->table} SET " . implode(', ', $fields) . ", updated_at = NOW()
                  WHERE id = ? AND deleted_at IS NULL";

        $values = array_values($data);
        $values[] = $id;

        $stmt = $this->db->prepare($query);
        $stmt->execute($values);

        return $this->getById($id);
    }

    public function delete($id) {
        $query = "UPDATE {$this->table} SET deleted_at = NOW(), is_active = 0 WHERE id = ?";
        $stmt = $this->db->prepare($query);
        return $stmt->execute([$id]);
    }
}
