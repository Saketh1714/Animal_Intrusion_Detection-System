import { useState, useEffect, useMemo } from "react";
import { Header } from "./Header";
import { sensorAPI } from "../utils/api";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { List, BarChart3, Download, Calendar } from "lucide-react";

export function Dashboard({ user, onLogout }) {
  const [viewMode, setViewMode] = useState("list");
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Initial load
    loadReadings();

    // Refresh data every 5 seconds
    const interval = setInterval(loadReadings, 5000);

    // Cleanup interval on unmount
    return () => clearInterval(interval);
  }, []); // Empty dependency array means this effect runs once on mount

  // Debug log when readings change
  useEffect(() => {
    console.log("Current readings:", readings);
  }, [readings]);

  const loadReadings = async () => {
    try {
      setError(null);
      setLoading(true);

      // Direct fetch to ensure we're getting data
      const response = await fetch(
        "http://localhost:3001/api/sensors/history?limit=100",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await response.json();
      console.log("Raw server response:", data);

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch sensor data");
      }

      // Process the sensor data
      const sensorData = data.data || [];

      if (!Array.isArray(sensorData) || sensorData.length === 0) {
        console.log("No sensor data available");
        setReadings([]);
        setError("No sensor data available in the database");
      } else {
        console.log("Found sensor readings:", sensorData.length);
        // Process each reading
        const processedData = sensorData.map((reading) => {
          // Ensure all values are properly parsed
          const processed = {
            id: reading.id || reading._id || Date.now().toString(),
            timestamp: new Date(reading.timestamp).toISOString(),
            vibration: Number(reading.vibration || 0).toFixed(2),
            ultrasonic: Number(reading.ultrasonic || 0).toFixed(2),
            node_id: reading.node_id || "1",
          };
          console.log("Processed reading:", processed);
          return processed;
        });

        // Sort by timestamp (newest first)
        const sortedData = processedData.sort(
          (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
        );

        console.log("First reading:", sortedData[0]);
        console.log("Total readings:", sortedData.length);

        if (sortedData.length > 0) {
          setReadings(sortedData);
          setError(null);
        } else {
          setError("Data format error");
          setReadings([]);
        }
      }
    } catch (error) {
      console.error("Error loading readings:", error);
      setError(error.message || "Failed to load sensor data");
      setReadings([]);
    } finally {
      setLoading(false);
    }
  };
  const exportToCSV = () => {
    // Create CSV content
    const headers = ["Timestamp", "Date", "Time", "Vibration", "Ultrasonic"];
    const rows = readings.map((reading) => {
      const date = new Date(reading.timestamp);
      return [
        reading.timestamp,
        date.toLocaleDateString(),
        date.toLocaleTimeString(),
        reading.vibration.toFixed(2),
        reading.ultrasonic.toFixed(2),
      ];
    });

    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.join(",")),
    ].join("\n");

    // Create and download file
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `sensor_readings_${Date.now()}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url); // Clean up the URL object
  };

  const formatChartData = () => {
    try {
      if (!Array.isArray(readings) || readings.length === 0) {
        console.log("No readings available for chart");
        return [];
      }

      // Create a memoized array of the last 20 readings
      const chartData = React.useMemo(() => {
        // Sort readings by timestamp (oldest to newest) and take last 20 readings
        const sortedReadings = [...readings]
          .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
          .slice(-20);

        return sortedReadings.map((reading) => {
          // Ensure we have valid numbers for both sensors
          const vibrationValue = parseFloat(reading.vibration);
          const ultrasonicValue = parseFloat(reading.ultrasonic);

          return {
            time: new Date(reading.timestamp).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
            }),
            vibration: !isNaN(vibrationValue)
              ? Number(vibrationValue.toFixed(2))
              : 0,
            ultrasonic: !isNaN(ultrasonicValue)
              ? Number(ultrasonicValue.toFixed(2))
              : 0,
          };
        });
      }, [readings]);

      console.log("Formatted chart data:", chartData);
      return chartData;
    } catch (error) {
      console.error("Error formatting chart data:", error);
      return [];
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header user={user} onLogout={onLogout} />
        <div className="flex items-center justify-center h-96">
          <div className="text-gray-600">Loading dashboard data...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header user={user} onLogout={onLogout} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-gray-900 mb-2">Dashboard</h1>
          <p className="text-gray-600">Sensor data history and analytics</p>
          {error && (
            <div className="mt-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="bg-white rounded-xl p-4 shadow-sm mb-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex gap-2">
              <button
                onClick={() => setViewMode("list")}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                  viewMode === "list"
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                <List className="w-4 h-4" />
                List View
              </button>
              <button
                onClick={() => setViewMode("chart")}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                  viewMode === "chart"
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                Chart View
              </button>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  window.location.reload();
                }}
                className="w-10 h-10 flex items-center justify-center bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-colors"
                title="Refresh"
              >
                <Calendar className="w-5 h-5" />
              </button>
              <button
                onClick={exportToCSV}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors transition-opacity"
              >
                <Download className="w-4 h-4" />
                Export CSV
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="bg-white rounded-xl p-12 shadow-sm text-center">
            <div className="text-gray-400 mb-4">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-gray-900 mx-auto"></div>
            </div>
            <h3 className="text-gray-900 mb-2">Loading Data...</h3>
            <p className="text-gray-600">
              Please wait while we fetch the sensor readings.
            </p>
          </div>
        ) : readings.length === 0 ? (
          <div className="bg-white rounded-xl p-12 shadow-sm text-center">
            <div className="text-gray-400 mb-4">
              <BarChart3 className="w-16 h-16 mx-auto" />
            </div>
            <h3 className="text-gray-900 mb-2">No Data Available</h3>
            <p className="text-gray-600">
              {error ||
                "Sensor readings will appear here once data is collected."}
            </p>
          </div>
        ) : (
          <>
            {viewMode === "list" ? (
              <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-6 py-4 text-left text-sm text-gray-700">
                          Timestamp
                        </th>
                        <th className="px-6 py-4 text-left text-sm text-gray-700">
                          Date
                        </th>
                        <th className="px-6 py-4 text-left text-sm text-gray-700">
                          Time
                        </th>
                        <th className="px-6 py-4 text-right text-sm text-gray-700">
                          Vibration
                        </th>
                        <th className="px-6 py-4 text-right text-sm text-gray-700">
                          Ultrasonic (cm)
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {readings.map((reading, index) => {
                        const date = new Date(reading.timestamp);
                        const vibrationValue = parseFloat(reading.vibration);
                        const ultrasonicValue = parseFloat(reading.ultrasonic);

                        return (
                          <tr
                            key={reading.id || index}
                            className="hover:bg-gray-50 transition-colors"
                          >
                            <td className="px-6 py-4 text-sm text-gray-600">
                              {date.toISOString()}
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-900">
                              {date.toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-900">
                              {date.toLocaleTimeString()}
                            </td>
                            <td className="px-6 py-4 text-sm text-right">
                              <span
                                className={`px-2 py-1 rounded ${
                                  vibrationValue > 60
                                    ? "bg-red-100 text-red-700"
                                    : "bg-green-100 text-green-700"
                                }`}
                              >
                                {vibrationValue.toFixed(2)}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-sm text-right">
                              <span
                                className={`px-2 py-1 rounded ${
                                  ultrasonicValue > 100
                                    ? "bg-red-100 text-red-700"
                                    : "bg-green-100 text-green-700"
                                }`}
                              >
                                {ultrasonicValue.toFixed(2)}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
                  <p className="text-sm text-gray-600">
                    Showing {readings.length} readings
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <h2 className="text-gray-900 mb-6">Sensor Data Trends</h2>

                {formatChartData().length > 0 ? (
                  <>
                    <div className="mb-8">
                      <h3 className="text-gray-700 mb-4">Vibration Sensor</h3>
                      <div className="w-full h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={formatChartData()}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis
                              dataKey="time"
                              tick={{ fontSize: 12 }}
                              interval="preserveStartEnd"
                            />
                            <YAxis
                              tick={{ fontSize: 12 }}
                              domain={[0, "auto"]}
                            />
                            <Tooltip />
                            <Legend />
                            <Line
                              type="monotone"
                              dataKey="vibration"
                              name="Vibration"
                              stroke="#3b82f6"
                              strokeWidth={2}
                              dot={{ r: 3 }}
                              activeDot={{ r: 5 }}
                              isAnimationActive={false}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-gray-700 mb-4">Ultrasonic Sensor</h3>
                      <div className="w-full h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={formatChartData()}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis
                              dataKey="time"
                              tick={{ fontSize: 12 }}
                              interval="preserveStartEnd"
                            />
                            <YAxis
                              tick={{ fontSize: 12 }}
                              domain={[0, "auto"]}
                            />
                            <Tooltip />
                            <Legend />
                            <Line
                              type="monotone"
                              dataKey="ultrasonic"
                              name="Ultrasonic"
                              stroke="#8b5cf6"
                              strokeWidth={2}
                              dot={{ r: 3 }}
                              activeDot={{ r: 5 }}
                              isAnimationActive={false}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-center p-8">
                    <p className="text-gray-600">
                      No sensor data available for charts
                    </p>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {/* Stats Summary */}
        {readings.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-6">
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <p className="text-sm text-gray-600 mb-2">Total Readings</p>
              <p className="text-3xl text-gray-900">{readings.length}</p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <p className="text-sm text-gray-600 mb-2">Avg Vibration</p>
              <p className="text-3xl text-gray-900">
                {readings.length > 0
                  ? (
                      readings.reduce(
                        (sum, r) => sum + (Number(r.vibration) || 0),
                        0
                      ) / readings.length
                    ).toFixed(2)
                  : "0.00"}
              </p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <p className="text-sm text-gray-600 mb-2">Avg Ultrasonic</p>
              <p className="text-3xl text-gray-900">
                {readings.length > 0
                  ? (
                      readings.reduce(
                        (sum, r) => sum + (Number(r.ultrasonic) || 0),
                        0
                      ) / readings.length
                    ).toFixed(2)
                  : "0.00"}
              </p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <p className="text-sm text-gray-600 mb-2">Last Updated</p>
              <p className="text-lg text-gray-900">
                {new Date(readings[0].timestamp).toLocaleTimeString()}
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
