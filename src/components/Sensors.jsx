import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Header } from "./Header";
import { sensorAPI, actuatorAPI, imageAPI } from "../utils/api";
import {
  Activity,
  Radio,
  Waves,
  Volume2,
  Zap,
  Settings,
  Camera,
  Download,
  Images,
  X,
  Maximize2,
  Loader,
} from "lucide-react";
import { Switch } from "./ui/switch";
import { ModeToggle } from "./ui/mode-toggle";

export function Sensors({ user, onLogout }) {
  const [sensorData, setSensorData] = useState({
    vibration: 0,
    ultrasonic: 0,
    vibrationThreshold: 60,
    ultrasonicThreshold: 100,
  });

  // Ensure numeric values when setting sensor data
  const setSensorDataSafe = (data) => {
    setSensorData({
      vibration: Number(data.vibration || 0),
      ultrasonic: Number(data.ultrasonic || 0),
      vibrationThreshold: Number(data.vibrationThreshold || 60),
      ultrasonicThreshold: Number(data.ultrasonicThreshold || 100),
    });
  };

  const [actuators, setActuators] = useState({
    speaker: { active: false, mode: "auto" },
    laser: { active: false, mode: "auto" },
  });

  const [editingThresholds, setEditingThresholds] = useState(false);
  const [tempThresholds, setTempThresholds] = useState({
    vibration: 60,
    ultrasonic: 100,
  });

  const [loading, setLoading] = useState(true);

  const [latestDetection, setLatestDetection] = useState(null);
  const [imageHistory, setImageHistory] = useState([]);

  // New state for image list view and fullscreen
  const [showImageList, setShowImageList] = useState(false);
  const [allDetections, setAllDetections] = useState([]);
  const [loadingImages, setLoadingImages] = useState(false);
  const [fullscreenImage, setFullscreenImage] = useState(null);
  const [downloadingAll, setDownloadingAll] = useState(false);

  // New state for saved images from local folders
  const [showSavedImages, setShowSavedImages] = useState(false);
  const [savedImages, setSavedImages] = useState([]);
  const [loadingSavedImages, setLoadingSavedImages] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");

  useEffect(() => {
    let mounted = true;

    const loadInitialData = async () => {
      try {
        // Load actuator states first
        await loadActuatorStates();
        if (mounted) {
          // Then load sensor data
          await loadSensorData();
        }
      } catch (error) {
        console.error("Error loading initial data:", error);
      }
    };

    loadInitialData();

    // Poll sensor data and latest detection every 2 seconds
    const interval = setInterval(() => {
      if (mounted) {
        loadSensorData();
        fetchLatestDetection();
      }
    }, 2000);

    // Poll actuator states every 3 seconds to get real-time updates from backend
    const actuatorInterval = setInterval(() => {
      if (mounted) {
        loadActuatorStates();
      }
    }, 3000);

    return () => {
      mounted = false;
      clearInterval(interval);
      clearInterval(actuatorInterval);
    };
  }, []);

  const loadSensorData = async () => {
    try {
      const data = await sensorAPI.getCurrent();
      setSensorDataSafe(data);
      setLoading(false);

      // Backend auto-updates actuators, no need to update from frontend
      // Just poll actuator states separately to get real-time updates
    } catch (error) {
      console.error("Error loading sensor data:", error);
      setLoading(false);
    }
  };

  const loadActuatorStates = async () => {
    try {
      const data = await actuatorAPI.getStates();
      setActuators(data);
    } catch (error) {
      console.error("Error loading actuator states:", error);
    }
  };

  const fetchLatestDetection = async () => {
    try {
      const data = await imageAPI.getLatest();
      if (data && data._id) {
        setLatestDetection(data);
        console.log("Latest detection fetched:", {
          id: data._id,
          timestamp: data.timestamp,
          hasClassification: !!data.classification,
          hasImage: !!(data.image && data.image.data),
          imageDataLength: data.image?.data?.length || 0,
        });
      } else {
        console.log("No detection data received:", data);
      }
    } catch (error) {
      console.error("Error fetching latest detection:", error);
    }
  };

  const fetchAllDetections = async () => {
    try {
      setLoadingImages(true);
      // Fetch last 100 detections
      const data = await imageAPI.getHistory(100);
      if (data && Array.isArray(data)) {
        setAllDetections(data);
        console.log(`Loaded ${data.length} detections from database`);
      }
    } catch (error) {
      console.error("Error fetching all detections:", error);
      alert("Failed to load detection history. Please try again.");
    } finally {
      setLoadingImages(false);
    }
  };

  const downloadSingleImage = (detection) => {
    try {
      if (!detection.image) {
        alert("Image data not found");
        return;
      }

      const link = document.createElement("a");
      link.href = `data:${detection.image.contentType};base64,${detection.image.data}`;

      // Create filename with animal name and timestamp
      const timestamp = new Date(detection.timestamp)
        .toISOString()
        .split("T")[0];
      const animal = detection.classification?.label || "unknown";
      link.download = `detection-${animal}-${timestamp}-${detection._id}.jpg`;

      link.click();
    } catch (error) {
      console.error("Error downloading image:", error);
      alert("Failed to download image");
    }
  };

  const downloadAllImages = async () => {
    try {
      setDownloadingAll(true);

      if (allDetections.length === 0) {
        alert("No detections to download");
        return;
      }

      // Create a folder structure in downloads
      const timestamp = new Date().toISOString().slice(0, 10);
      const folderName = `Animal-Detections-${timestamp}`;

      // For each detection, trigger download with a small delay
      for (let i = 0; i < allDetections.length; i++) {
        const detection = allDetections[i];
        const link = document.createElement("a");

        if (detection.image) {
          link.href = `data:${detection.image.contentType};base64,${detection.image.data}`;

          const detectionTime = new Date(detection.timestamp)
            .toISOString()
            .replace(/:/g, "-")
            .split(".")[0];
          const animal = detection.classification?.label || "unknown";
          const confidence = detection.classification?.confidence
            ? (detection.classification.confidence * 100).toFixed(0)
            : "0";

          link.download = `${folderName}/${
            i + 1
          }-${animal}-${confidence}pct-${detectionTime}.jpg`;
          link.click();

          // Add delay between downloads to prevent browser blocking
          if (i < allDetections.length - 1) {
            await new Promise((resolve) => setTimeout(resolve, 200));
          }
        }
      }

      alert(`Downloaded ${allDetections.length} images successfully!`);
    } catch (error) {
      console.error("Error downloading all images:", error);
      alert("Error downloading images. Check console for details.");
    } finally {
      setDownloadingAll(false);
    }
  };

  const handleOpenImageList = async () => {
    setShowImageList(true);
    await fetchAllDetections();
  };

  const fetchSavedImages = async () => {
    try {
      setLoadingSavedImages(true);
      const data = await imageAPI.getSavedImages();
      if (data && Array.isArray(data)) {
        setSavedImages(data);
        console.log(`Loaded ${data.length} saved images from local folders`);
      }
    } catch (error) {
      console.error("Error fetching saved images:", error);
      alert("Failed to load saved images. Please try again.");
    } finally {
      setLoadingSavedImages(false);
    }
  };

  const handleOpenSavedImages = async () => {
    setShowSavedImages(true);
    await fetchSavedImages();
  };

  // TEST MODE: Create a sample detection for testing gallery features
  const updateActuator = async (actuator, active, mode) => {
    try {
      // Send update to backend and wait for response
      const response = await actuatorAPI.updateState({
        actuator,
        active,
        mode,
      });

      // Update local state with response from backend
      if (response) {
        setActuators(response);
      }
    } catch (error) {
      console.error("Error updating actuator:", error);
    }
  };

  const handleThresholdEdit = () => {
    setTempThresholds({
      vibration: sensorData.vibrationThreshold,
      ultrasonic: sensorData.ultrasonicThreshold,
    });
    setEditingThresholds(true);
  };

  const handleThresholdSave = async () => {
    try {
      await sensorAPI.updateThresholds(tempThresholds);

      setSensorDataSafe({
        ...sensorData,
        vibrationThreshold: tempThresholds.vibration,
        ultrasonicThreshold: tempThresholds.ultrasonic,
      });

      setEditingThresholds(false);
    } catch (error) {
      console.error("Error updating thresholds:", error);
    }
  };

  const getSensorStatus = (value, threshold) => {
    if (value > threshold)
      return { label: "Alert", color: "text-red-600 bg-red-100" };
    if (value > threshold * 0.8)
      return { label: "Warning", color: "text-yellow-600 bg-yellow-100" };
    return { label: "Normal", color: "text-green-600 bg-green-100" };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header user={user} onLogout={onLogout} />
        <div className="flex items-center justify-center h-96">
          <div className="text-gray-600">Loading sensor data...</div>
        </div>
      </div>
    );
  }

  const vibrationStatus = getSensorStatus(
    sensorData.vibration,
    sensorData.vibrationThreshold
  );
  const ultrasonicStatus = getSensorStatus(
    sensorData.ultrasonic,
    sensorData.ultrasonicThreshold
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Header user={user} onLogout={onLogout} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-gray-900 mb-2">Sensor Monitoring</h1>
          <p className="text-gray-600">
            Real-time sensor data and actuator control
          </p>
        </div>

        {/* Sensors Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Vibration Sensor */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Radio className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-gray-900">Vibration Sensor</h3>
                  <p className="text-sm text-gray-500">
                    Detects ground vibrations
                  </p>
                </div>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-sm ${vibrationStatus.color}`}
              >
                {vibrationStatus.label}
              </span>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-600">Current Value</span>
                  <span className="text-gray-900">
                    {Number(sensorData.vibration || 0).toFixed(2)}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 ${
                      Number(sensorData.vibration) >
                      Number(sensorData.vibrationThreshold)
                        ? "bg-red-500"
                        : "bg-blue-500"
                    }`}
                    style={{
                      width: `${Math.min(
                        (sensorData.vibration / 100) * 100,
                        100
                      )}%`,
                    }}
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-gray-200">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Threshold</span>
                  <span className="text-gray-900">
                    {sensorData.vibrationThreshold}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Ultrasonic Sensor */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Waves className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <h3 className="text-gray-900">Ultrasonic Sensor</h3>
                  <p className="text-sm text-gray-500">Measures distance</p>
                </div>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-sm ${ultrasonicStatus.color}`}
              >
                {ultrasonicStatus.label}
              </span>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-600">Current Value</span>
                  <span className="text-gray-900">
                    {Number(sensorData.ultrasonic || 0).toFixed(2)} cm
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 ${
                      Number(sensorData.ultrasonic) >
                      Number(sensorData.ultrasonicThreshold)
                        ? "bg-red-500"
                        : "bg-purple-500"
                    }`}
                    style={{
                      width: `${Math.min(
                        (sensorData.ultrasonic / 200) * 100,
                        100
                      )}%`,
                    }}
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-gray-200">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Threshold</span>
                  <span className="text-gray-900">
                    {sensorData.ultrasonicThreshold} cm
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Camera Feed - Animal Detection */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-gray-900">Animal Detection</h3>
                <p className="text-sm text-gray-500">
                  Real-time YOLO11 Detection
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-sm bg-green-100 text-green-600">
                {latestDetection ? "Active" : "Idle"}
              </span>
            </div>

            {latestDetection && latestDetection.image ? (
              <div className="space-y-4">
                {/* Image Display Only */}
                <div className="relative w-full bg-gray-100 rounded-lg overflow-hidden">
                  <img
                    src={`data:${latestDetection.image.contentType};base64,${latestDetection.image.data}`}
                    alt="Latest Detection"
                    className="w-full h-auto"
                    onError={(e) => {
                      e.target.style.display = "none";
                    }}
                  />
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-3">
                    <p className="text-white text-sm">
                      {new Date(latestDetection.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </div>

                {/* Animal Label Display */}
                {latestDetection.classification && (
                  <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-4 border border-green-100">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-gray-600 mb-1">
                          Detected Animal
                        </p>
                        <p className="text-lg font-bold text-gray-900 capitalize">
                          🐾 {latestDetection.classification.label}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-600 mb-1">Confidence</p>
                        <p className="text-lg font-bold text-green-600">
                          {(
                            latestDetection.classification.confidence * 100
                          ).toFixed(1)}
                          %
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Download Button */}
                <button
                  onClick={() => {
                    const link = document.createElement("a");
                    link.href = `data:${latestDetection.image.contentType};base64,${latestDetection.image.data}`;
                    link.download = `detection-${latestDetection._id}.jpg`;
                    link.click();
                  }}
                  className="w-full px-4 py-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Download Image
                </button>
              </div>
            ) : (
              <div className="w-full bg-gray-100 rounded-lg h-64 flex items-center justify-center">
                <div className="text-center">
                  <Camera className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-500">No detection yet</p>
                  <p className="text-xs text-gray-400 mt-1">
                    Waiting for first detection from Raspberry Pi...
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Threshold Configuration */}
        <div className="bg-white rounded-xl p-6 shadow-sm mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Settings className="w-6 h-6 text-gray-600" />
              <h2 className="text-gray-900">Threshold Configuration</h2>
            </div>
            {!editingThresholds ? (
              <button
                onClick={handleThresholdEdit}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Edit Thresholds
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={() => setEditingThresholds(false)}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleThresholdSave}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  Save Changes
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm text-gray-700 mb-2">
                Vibration Threshold
              </label>
              <input
                type="number"
                value={
                  editingThresholds
                    ? tempThresholds.vibration
                    : sensorData.vibrationThreshold
                }
                onChange={(e) =>
                  setTempThresholds((prev) => ({
                    ...prev,
                    vibration: Number(e.target.value),
                  }))
                }
                disabled={!editingThresholds}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none disabled:bg-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-700 mb-2">
                Ultrasonic Threshold (cm)
              </label>
              <input
                type="number"
                value={
                  editingThresholds
                    ? tempThresholds.ultrasonic
                    : sensorData.ultrasonicThreshold
                }
                onChange={(e) =>
                  setTempThresholds((prev) => ({
                    ...prev,
                    ultrasonic: Number(e.target.value),
                  }))
                }
                disabled={!editingThresholds}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none disabled:bg-gray-100"
              />
            </div>
          </div>
        </div>

        {/* Actuators */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Activity className="w-6 h-6 text-gray-600" />
              <h2 className="text-gray-900">Actuator Control</h2>
            </div>

            {/* Threshold status indicator */}
            <div
              className={`px-3 py-1 rounded-full text-sm ${
                Number(sensorData.vibration) >
                  Number(sensorData.vibrationThreshold) ||
                Number(sensorData.ultrasonic) >
                  Number(sensorData.ultrasonicThreshold)
                  ? "bg-red-100 text-red-600"
                  : "bg-green-100 text-green-600"
              }`}
            >
              {Number(sensorData.vibration) >
                Number(sensorData.vibrationThreshold) ||
              Number(sensorData.ultrasonic) >
                Number(sensorData.ultrasonicThreshold)
                ? "Thresholds Exceeded"
                : "Normal Range"}
            </div>
          </div>

          <div className="space-y-4">
            {/* Grove Speaker */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    actuators.speaker.active ||
                    (actuators.speaker.mode === "auto" &&
                      (Number(sensorData.vibration) >
                        Number(sensorData.vibrationThreshold) ||
                        Number(sensorData.ultrasonic) >
                          Number(sensorData.ultrasonicThreshold)))
                      ? "bg-gradient-to-br from-green-400 to-green-600 shadow-lg shadow-green-200"
                      : "bg-gradient-to-br from-gray-100 to-gray-300"
                  }`}
                >
                  <div className="relative flex items-center justify-center">
                    {(actuators.speaker.active ||
                      (actuators.speaker.mode === "auto" &&
                        (Number(sensorData.vibration) >
                          Number(sensorData.vibrationThreshold) ||
                          Number(sensorData.ultrasonic) >
                            Number(sensorData.ultrasonicThreshold)))) && (
                      <div className="absolute inset-0 rounded-full animate-pulse bg-white/20" />
                    )}
                    <Volume2
                      className={`w-5 h-5 ${
                        actuators.speaker.active ||
                        (actuators.speaker.mode === "auto" &&
                          (Number(sensorData.vibration) >
                            Number(sensorData.vibrationThreshold) ||
                            Number(sensorData.ultrasonic) >
                              Number(sensorData.ultrasonicThreshold)))
                          ? "text-white"
                          : "text-gray-500"
                      } transition-transform transform ${
                        actuators.speaker.active ||
                        (actuators.speaker.mode === "auto" &&
                          (Number(sensorData.vibration) >
                            Number(sensorData.vibrationThreshold) ||
                            Number(sensorData.ultrasonic) >
                              Number(sensorData.ultrasonicThreshold)))
                          ? "scale-110"
                          : "scale-100"
                      } relative z-10`}
                    />
                  </div>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-900">Speaker</h3>
                  <div className="space-y-0.5">
                    <p className="text-xs font-medium text-gray-900">
                      Status:{" "}
                      <span
                        className={
                          actuators.speaker.active ||
                          (actuators.speaker.mode === "auto" &&
                            (Number(sensorData.vibration) >
                              Number(sensorData.vibrationThreshold) ||
                              Number(sensorData.ultrasonic) >
                                Number(sensorData.ultrasonicThreshold)))
                            ? "text-green-600"
                            : "text-red-600"
                        }
                      >
                        {actuators.speaker.active ||
                        (actuators.speaker.mode === "auto" &&
                          (Number(sensorData.vibration) >
                            Number(sensorData.vibrationThreshold) ||
                            Number(sensorData.ultrasonic) >
                              Number(sensorData.ultrasonicThreshold)))
                          ? "ON"
                          : "OFF"}
                      </span>
                    </p>
                    {actuators.speaker.mode === "auto" && (
                      <div className="text-xs space-y-0.5">
                        <p
                          className={`font-medium ${
                            Number(sensorData.vibration) >
                              Number(sensorData.vibrationThreshold) ||
                            Number(sensorData.ultrasonic) >
                              Number(sensorData.ultrasonicThreshold)
                              ? "text-red-600"
                              : "text-green-600"
                          }`}
                        >
                          Auto Mode:{" "}
                          {Number(sensorData.vibration) >
                            Number(sensorData.vibrationThreshold) ||
                          Number(sensorData.ultrasonic) >
                            Number(sensorData.ultrasonicThreshold)
                            ? "Thresholds Exceeded - Turning ON"
                            : "Normal Range - Staying OFF"}
                        </p>
                        <p className="text-gray-500 text-[10px]">
                          Vibration: {Number(sensorData.vibration).toFixed(2)} /{" "}
                          {sensorData.vibrationThreshold}
                          <br />
                          Distance: {Number(sensorData.ultrasonic).toFixed(
                            2
                          )} / {sensorData.ultrasonicThreshold} cm
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <ModeToggle
                  checked={actuators.speaker.mode === "auto"}
                  onCheckedChange={(checked) =>
                    updateActuator(
                      "speaker",
                      actuators.speaker.active,
                      checked ? "auto" : "manual"
                    )
                  }
                />

                {actuators.speaker.mode === "manual" && (
                  <Switch
                    checked={actuators.speaker.active}
                    onCheckedChange={(checked) =>
                      updateActuator("speaker", checked, "manual")
                    }
                  />
                )}
              </div>
            </div>

            {/* Laser */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    actuators.laser.active
                      ? "bg-gradient-to-br from-red-400 to-red-600 shadow-lg shadow-red-200"
                      : "bg-gradient-to-br from-gray-100 to-gray-300"
                  }`}
                >
                  <div className="relative flex items-center justify-center">
                    {actuators.laser.active && (
                      <div className="absolute inset-0 rounded-full animate-pulse bg-white/20" />
                    )}
                    <Zap
                      className={`w-5 h-5 ${
                        actuators.laser.active ? "text-white" : "text-gray-500"
                      } transition-transform transform ${
                        actuators.laser.active ? "scale-110" : "scale-100"
                      } relative z-10`}
                    />
                  </div>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-900">Laser</h3>
                  <div className="space-y-0.5">
                    <p className="text-xs font-medium text-gray-900">
                      Status:{" "}
                      <span
                        className={
                          actuators.laser.active
                            ? "text-green-600"
                            : "text-red-600"
                        }
                      >
                        {actuators.laser.active ? "ON" : "OFF"}
                      </span>
                    </p>
                    {actuators.laser.mode === "auto" && (
                      <div className="text-xs space-y-0.5">
                        <p
                          className={`font-medium ${
                            Number(sensorData.vibration) >
                              Number(sensorData.vibrationThreshold) ||
                            Number(sensorData.ultrasonic) >
                              Number(sensorData.ultrasonicThreshold)
                              ? "text-red-600"
                              : "text-green-600"
                          }`}
                        >
                          Auto Mode:{" "}
                          {Number(sensorData.vibration) >
                            Number(sensorData.vibrationThreshold) ||
                          Number(sensorData.ultrasonic) >
                            Number(sensorData.ultrasonicThreshold)
                            ? "Thresholds Exceeded - Turning ON"
                            : "Normal Range - Staying OFF"}
                        </p>
                        <p className="text-gray-500 text-[10px]">
                          Vibration: {Number(sensorData.vibration).toFixed(2)} /{" "}
                          {sensorData.vibrationThreshold}
                          <br />
                          Distance: {Number(sensorData.ultrasonic).toFixed(
                            2
                          )} / {sensorData.ultrasonicThreshold} cm
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <ModeToggle
                  checked={actuators.laser.mode === "auto"}
                  onCheckedChange={(checked) =>
                    updateActuator(
                      "laser",
                      actuators.laser.active,
                      checked ? "auto" : "manual"
                    )
                  }
                />

                {actuators.laser.mode === "manual" && (
                  <Switch
                    checked={actuators.laser.active}
                    onCheckedChange={(checked) =>
                      updateActuator("laser", checked, "manual")
                    }
                  />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Image List Modal */}
        {showImageList && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col">
              {/* Modal Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200">
                <h2 className="text-2xl font-bold text-gray-900">
                  Detection History
                </h2>
                <div className="flex items-center gap-2">
                  {allDetections.length > 0 && (
                    <button
                      onClick={downloadAllImages}
                      disabled={downloadingAll || loadingImages}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 transition-colors flex items-center gap-2"
                    >
                      {downloadingAll ? (
                        <>
                          <Loader className="w-4 h-4 animate-spin" />
                          Downloading...
                        </>
                      ) : (
                        <>
                          <Download className="w-4 h-4" />
                          Download All ({allDetections.length})
                        </>
                      )}
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setShowImageList(false);
                      setFullscreenImage(null);
                    }}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <X className="w-6 h-6 text-gray-600" />
                  </button>
                </div>
              </div>

              {/* Modal Content */}
              <div className="overflow-auto flex-1 p-6">
                {loadingImages ? (
                  <div className="flex items-center justify-center h-64">
                    <div className="text-center">
                      <Loader className="w-12 h-12 animate-spin text-indigo-600 mx-auto mb-2" />
                      <p className="text-gray-600">Loading detections...</p>
                    </div>
                  </div>
                ) : allDetections.length === 0 ? (
                  <div className="flex items-center justify-center h-64">
                    <div className="text-center">
                      <Camera className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-600">
                        No detections found in database
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {allDetections.map((detection) => (
                      <div
                        key={detection._id}
                        className="group relative bg-gray-100 rounded-lg overflow-hidden cursor-pointer hover:shadow-lg transition-all"
                      >
                        {detection.image ? (
                          <>
                            {/* Thumbnail Image */}
                            <img
                              src={`data:${detection.image.contentType};base64,${detection.image.data}`}
                              alt={
                                detection.classification?.label || "Detection"
                              }
                              className="w-full h-48 object-cover group-hover:brightness-75 transition-all"
                            />

                            {/* Overlay with Info */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
                              <div className="text-white">
                                <p className="font-semibold capitalize text-sm">
                                  {detection.classification?.label || "Unknown"}
                                </p>
                                <p className="text-xs text-gray-300">
                                  {detection.classification?.confidence
                                    ? (
                                        detection.classification.confidence *
                                        100
                                      ).toFixed(1)
                                    : "0"}
                                  % confidence
                                </p>
                                <p className="text-xs text-gray-400 mt-1">
                                  {new Date(
                                    detection.timestamp
                                  ).toLocaleString()}
                                </p>
                              </div>

                              {/* Action Buttons */}
                              <div className="flex gap-2 mt-3">
                                <button
                                  onClick={() => setFullscreenImage(detection)}
                                  className="flex-1 px-2 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-medium flex items-center justify-center gap-1 transition-colors"
                                >
                                  <Maximize2 className="w-3 h-3" />
                                  View
                                </button>
                                <button
                                  onClick={() => downloadSingleImage(detection)}
                                  className="flex-1 px-2 py-1 bg-green-600 hover:bg-green-700 text-white rounded text-xs font-medium flex items-center justify-center gap-1 transition-colors"
                                >
                                  <Download className="w-3 h-3" />
                                  Save
                                </button>
                              </div>
                            </div>

                            {/* Badge */}
                            <div className="absolute top-2 right-2 bg-indigo-600 text-white px-2 py-1 rounded-md text-xs font-semibold">
                              {detection.classification?.confidence
                                ? (
                                    detection.classification.confidence * 100
                                  ).toFixed(0)
                                : "0"}
                              %
                            </div>
                          </>
                        ) : (
                          <div className="w-full h-48 bg-gray-300 flex items-center justify-center">
                            <Camera className="w-8 h-8 text-gray-500" />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Fullscreen Image View */}
        {fullscreenImage && (
          <div className="fixed inset-0 bg-black z-50 flex items-center justify-center p-4">
            {/* Close and Download Buttons - Top Right */}
            <div className="absolute top-4 right-4 flex gap-3 z-50">
              <button
                onClick={() => downloadSingleImage(fullscreenImage)}
                className="p-3 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors shadow-lg flex items-center gap-2"
                title="Download image"
              >
                <Download className="w-5 h-5" />
                <span className="text-sm font-medium">Download</span>
              </button>
              <button
                onClick={() => setFullscreenImage(null)}
                className="p-3 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors shadow-lg"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Image Container */}
            <div className="flex flex-col items-center justify-center w-full h-full">
              <img
                src={
                  fullscreenImage.isLocalFile
                    ? fullscreenImage.imagePath
                    : `data:${fullscreenImage.image.contentType};base64,${fullscreenImage.image.data}`
                }
                alt="Fullscreen Detection"
                className="max-w-full max-h-[85vh] object-contain"
              />

              {/* Image Info - Bottom */}
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-75 text-white px-6 py-3 rounded-lg max-w-md text-center">
                <p className="text-lg font-semibold capitalize">
                  {fullscreenImage.classification?.label || "Unknown"}
                </p>
                <p className="text-sm text-gray-300 mt-1">
                  Confidence:{" "}
                  <span className="font-semibold">
                    {fullscreenImage.classification?.confidence
                      ? (
                          fullscreenImage.classification.confidence * 100
                        ).toFixed(1)
                      : "0"}
                    %
                  </span>
                </p>
                <p className="text-xs text-gray-400 mt-2">
                  {new Date(fullscreenImage.timestamp).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Saved Images Modal */}
        {showSavedImages && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col">
              {/* Modal Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    Saved Images from Local Folders
                  </h2>
                  <p className="text-sm text-gray-600 mt-1">
                    Images automatically saved by category
                  </p>
                </div>
                <button
                  onClick={() => {
                    setShowSavedImages(false);
                    setFullscreenImage(null);
                  }}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-6 h-6 text-gray-600" />
                </button>
              </div>

              {/* Category Filter */}
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                <div className="flex gap-2 flex-wrap">
                  <button
                    onClick={() => setSelectedCategory("all")}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      selectedCategory === "all"
                        ? "bg-indigo-600 text-white"
                        : "bg-white text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    All ({savedImages.length})
                  </button>
                  {[...new Set(savedImages.map((img) => img.category))].map(
                    (category) => {
                      const count = savedImages.filter(
                        (img) => img.category === category
                      ).length;
                      return (
                        <button
                          key={category}
                          onClick={() => setSelectedCategory(category)}
                          className={`px-4 py-2 rounded-lg font-medium transition-colors capitalize ${
                            selectedCategory === category
                              ? "bg-green-600 text-white"
                              : "bg-white text-gray-700 hover:bg-gray-100"
                          }`}
                        >
                          {category} ({count})
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              {/* Modal Content */}
              <div className="overflow-auto flex-1 p-6">
                {loadingSavedImages ? (
                  <div className="flex items-center justify-center h-64">
                    <div className="text-center">
                      <Loader className="w-12 h-12 animate-spin text-green-600 mx-auto mb-2" />
                      <p className="text-gray-600">Loading saved images...</p>
                    </div>
                  </div>
                ) : savedImages.length === 0 ? (
                  <div className="flex items-center justify-center h-64">
                    <div className="text-center">
                      <Camera className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-600">No saved images found</p>
                      <p className="text-sm text-gray-500 mt-2">
                        Images will be automatically saved when detected by Pi
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {savedImages
                      .filter(
                        (img) =>
                          selectedCategory === "all" ||
                          img.category === selectedCategory
                      )
                      .map((image, index) => (
                        <div
                          key={index}
                          className="group relative bg-gray-100 rounded-lg overflow-hidden cursor-pointer hover:shadow-lg transition-all"
                          onClick={() => {
                            // Create a fullscreen object similar to database images
                            setFullscreenImage({
                              image: {
                                contentType: "image/jpeg",
                                data: null, // Will use URL instead
                              },
                              imagePath: `http://localhost:3001${image.path}`,
                              classification: {
                                label: image.category,
                                confidence: 1,
                              },
                              timestamp: image.timestamp,
                              isLocalFile: true,
                            });
                          }}
                        >
                          {/* Thumbnail Image */}
                          <img
                            src={`http://localhost:3001${image.path}`}
                            alt={image.category}
                            className="w-full h-48 object-cover group-hover:brightness-75 transition-all"
                          />

                          {/* Overlay with Info */}
                          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
                            <div className="text-white">
                              <p className="font-semibold capitalize text-sm">
                                {image.category}
                              </p>
                              <p className="text-xs text-gray-300 mt-1">
                                {new Date(image.timestamp).toLocaleString()}
                              </p>
                            </div>
                          </div>

                          {/* Category Badge */}
                          <div className="absolute top-2 right-2 bg-green-600 text-white px-2 py-1 rounded-md text-xs font-semibold capitalize">
                            {image.category}
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
