import api from "./axiosConfig";
import { getSafeApiErrorMessage, postWithCsrf } from "./client";

const isAuthenticationError = (error) => error?.response?.status === 401;

export const getCurrentUser = async () => {
  try {
    const response = await api.get("/auth/me");
    return response.data;
  } catch (error) {
    if (isAuthenticationError(error)) {
      return null;
    }
    throw error;
  }
};

export const register = async ({ email, password }) => {
  try {
    const response = await postWithCsrf("/auth/register", { email, password });
    return response.data;
  } catch (error) {
    throw new Error(
      getSafeApiErrorMessage(error, "Unable to create your account. Please try again."),
    );
  }
};

export const login = async ({ email, password }) => {
  const body = new URLSearchParams({ email, password });

  try {
    await postWithCsrf("/auth/login", body, {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    });

    return await getCurrentUser();
  } catch (error) {
    throw new Error(
      getSafeApiErrorMessage(error, "Unable to sign in. Please try again."),
    );
  }
};

export const logout = async () => {
  await postWithCsrf("/auth/logout");
};
