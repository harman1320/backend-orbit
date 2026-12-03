import Issue from "../models/issueModel.js";
import Repository from "../models/repoModel.js";

// Check whether the logged-in user can access a repository.
const canAccessRepository = (repo, userId) => {
  if (!repo) return false;

  // Private repositories are owner-only.
  if (repo.visibility === true) {
    return repo.owner.toString() === userId;
  }

  return true;
};

// Check whether the logged-in user owns a repository.
const isRepositoryOwner = (repo, userId) => {
  return repo && repo.owner.toString() === userId;
};

// ========================================
// CREATE ISSUE
// ========================================

export const createIssue = async (req, res) => {
  const { title, description } = req.body;
  const repoID = req.params.id;

  try {
    if (!title?.trim() || !description?.trim()) {
      return res.status(400).json({
        message: "Title and description are required.",
      });
    }

    const repo = await Repository.findById(repoID);

    if (!repo) {
      return res.status(404).json({
        message: "Repository not found.",
      });
    }

    if (!canAccessRepository(repo, req.user.id)) {
      return res.status(403).json({
        message: "You cannot create an issue in this private repository.",
      });
    }

    const issue = new Issue({
      title: title.trim(),
      description: description.trim(),
      repository: repoID,
    });

    const savedIssue = await issue.save();

    repo.issues.push(savedIssue._id);
    await repo.save();

    return res.status(201).json({
      message: "Issue created successfully.",
      issue: savedIssue,
    });
  } catch (err) {
    console.error("Error creating issue:", err.message);

    return res.status(500).json({
      message: "Internal Server Error!",
    });
  }
};

// ========================================
// UPDATE ISSUE
// Only repository owner can update.
// ========================================

export const updateIssueById = async (req, res) => {
  const { id } = req.params;
  const { title, description, status } = req.body;

  try {
    if (!title?.trim() || !description?.trim() || !status) {
      return res.status(400).json({
        message: "Please provide title, description and status.",
      });
    }

    if (!["open", "closed"].includes(status)) {
      return res.status(400).json({
        message: "Invalid issue status.",
      });
    }

    const issue = await Issue.findById(id);

    if (!issue) {
      return res.status(404).json({
        message: "Issue not found.",
      });
    }

    const repo = await Repository.findById(issue.repository);

    if (!repo) {
      return res.status(404).json({
        message: "Repository not found.",
      });
    }

    if (!isRepositoryOwner(repo, req.user.id)) {
      return res.status(403).json({
        message: "Only the repository owner can update this issue.",
      });
    }

    issue.title = title.trim();
    issue.description = description.trim();
    issue.status = status;

    const updatedIssue = await issue.save();

    return res.status(200).json({
      message: "Issue updated successfully.",
      issue: updatedIssue,
    });
  } catch (err) {
    console.error("Error updating issue:", err.message);

    return res.status(500).json({
      message: "Internal Server Error!",
    });
  }
};

// ========================================
// DELETE ISSUE
// Only repository owner can delete.
// ========================================

export const deleteIssueById = async (req, res) => {
  const { id } = req.params;

  try {
    // Find the issue
    const issue = await Issue.findById(id);

    if (!issue) {
      return res.status(404).json({
        message: "Issue not found.",
      });
    }

    // Find its repository
    const repo = await Repository.findById(issue.repository);

    if (!repo) {
      return res.status(404).json({
        message: "Repository not found.",
      });
    }

    // Only the repository owner can delete its issues
    if (repo.owner.toString() !== req.user.id) {
      return res.status(403).json({
        message: "Only the repository owner can delete this issue.",
      });
    }

    // Delete issue from Issues collection
    await Issue.findByIdAndDelete(id);

    // Remove issue reference from Repository
    repo.issues = repo.issues.filter((issueId) => issueId.toString() !== id);

    await repo.save();

    return res.status(200).json({
      message: "Issue deleted successfully.",
      issueId: id,
    });
  } catch (err) {
    console.error("Error deleting issue:", err.message);

    return res.status(500).json({
      message: "Internal Server Error!",
    });
  }
};

// ========================================
// GET ALL ISSUES OF A REPOSITORY
// ========================================

export const getAllIssues = async (req, res) => {
  const { id } = req.params;

  try {
    const repo = await Repository.findById(id);

    if (!repo) {
      return res.status(404).json({
        message: "Repository not found.",
      });
    }

    if (!canAccessRepository(repo, req.user.id)) {
      return res.status(403).json({
        message: "You cannot access this private repository.",
      });
    }

    const issues = await Issue.find({
      repository: id,
    }).sort({ _id: -1 });

    return res.status(200).json(issues);
  } catch (err) {
    console.error("Error fetching issues:", err.message);

    return res.status(500).json({
      message: "Internal Server Error!",
    });
  }
};

// ========================================
// GET SINGLE ISSUE
// ========================================

export const getIssueById = async (req, res) => {
  const { id } = req.params;

  try {
    const issue = await Issue.findById(id);

    if (!issue) {
      return res.status(404).json({
        message: "Issue not found.",
      });
    }

    const repo = await Repository.findById(issue.repository);

    if (!repo) {
      return res.status(404).json({
        message: "Repository not found.",
      });
    }

    if (!canAccessRepository(repo, req.user.id)) {
      return res.status(403).json({
        message: "You cannot access this private repository.",
      });
    }

    return res.status(200).json({
      ...issue.toObject(),
      repositoryName: repo.name,
      repositoryOwner: repo.owner,
    });
  } catch (err) {
    console.error("Error fetching issue:", err.message);

    return res.status(500).json({
      message: "Internal Server Error!",
    });
  }
};
