import mongoose from "mongoose";
import Repository from "../models/repoModel.js";
import User from "../models/userModel.js";
import Issue from "../models/issueModel.js";

export const createRepository = async (req, res) => {
  const { name, description, content, visibility, owner, issues } = req.body;

  try {
    if (!name) {
      return res
        .status(400)
        .json({ message: "name of the repository is must" });
    }

    if (!mongoose.Types.ObjectId.isValid(owner)) {
      return res.status(400).json({ message: "Invalid Owner!" });
    }

    const repo = new Repository({
      name,
      description,
      content,
      visibility,
      owner,
      issues,
    });

    const result = await repo.save();

    // save this repo into user model
    const user = await User.findById(owner);
    user.repositories.push(result);
    await user.save();

    res
      .status(201)
      .json({ message: "Repository created", repositoryId: result._id });
  } catch (err) {
    console.log("Error while creating repository : ", err.message);
    res.status(500).json({ message: "Internal Server error" });
  }
};

export const getAllRepositories = async (req, res) => {
  try {
    const allRepos = await Repository.find({})
      .populate("owner")
      .populate("issues");

    res.json(allRepos);
  } catch (err) {
    console.log("Error while fetching repositories : ", err.message);
    res.status(500).json({ message: "Internal Server error" });
  }
};

export const fetchRepositoryByName = async (req, res) => {
  const name = req.params.name;

  try {
    const repo = await Repository.find({ name }).populate("owner");
    if (!repo) {
      return res.status(400).json({ message: "Repository does not exists!" });
    }

    res.json(repo);
  } catch (err) {
    console.log("Error while fetching repository : ", err.message);
    res.status(500).json({ message: "Internal Server error" });
  }
};

export const fetchRepositoryById = async (req, res) => {
  const id = req.params.id;

  try {
    const repo = await Repository.findById(id).populate("owner");
    if (!repo) {
      return res.status(400).json({ message: "Repository does not exists!" });
    }

    res.json(repo);
  } catch (err) {
    console.log("Error while fetching repository : ", err.message);
    res.status(500).json({ message: "Internal Server error" });
  }
};

export const fetchRepositoriesForCurrentUser = async (req, res) => {
  const { id } = req.params;

  try {
    const repositories = await Repository.find({ owner: id });
    if (!repositories || repositories.length == 0) {
      return res.status(404).json({ message: "User Repositories not found!" });
    }

    res.json({ message: "User repositories found!", repositories });
  } catch (err) {
    console.log(
      "Error while fetching repositories for current user : ",
      err.message,
    );
    res.status(500).json({ message: "Internal Server error" });
  }
};

export const updateRepositoryById = async (req, res) => {
  const { content, description } = req.body;
  const id = req.params.id;

  try {
    const updatedRepo = await Repository.findByIdAndUpdate(
      id,
      { content, description },
      { returnDocument: "after" },
    );

    if (!updatedRepo) {
      return res.status(400).json({ message: "Repository not found" });
    }

    res.json({ message: "Repository updated", updatedRepo });
  } catch (err) {
    console.log("Error while updating repository : ", err.message);
    res.status(500).json({ message: "Internal Server error" });
  }
};

export const toggleVisibilityById = async (req, res) => {
  const { id } = req.params;

  try {
    const repo = await Repository.findById(id);

    if (!repo) {
      return res.status(400).json({ message: "Repository not found" });
    }

    repo.visibility = !repo.visibility;
    const result = await repo.save();

    res.json({ message: "visibility changed", repository: result });
  } catch (err) {
    console.log("Error while change repository visibility : ", err.message);
    res.status(500).json({ message: "Internal Server error" });
  }
};

export const deleteRepositoryById = async (req, res) => {
  const { id } = req.params;

  try {
    const deletedRepo = await Repository.findByIdAndDelete(id);

    if (!deletedRepo) {
      return res.status(400).json({ message: "Repository not found" });
    }

    res.json({ message: "Repository deleted" });
  } catch (err) {
    console.log("Error while deleting repository : ", err.message);
    res.status(500).json({ message: "Internal Server error" });
  }
};

export const searchRepositories = async (req, res) => {
  try {
    const query = req.query.query?.trim();

    if (!query || query.length < 2) {
      return res.json({ repositories: [] });
    }

    // Escape special regex characters entered by the user.
    const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const searchRegex = new RegExp(escapedQuery, "i");

    // Find users whose usernames match the search.
    const matchingUsers = await User.find({
      username: searchRegex,
    }).select("_id");

    const matchingUserIds = matchingUsers.map((user) => user._id);

    // Search by repository name OR owner username.
    // Only public repositories and the current user's private
    // repositories are visible in search results.
    const repositories = await Repository.find({
      $and: [
        {
          $or: [
            { name: searchRegex },
            { owner: { $in: matchingUserIds } },
          ],
        },
        {
          $or: [
            { visibility: false },
            { owner: req.user.id },
          ],
        },
      ],
    })
      .populate("owner", "username")
      .select("name description visibility owner")
      .limit(10)
      .sort({ name: 1 });

    res.json({ repositories });
  } catch (err) {
    console.error("Repository search error:", err.message);
    res.status(500).json({
      message: "Unable to search repositories",
    });
  }
};
