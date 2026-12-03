import express from "express";
import * as userController from "../controllers/userController.js";
import authenticateUser from "../middleware/authMiddleware.js";
import authorizeUser from "../middleware/authorizeMiddleware.js";

const userRouter = express.Router();

userRouter.get("/allUsers", authenticateUser, userController.getAllUsers);
userRouter.post("/signup", userController.signup);
userRouter.post("/login", userController.login);
userRouter.get(
  "/userProfile/:id",
  authenticateUser,
  userController.getUserProfile,
);

userRouter.put(
  "/updateProfile/:id",
  authenticateUser,
  userController.updateUserProfile,
);

userRouter.delete(
  "/deleteProfile/:id",
  authenticateUser,
  authorizeUser,
  userController.deleteUserProfile,
);

export default userRouter;
