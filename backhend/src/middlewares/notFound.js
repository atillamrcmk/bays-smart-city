// Handles unknown routes with a clear 404 response.
function notFound(req, res) {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
}

module.exports = notFound;
