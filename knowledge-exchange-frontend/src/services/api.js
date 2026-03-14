import axios from "axios";
import { API_BASE_URL, TOKEN_KEY } from "../utils/constants";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json"
  }
});

/* Attach JWT token to every request */

api.interceptors.request.use((config) => {

  const token = localStorage.getItem(TOKEN_KEY);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;

});

/* Handle expired or invalid token */

api.interceptors.response.use(

  (response) => response,

  (error) => {

    if (error.response) {

      if (error.response.status === 401 || error.response.status === 403) {

        console.log("Token expired. Logging out user.");

        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem("ke_user");

        window.location.href = "/login";

      }

    }

    return Promise.reject(error);
  }

);

export default api;