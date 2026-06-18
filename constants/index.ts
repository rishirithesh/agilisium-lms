export const ROLE_LABELS = {
  OVERALL_ADMIN: 'Overall Administrator',
  COURSE_ADMIN: 'Course Administrator',
  SESSION_HOST: 'Session Host',
  STUDENT: 'Student',
};

export const STATUS_LABELS = {
  NOT_STARTED: 'Not Started',
  IN_PROGRESS: 'In Progress',
  COMPLETED: 'Completed',
  FAILED: 'Failed',
  CERTIFIED: 'Certified',
};

export const ASSESSMENT_TYPE_LABELS = {
  MCQ: 'Multiple Choice Questions',
  DESCRIPTIVE: 'Descriptive Questions',
  MIXED: 'Mixed Questions',
};

export const SUBMISSION_STATUS_LABELS = {
  PENDING: 'Pending Review',
  EVALUATED: 'Evaluated',
};

export const FEATURE_CONFIG = {
  VIDEO_EXPIRY_DAYS: parseInt(process.env.VIDEO_EXPIRY_DAYS || '7'),
  ASSIGNMENT_EXPIRY_HOURS: parseInt(process.env.ASSIGNMENT_EXPIRY_HOURS || '24'),
  ASSESSMENT_EXPIRY_HOURS: parseInt(process.env.ASSESSMENT_EXPIRY_HOURS || '24'),
  MIN_ATTENDANCE_PERCENT: parseInt(process.env.MIN_ATTENDANCE_PERCENT || '80'),
  MIN_VIDEO_COMPLETION_PERCENT: parseInt(process.env.MIN_VIDEO_COMPLETION_PERCENT || '90'),
  MAX_UPLOAD_SIZE_MB: 500, // 500MB for videos
  MAX_FILE_SIZE_MB: 50, // 50MB for documents
};

export const API_ROUTES = {
  AUTH: {
    LOGIN: '/api/auth/login',
    REGISTER: '/api/auth/register',
    LOGOUT: '/api/auth/logout',
    ME: '/api/auth/me',
  },
  USERS: {
    LIST: '/api/users',
    GET: '/api/users/:id',
    CREATE: '/api/users',
    UPDATE: '/api/users/:id',
    DELETE: '/api/users/:id',
  },
  COURSES: {
    LIST: '/api/courses',
    GET: '/api/courses/:id',
    CREATE: '/api/courses',
    UPDATE: '/api/courses/:id',
    DELETE: '/api/courses/:id',
    ENROLL: '/api/courses/:id/enroll',
    PROGRESS: '/api/courses/:id/progress',
  },
  MODULES: {
    LIST: '/api/modules',
    GET: '/api/modules/:id',
    CREATE: '/api/modules',
    UPDATE: '/api/modules/:id',
    DELETE: '/api/modules/:id',
  },
  SESSIONS: {
    LIST: '/api/sessions',
    GET: '/api/sessions/:id',
    CREATE: '/api/sessions',
    UPDATE: '/api/sessions/:id',
    DELETE: '/api/sessions/:id',
  },
  VIDEOS: {
    UPLOAD: '/api/videos/upload',
    GET_URL: '/api/videos/:id',
    DELETE: '/api/videos/:id',
  },
  ASSIGNMENTS: {
    LIST: '/api/assignments',
    GET: '/api/assignments/:id',
    CREATE: '/api/assignments',
    SUBMIT: '/api/assignments/:id/submit',
  },
  ASSESSMENTS: {
    LIST: '/api/assessments',
    GET: '/api/assessments/:id',
    CREATE: '/api/assessments',
    SUBMIT: '/api/assessments/:id/submit',
  },
  ATTENDANCE: {
    UPLOAD: '/api/attendance/upload',
    GET: '/api/attendance/:courseId',
    EXPORT: '/api/attendance/export/:courseId',
    MANUAL: '/api/attendance/manual/:courseId',
  },
  CERTIFICATES: {
    LIST: '/api/certificates',
    GET: '/api/certificates/:id',
    DOWNLOAD: '/api/certificates/:id/download',
    VERIFY: '/api/certificates/verify/:code',
  },
};

export const PAGINATION_DEFAULTS = {
  PAGE: 1,
  LIMIT: 10,
  MAX_LIMIT: 100,
};

export const ERROR_MESSAGES = {
  UNAUTHORIZED: 'You are not authorized to access this resource',
  FORBIDDEN: 'You do not have permission to perform this action',
  NOT_FOUND: 'Resource not found',
  VALIDATION_ERROR: 'Validation error',
  INTERNAL_ERROR: 'Internal server error',
  EMAIL_INVALID: 'Only @agilisium.com email addresses are allowed',
  PASSWORD_WEAK: 'Password does not meet security requirements',
  COURSE_EXPIRED: 'This course has ended',
  VIDEO_EXPIRED: 'This video has expired',
  ASSIGNMENT_EXPIRED: 'The deadline for this assignment has passed',
  ASSESSMENT_EXPIRED: 'The deadline for this assessment has passed',
  INSUFFICIENT_ATTENDANCE: 'Minimum attendance requirement not met',
  INSUFFICIENT_WATCH_TIME: 'Minimum video completion requirement not met',
  FINAL_ASSESSMENT_LOCKED: 'You must complete all modules before taking the final assessment',
};

export const SUCCESS_MESSAGES = {
  CREATED: 'Created successfully',
  UPDATED: 'Updated successfully',
  DELETED: 'Deleted successfully',
  LOGIN_SUCCESS: 'Logged in successfully',
  LOGOUT_SUCCESS: 'Logged out successfully',
  ENROLLED: 'Enrolled successfully',
  SUBMITTED: 'Submitted successfully',
  UPLOADED: 'Uploaded successfully',
};

export const JOB_QUEUE = {
  VIDEO_EXPIRATION: 'video:expiration',
  ASSIGNMENT_EXPIRATION: 'assignment:expiration',
  ASSESSMENT_EXPIRATION: 'assessment:expiration',
  CERTIFICATE_GENERATION: 'certificate:generation',
  EMAIL_NOTIFICATION: 'email:notification',
};

export const CACHE_KEYS = {
  USER: (id: string) => `user:${id}`,
  COURSE: (id: string) => `course:${id}`,
  COURSE_PROGRESS: (courseId: string, userId: string) => `course:${courseId}:progress:${userId}`,
  SESSION: (id: string) => `session:${id}`,
  ATTENDANCE: (courseId: string) => `attendance:${courseId}`,
};

export const CACHE_TTL = {
  SHORT: 300, // 5 minutes
  MEDIUM: 3600, // 1 hour
  LONG: 86400, // 24 hours
};
