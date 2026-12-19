
import api from "./axios";

// Send a question to the recruiter's AI Hiring Assistant.
export const askHiringAssistant = async (payload) => {
  const response = await api.post(
    "/ai/hiring-assistant",
    payload
  );

  return response.data;
};

// Send a question to the applicant's AI Interview Preparation Assistant.
export const askInterviewPreparation = async (payload) => {
  const response = await api.post(
    "/ai/interview-preparation",
    payload
  );

  return response.data;
};


// new one
  // Queue initial AI applicant insights generation.
export const generateApplicantInsights = async (applicationId) => {
  const response = await api.post(
    `/ai/applications/${applicationId}/insights`,
    {
      operation: "GENERATE",
    }
  );

  return response.data;
};

// Queue AI applicant insights refresh.
export const refreshApplicantInsights = async (applicationId) => {
  const response = await api.post(
    `/ai/applications/${applicationId}/insights/refresh`,
    {}
  );

  return response.data;
};

// Fetch saved AI applicant insights.
export const getApplicantInsights = async (applicationId) => {
  const response = await api.get(
    `/ai/applications/${applicationId}/insights`
  );

  return response.data;
};

