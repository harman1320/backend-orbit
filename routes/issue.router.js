import express from "express";
import * as issueController from "../controllers/issueController.js";
import authenticateUser from "../middleware/authMiddleware.js";

const issueRouter = express.Router();

issueRouter.post(
  "/issue/create/:id",
  authenticateUser,
  issueController.createIssue,
);

issueRouter.put(
  "/issue/update/:id",
  authenticateUser,
  issueController.updateIssueById,
);

issueRouter.delete(
  "/issue/delete/:id",
  authenticateUser,
  issueController.deleteIssueById,
);

issueRouter.get(
  "/issue/all/:id",
  authenticateUser,
  issueController.getAllIssues,
);

issueRouter.get("/issue/:id", authenticateUser, issueController.getIssueById);

export default issueRouter;
