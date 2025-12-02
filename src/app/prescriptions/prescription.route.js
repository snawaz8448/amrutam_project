const router = require("express").Router();
const controller = require("./prescription.controller");

router.post("/", controller.createPrescription);
router.get("/:id", controller.getPrescription);
router.get("/patient/:patientId", controller.getPatientPrescriptions);
// PDF download
router.get("/:id/pdf", controller.downloadPrescriptionPDF);

module.exports = router;
