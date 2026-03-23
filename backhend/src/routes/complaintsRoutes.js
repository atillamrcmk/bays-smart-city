// Defines complaints and dashboard API routes.
const express = require("express");
const complaintsController = require("../controllers/complaintsController");

const router = express.Router();

router.get("/complaints", complaintsController.listComplaints);
router.get("/complaints/:id", complaintsController.getComplaint);
router.post("/complaints", complaintsController.createComplaint);
router.patch("/complaints/:id/status", complaintsController.patchComplaintStatus);
router.get("/dashboard/summary", complaintsController.getDashboardSummary);

module.exports = router;
