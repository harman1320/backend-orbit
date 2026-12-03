const authorizeUser = (req, res, next) => {
  try {
    const loggedInUserId = req.user?.id;
    const requestedUserId = req.params.id;

    if (!loggedInUserId) {
      return res.status(401).json({
        message: "Authentication required.",
      });
    }

    // Check whether the logged-in user owns this profile
    if (String(loggedInUserId) !== String(requestedUserId)) {
      return res.status(403).json({
        message: "You are not authorized to delete this profile.",
      });
    }

    next();
  } catch (error) {
    return res.status(500).json({
      message: "Authorization error.",
    });
  }
};

export default authorizeUser;
