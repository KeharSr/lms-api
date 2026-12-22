import { Router } from "express";

import { authenticateUser } from "../middlewares/authenticate.user.js";
import { authorizeUser } from "../middlewares/authorize.user.js";
import { courseAdd, courseEdit } from "../controller/course.controller.js";

const router = Router();

router.post(
  "/course",
  authenticateUser,
  authorizeUser("ADMIN", "INSTRUCTOR"),
  courseAdd,
);

router.patch(
  "/course/:courseId",
  authenticateUser,
  authorizeUser("ADMIN", "INSTRUCTOR"),
  courseEdit,
);

export default router;
