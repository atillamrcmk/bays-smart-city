// Handles HTTP requests and maps them to complaints service calls.
const complaintsService = require("../services/complaintsService");

async function listComplaints(req, res, next) {
  try {
    const filters = {
      category: req.query.category,
      neighborhood: req.query.neighborhood,
      status: req.query.status,
    };

    const complaints = await complaintsService.getAllComplaints(filters);
    res.json({
      success: true,
      data: complaints,
    });
  } catch (err) {
    next(err);
  }
}

async function getComplaint(req, res, next) {
  try {
    const complaint = await complaintsService.getComplaintById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found",
      });
    }

    return res.json({
      success: true,
      data: complaint,
    });
  } catch (err) {
    next(err);
  }
}

async function createComplaint(req, res, next) {
  try {
    const { title, description, category, neighborhood, status, latitude, longitude } = req.body;

    if (!title || !description || !category || !neighborhood) {
      return res.status(400).json({
        success: false,
        message: "title, description, category and neighborhood are required",
      });
    }

    if (status && !complaintsService.ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status. Allowed values: open, in_progress, closed",
      });
    }

    const createdComplaint = await complaintsService.createComplaint({
      title,
      description,
      category,
      neighborhood,
      status,
      latitude,
      longitude,
    });

    return res.status(201).json({
      success: true,
      data: createdComplaint,
    });
  } catch (err) {
    next(err);
  }
}

async function getDashboardSummary(req, res, next) {
  try {
    const summary = await complaintsService.getDashboardSummary();
    res.json({
      success: true,
      data: summary,
    });
  } catch (err) {
    next(err);
  }
}

async function patchComplaintStatus(req, res, next) {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: "status is required",
      });
    }

    if (!complaintsService.ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status. Allowed values: open, in_progress, closed",
      });
    }

    const updatedComplaint = await complaintsService.updateComplaintStatus(req.params.id, status);

    if (!updatedComplaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found",
      });
    }

    return res.json({
      success: true,
      data: updatedComplaint,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listComplaints,
  getComplaint,
  createComplaint,
  patchComplaintStatus,
  getDashboardSummary,
};
