import type { Request, Response } from "express";
import { addCourse, editCourse } from "../repository/courses.repository.js";

export const courseAdd = async (req: Request, res: Response) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const { instructorId, courseName, courseDescription } = req.body;

    if (!instructorId) {
      return res.status(401).json({
        success: false,
        message: "Instructor id is required",
      });
    }

    if (!courseName || typeof courseName !== "string") {
      return res.status(401).json({
        success: false,
        message: "Course name is required and should be valid",
      });
    }

    if (!courseDescription || typeof courseDescription !== "string") {
      return res.status(401).json({
        success: false,
        message: "Course description is required and should be valid",
      });
    }

    const course = await addCourse({
      instructorId: user.userId,
      courseName,
      courseDescription,
    });

    return res.status(201).json({
      success: true,
      message: "Course created succesfully",
      data: course,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Failed to create course" });
  }
};

export const courseEdit = async (req: Request, res: Response) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const { courseId } = req.params;

    if (!courseId || typeof courseId !== "string" || !courseId.trim()) {
      return res.status(400).json({
        success: false,
        message: "Course ID is required.",
      });
    }

    const { instructorId, courseName, courseDescription } = req.body ?? {};

    if (!instructorId) {
      return res.status(401).json({
        success: false,
        message: "Instructor id is required",
      });
    }

    if (
      courseName !== undefined &&
      courseName !== null &&
      (typeof courseName !== "string" || !courseName.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Course name must be a non-empty string or null.",
      });
    }

    if (
      courseDescription !== undefined &&
      courseDescription !== null &&
      (typeof courseDescription !== "string" || !courseDescription.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Course description must be a non-empty string or null.",
      });
    }

    const updatedCourse = await editCourse({
      courseId: courseId,
      instructorId: user.userId,
      courseName,
      courseDescription,
    });

    return res.status(200).json({
      success: true,
      message: "Course updated successfully.",
      data: updatedCourse,
    });
  } catch (error) {
    console.error("Error in courseEdit:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
