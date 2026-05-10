import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("draftdna_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    // Only clear auth on 401 from auth-protected endpoints where a token existed
    // Never use window.location.href (it aborts other in-flight requests)
    // Let the dashboard layout handle redirect via its own auth check
    if (err.response?.status === 401 && typeof window !== "undefined") {
      const token = localStorage.getItem("draftdna_token");
      if (token) {
        localStorage.removeItem("draftdna_token");
        localStorage.removeItem("draftdna_user");
      }
    }
    return Promise.reject(err);
  }
);

// Auth
export const authApi = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post("/api/auth/register", data).then((r) => r.data),
  login: (data: { email: string; password: string }) =>
    api.post("/api/auth/login", data).then((r) => r.data),
  me: () => api.get("/api/auth/me").then((r) => r.data),
  updateMe: (data: { name?: string; current_password?: string; new_password?: string }) =>
    api.patch("/api/auth/me", data).then((r) => r.data),
};

// Projects
export const projectsApi = {
  list: () => api.get("/api/projects").then((r) => r.data),
  create: (data: any) => api.post("/api/projects", data).then((r) => r.data),
  get: (id: number) => api.get(`/api/projects/${id}`).then((r) => r.data),
  update: (id: number, data: any) => api.patch(`/api/projects/${id}`, data).then((r) => r.data),
  delete: (id: number) => api.delete(`/api/projects/${id}`).then((r) => r.data),
};

// Sections
export const sectionsApi = {
  list: (projectId: number) => api.get(`/api/projects/${projectId}/sections`).then((r) => r.data),
  create: (projectId: number, data: any) => api.post(`/api/projects/${projectId}/sections`, data).then((r) => r.data),
  update: (projectId: number, sectionId: number, data: any) => api.patch(`/api/projects/${projectId}/sections/${sectionId}`, data).then((r) => r.data),
  delete: (projectId: number, sectionId: number) => api.delete(`/api/projects/${projectId}/sections/${sectionId}`).then((r) => r.data),
};

// Style
export const styleApi = {
  generateProfile: () => api.post("/api/style/generate-profile").then((r) => r.data),
  getProfile: () => api.get("/api/style/profile").then((r) => r.data),
  updateProfile: (data: any) => api.patch("/api/style/profile", data).then((r) => r.data),
  getSamples: () => api.get("/api/style/samples").then((r) => r.data),
  uploadSample: (formData: FormData) =>
    api.post("/api/style/upload-samples", formData, { headers: { "Content-Type": "multipart/form-data" } }).then((r) => r.data),
};

// Uploads
export const uploadsApi = {
  uploadBrief: (projectId: number, formData: FormData) =>
    api.post(`/api/projects/${projectId}/upload-brief`, formData, { headers: { "Content-Type": "multipart/form-data" } }).then((r) => r.data),
  uploadRubric: (projectId: number, formData: FormData) =>
    api.post(`/api/projects/${projectId}/upload-rubric`, formData, { headers: { "Content-Type": "multipart/form-data" } }).then((r) => r.data),
  uploadSource: (projectId: number, formData: FormData) =>
    api.post(`/api/projects/${projectId}/upload-sources`, formData, { headers: { "Content-Type": "multipart/form-data" } }).then((r) => r.data),
};

// Drafting
export const draftingApi = {
  generateOutline: (projectId: number) => api.post(`/api/projects/${projectId}/generate-outline`, {}).then((r) => r.data),
  generateSection: (projectId: number, data: any) => api.post(`/api/projects/${projectId}/generate-section`, data).then((r) => r.data),
  improveSection: (projectId: number, data: any) => api.post(`/api/projects/${projectId}/improve-section`, data).then((r) => r.data),
  runStyleMatch: (projectId: number, data: any) => api.post(`/api/projects/${projectId}/run-style-match`, data).then((r) => r.data),
};

// Citations
export const citationsApi = {
  find: (projectId: number, data: any) => api.post(`/api/projects/${projectId}/find-citations`, data).then((r) => r.data),
  check: (projectId: number, data?: any) => api.post(`/api/projects/${projectId}/check-citations`, data || {}).then((r) => r.data),
  generateReferences: (projectId: number) => api.post(`/api/projects/${projectId}/generate-references`).then((r) => r.data),
  getSources: (projectId: number) => api.get(`/api/projects/${projectId}/sources`).then((r) => r.data),
};

// Reports
export const reportsApi = {
  runQuality: (projectId: number) => api.post(`/api/projects/${projectId}/run-quality-check`).then((r) => r.data),
  runAuthenticity: (projectId: number) => api.post(`/api/projects/${projectId}/run-authenticity-report`).then((r) => r.data),
  get: (projectId: number) => api.get(`/api/projects/${projectId}/reports`).then((r) => r.data),
};

// Exports
export const exportApi = {
  docx: (projectId: number, data: any) => api.post(`/api/projects/${projectId}/export-docx`, data, { responseType: "blob" }).then((r) => r.data),
  pdf: (projectId: number, data: any) => api.post(`/api/projects/${projectId}/export-pdf`, data, { responseType: "blob" }).then((r) => r.data),
};
