import { pool } from "../database/db.js";
import type { addCourseInput, editCourseInput } from "../types/types.js";

export const addCourse = async (courseInput: addCourseInput) => {
  const { instructorId, courseName, courseDescription } = courseInput;

  const query = `INSERT INTO courses(
    instructor_id, course_name, course_description)
    VALUES ($1, $2, $3) RETURNING *`;

  const values = [instructorId, courseName, courseDescription];

  const result = await pool.query(query, values);
  return result.rows[0];
};

export const editCourse = async (courseInput: editCourseInput) => {
  const { courseId, instructorId, courseName, courseDescription } = courseInput;

  const query = `
  UPDATE courses SET 
  instructor_id= $1, 
  course_name= COALESCE ($2, course_name), 
  course_description= COALESCE ($3, course_description) 
  WHERE id= $4
  RETURNING *`;

  const values = [instructorId, courseName, courseDescription, courseId];

  const result = await pool.query(query, values);
  return result.rows[0] ?? null;
};

