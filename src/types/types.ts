export type userCreateTypes = {
  fullName: string;
  email: string;
  userRole: string;
  passwordHash: string;
  avatarUrl: string | null;
};

export type addCourseInput = {
  instructorId: string;
  courseName: string;
  courseDescription: string;
};

export type editCourseInput = {
  courseId: string;
  instructorId: string;
  courseName?: string | null;
  courseDescription?: string | null;
};
