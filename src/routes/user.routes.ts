import { Router } from "express";
import {
  login,
  refreshUserToken,
  registerUser,
  userLogout,
} from "../controller/user.controller.js";
import { authenticateUser } from "../middlewares/authenticate.user.js";
import { authorizeUser } from "../middlewares/authorize.user.js";

const router = Router();

router.post(
  "/register",
  authenticateUser,
  authorizeUser("ADMIN"),
  registerUser,
);
router.post("/login", login);
router.post("/refreshToken", refreshUserToken);
router.post("/logout", authenticateUser, userLogout);

export default router;
