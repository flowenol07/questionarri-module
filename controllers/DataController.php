<?php
require_once __DIR__ . '/MenuController.php';
require_once __DIR__ . '/CategoryController.php';
require_once __DIR__ . '/QuestionSetController.php';
require_once __DIR__ . '/QuestionHeaderController.php';
require_once __DIR__ . '/QuestionController.php';
require_once __DIR__ . '/../models/RiskCategory.php';
require_once __DIR__ . '/../models/AuditSection.php';
require_once __DIR__ . '/../models/Annexure.php';
require_once __DIR__ . '/../config/constants.php';

class DataController {
    public function getAllData() {
        $menuController = new MenuController();
        $categoryController = new CategoryController();
        $setController = new QuestionSetController();
        $headerController = new QuestionHeaderController();
        $questionController = new QuestionController();

        $riskCategoryModel = new RiskCategory();
        $auditSectionModel = new AuditSection();
        $annexureModel = new Annexure();

        return [
            'menus' => $menuController->getAll(),
            'categories' => $categoryController->getAll(),
            'sets' => $setController->getAll(),
            'headers' => $headerController->getAll(),
            'questions' => $questionController->getAll(),
            'riskCategories' => $riskCategoryModel->getAll(),
            'auditSections' => $auditSectionModel->getAll(),
            'annexures' => $annexureModel->getAll(),
            'questionInputMethodArray' => QUESTION_INPUT_METHODS,
            'questionTypeArray' => QUESTION_TYPES,
            'riskParametersArray' => RISK_PARAMETERS,
            'applicableToArray' => APPLICABLE_TO,
            'setTypesArray' => SET_TYPES,
            'auditFrequencyArray' => AUDIT_FREQUENCY,
            'schemeTypesArray' => SCHEME_TYPES
        ];
    }
}
