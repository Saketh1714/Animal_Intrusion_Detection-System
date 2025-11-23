// API URL for MongoDB backend
const API_URL = "http://localhost:3001/api";

// Get token from localStorage
export function getToken() {
  return localStorage.getItem("auth_token");
}

// Set token in localStorage
export function setToken(token) {
  localStorage.setItem("auth_token", token);
}

// Remove token from localStorage
export function removeToken() {
  localStorage.removeItem("auth_token");
}

// Set user in localStorage
export function setUser(user) {
  localStorage.setItem("user", JSON.stringify(user));
}

// Get user from localStorage
export function getUser() {
  const userStr = localStorage.getItem("user");
  return userStr ? JSON.parse(userStr) : null;
}

// Remove user from localStorage
export function removeUser() {
  localStorage.removeItem("user");
}

// Make authenticated request
export async function makeRequest(path, options = {}) {
  const token = getToken();

  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response
      .json()
      .catch(() => ({ error: "Request failed" }));
    throw new Error(error.error || "Request failed");
  }

  return response.json();
}

// Auth API calls
export const authAPI = {
  signup: async (data) => {
    return makeRequest("/auth/signup", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  login: async (email, password) => {
    const response = await makeRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    if (response.token) {
      setToken(response.token);
      setUser(response.user);
    }

    return response;
  },

  logout: () => {
    removeToken();
    removeUser();
  },

  verify: async () => {
    try {
      const response = await makeRequest("/auth/verify");
      if (response.user) {
        setUser(response.user);
      }
      return response;
    } catch (error) {
      removeToken();
      removeUser();
      throw error;
    }
  },
};

// Sensor API calls
export const sensorAPI = {
  getCurrent: () => makeRequest("/sensors/current"),
  getHistory: async (imagesOnly = false) => {
    try {
      console.log("Fetching sensor history from API...");
      const response = await makeRequest(
        `/sensors/history?imagesOnly=${imagesOnly}&limit=100`
      );
      console.log("API Response:", response);

      // Ensure we have valid data
      if (!response || !response.success) {
        throw new Error(response?.error || "Failed to fetch sensor data");
      }

      return {
        success: true,
        data: (response.data || []).map((reading) => ({
          id: reading.id || reading._id,
          timestamp: reading.timestamp,
          vibration: parseFloat(reading.vibration || 0),
          ultrasonic: parseFloat(reading.ultrasonic || 0),
          node_id: reading.node_id || "1",
        })),
      };
    } catch (error) {
      console.error("Error in getHistory:", error);
      throw error;
    }
  },
  updateThresholds: (data) =>
    makeRequest("/sensors/thresholds", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

// Image Detection API calls
export const imageAPI = {
  getLatest: async () => {
    try {
      const response = await makeRequest("/images/latest");
      if (response && response.image && response.image.data) {
        // Image data is already base64 from backend
        return response;
      }
      return response;
    } catch (error) {
      console.error("Error fetching latest image:", error);
      throw error;
    }
  },
  getHistory: async (limit = 10) => {
    try {
      const response = await makeRequest(`/images/history?limit=${limit}`);
      return response;
    } catch (error) {
      console.error("Error fetching image history:", error);
      throw error;
    }
  },
  deleteImage: async (id) => {
    try {
      const response = await makeRequest(`/images/delete/${id}`, {
        method: "DELETE",
      });
      console.log("✅ Image deleted:", id);
      return response;
    } catch (error) {
      console.error("Error deleting image:", error);
      throw error;
    }
  },
  deleteAllImages: async () => {
    try {
      const response = await makeRequest("/images/delete-all", {
        method: "DELETE",
      });
      console.log("✅ All images deleted");
      return response;
    } catch (error) {
      console.error("Error deleting all images:", error);
      throw error;
    }
  },
  getSavedImages: async () => {
    try {
      const response = await makeRequest("/images/saved-images");
      return response;
    } catch (error) {
      console.error("Error fetching saved images:", error);
      throw error;
    }
  },
  create: async (imageData, classification, nodeId = "1") => {
    try {
      // Create FormData for multipart upload
      const formData = new FormData();

      // Convert base64 to blob if needed
      let imageBlob;
      if (typeof imageData === "string") {
        // Base64 string
        const byteCharacters = atob(imageData);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        imageBlob = new Blob([byteArray], { type: "image/jpeg" });
      } else {
        imageBlob = imageData;
      }

      formData.append("image", imageBlob, "camera.jpg");
      formData.append("classification", JSON.stringify(classification));
      formData.append("node_id", nodeId);
      formData.append("timestamp", new Date().toISOString());

      const token = getToken();
      const response = await fetch(`${API_URL}/images/create`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to upload image");
      }

      return await response.json();
    } catch (error) {
      console.error("Error uploading image:", error);
      throw error;
    }
  },
};

// Actuator API calls
export const actuatorAPI = {
  getStates: () => makeRequest("/actuators"),
  updateState: (data) =>
    makeRequest("/actuators", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};
