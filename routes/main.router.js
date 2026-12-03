import express from "express";
import userRouter from "./user.router.js";
import repoRouter from "./repo.router.js";
import issueRouter from "./issue.router.js";

const mainRouter = express.Router();

mainRouter.get("/welcome", (req, res) => {
  res.json({ msg: "CI/CD Setup Done!" });
});

mainRouter.use(userRouter);
mainRouter.use(repoRouter);
mainRouter.use(issueRouter);

mainRouter.get("/", (req, res) => {
  res.send("Welcome!");
});

export default mainRouter;
