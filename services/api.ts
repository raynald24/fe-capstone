import axios from "axios";
import Cookies from "js-cookie";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8989",
});

api.interceptors.request.use(
  (config) => {
    const token = Cookies.get("auth_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

//Checkin in auth.controller
export const startLogin = async (email: string, password: string) => {
  const response = await api.post("/auth/login", { email, password });
  return response.data;
};


export const getUsers = async () => {
  const response = await api.get("/api/users");
  return response.data;
};
//verify 2fa 
export const verifyLoginToken = async (token: string) => {
  const response = await api.get(`/auth/verify-login?token=${token}`);
  return response.data;
};

export const fetchAllUsers = async () => {
  const response = await api.get("/api/users");
  return response.data;
};

export const createNewUser = async (userData: {
  email: string;
  password: string;
  role: "USER" | "ADMIN";
  name?: string;
}) => {
  const response = await api.post("/api/users", userData);
  return response.data;
};

export const deleteUserById = async (userId: number) => {
  const response = await api.delete(`/api/users/${userId}`);
  return response.data;
};

interface UserUpdateData {
  name?: string;
  email?: string;
  role?: "USER" | "ADMIN";
}

export const updateUserById = async (userId: number, userData: UserUpdateData) => {
  const response = await api.put(`/api/users/${userId}`, userData);
  return response.data;
};

export default api;