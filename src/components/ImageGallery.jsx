import { useState, useEffect } from "react";
import { Header } from "./Header";
import { imageAPI } from "../utils/api";
import {
  Camera,
  Download,
  X,
  Maximize2,
  Loader,
  Filter,
  Grid3x3,
  List,
} from "lucide-react";

export function ImageGallery({ user, onLogout }) {
  const [savedImages, setSavedImages] = useState([]);
  const [loadingImages, setLoadingImages] = useState(true);
  const [fullscreenImage, setFullscreenImage] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [viewMode, setViewMode] = useState("grid"); // grid or list

  useEffect(() => {
    fetchSavedImages();
  }, []);

  const fetchSavedImages = async () => {
    try {
      setLoadingImages(true);
      const data = await imageAPI.getSavedImages();
      if (data && Array.isArray(data)) {
        setSavedImages(data);
        console.log(`Loaded ${data.length} saved images from local folders`);
      }
    } catch (error) {
      console.error("Error fetching saved images:", error);
    } finally {
      setLoadingImages(false);
    }
  };

  const downloadSingleImage = (imagePath, category) => {
    try {
      const link = document.createElement("a");
      link.href = `http://localhost:3001${imagePath}`;
      link.download = `${category}-${Date.now()}.jpg`;
      link.target = "_blank";
      link.click();
    } catch (error) {
      console.error("Error downloading image:", error);
    }
  };

  const categories = [
    "all",
    ...new Set(savedImages.map((img) => img.category)),
  ];
  const filteredImages =
    selectedCategory === "all"
      ? savedImages
      : savedImages.filter((img) => img.category === selectedCategory);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header user={user} onLogout={onLogout} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            🖼️ Image Gallery
          </h1>
          <p className="text-gray-600">
            Browse all detected animal images saved from your Raspberry Pi
          </p>
        </div>

        {/* Stats and Controls */}
        <div className="bg-white rounded-xl p-6 shadow-sm mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            {/* Stats */}
            <div className="flex items-center gap-6">
              <div>
                <p className="text-sm text-gray-600">Total Images</p>
                <p className="text-2xl font-bold text-indigo-600">
                  {savedImages.length}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Categories</p>
                <p className="text-2xl font-bold text-green-600">
                  {categories.length - 1}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Filtered</p>
                <p className="text-2xl font-bold text-purple-600">
                  {filteredImages.length}
                </p>
              </div>
            </div>

            {/* View Mode Toggle */}
            <div className="flex gap-2">
              <button
                onClick={() => setViewMode("grid")}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === "grid"
                    ? "bg-indigo-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
                title="Grid View"
              >
                <Grid3x3 className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === "list"
                    ? "bg-indigo-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
                title="List View"
              >
                <List className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Category Filter */}
        <div className="bg-white rounded-xl p-6 shadow-sm mb-6">
          <div className="flex items-center gap-3 mb-4">
            <Filter className="w-5 h-5 text-gray-600" />
            <h2 className="text-lg font-semibold text-gray-900">
              Filter by Category
            </h2>
          </div>
          <div className="flex gap-2 flex-wrap">
            {categories.map((category) => {
              const count =
                category === "all"
                  ? savedImages.length
                  : savedImages.filter((img) => img.category === category)
                      .length;
              return (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    selectedCategory === category
                      ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  <span className="capitalize">{category}</span>
                  <span className="ml-2 opacity-75">({count})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Images Grid/List */}
        {loadingImages ? (
          <div className="flex items-center justify-center h-64 bg-white rounded-xl">
            <div className="text-center">
              <Loader className="w-12 h-12 animate-spin text-indigo-600 mx-auto mb-4" />
              <p className="text-gray-600">Loading images...</p>
            </div>
          </div>
        ) : savedImages.length === 0 ? (
          <div className="flex items-center justify-center h-64 bg-white rounded-xl">
            <div className="text-center">
              <Camera className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-xl text-gray-600 mb-2">No images found</p>
              <p className="text-sm text-gray-500">
                Images will appear here when detected by your Raspberry Pi
              </p>
            </div>
          </div>
        ) : filteredImages.length === 0 ? (
          <div className="flex items-center justify-center h-64 bg-white rounded-xl">
            <div className="text-center">
              <Filter className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-xl text-gray-600 mb-2">
                No images in this category
              </p>
              <p className="text-sm text-gray-500">
                Try selecting a different category
              </p>
            </div>
          </div>
        ) : viewMode === "grid" ? (
          /* Grid View */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredImages.map((image, index) => (
              <div
                key={index}
                className="group relative bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
              >
                {/* Image */}
                <div className="relative aspect-video bg-gray-100">
                  <img
                    src={`http://localhost:3001${image.path}`}
                    alt={image.category}
                    className="w-full h-full object-cover"
                  />

                  {/* Overlay on Hover */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <p className="text-white font-semibold capitalize mb-2">
                        {image.category}
                      </p>
                      <div className="flex gap-2">
                        <button
                          onClick={() =>
                            setFullscreenImage({
                              imagePath: `http://localhost:3001${image.path}`,
                              category: image.category,
                              timestamp: image.timestamp,
                              isLocalFile: true,
                            })
                          }
                          className="flex-1 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors"
                        >
                          <Maximize2 className="w-4 h-4" />
                          View
                        </button>
                        <button
                          onClick={() =>
                            downloadSingleImage(image.path, image.category)
                          }
                          className="flex-1 px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors"
                        >
                          <Download className="w-4 h-4" />
                          Save
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Category Badge */}
                  <div className="absolute top-3 right-3 bg-indigo-600 text-white px-3 py-1 rounded-full text-xs font-semibold capitalize shadow-lg">
                    {image.category}
                  </div>
                </div>

                {/* Info */}
                <div className="p-4">
                  <p className="text-sm text-gray-600 mb-1">
                    {new Date(image.timestamp).toLocaleDateString()}
                  </p>
                  <p className="text-xs text-gray-500">
                    {new Date(image.timestamp).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* List View */
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Preview
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Date & Time
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredImages.map((image, index) => (
                  <tr
                    key={index}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <img
                        src={`http://localhost:3001${image.path}`}
                        alt={image.category}
                        className="w-24 h-16 object-cover rounded-lg shadow-sm"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-indigo-100 text-indigo-800 capitalize">
                        {image.category}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {new Date(image.timestamp).toLocaleDateString()}
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(image.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() =>
                            setFullscreenImage({
                              imagePath: `http://localhost:3001${image.path}`,
                              category: image.category,
                              timestamp: image.timestamp,
                              isLocalFile: true,
                            })
                          }
                          className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
                        >
                          <Maximize2 className="w-4 h-4" />
                          View
                        </button>
                        <button
                          onClick={() =>
                            downloadSingleImage(image.path, image.category)
                          }
                          className="px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
                        >
                          <Download className="w-4 h-4" />
                          Download
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Fullscreen Image View */}
        {fullscreenImage && (
          <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4">
            {/* Close Button - Top Right */}
            <button
              onClick={() => setFullscreenImage(null)}
              className="absolute top-4 right-4 p-3 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors shadow-lg z-10"
              title="Close"
            >
              <X className="w-6 h-6" />
            </button>

            {/* Download Button - Top Left */}
            <button
              onClick={() =>
                downloadSingleImage(
                  fullscreenImage.imagePath.replace(
                    "http://localhost:3001",
                    ""
                  ),
                  fullscreenImage.category
                )
              }
              className="absolute top-4 left-4 p-3 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors shadow-lg z-10 flex items-center gap-2"
              title="Download"
            >
              <Download className="w-6 h-6" />
              <span className="text-sm font-medium">Download</span>
            </button>

            {/* Image */}
            <div className="flex flex-col items-center justify-center w-full h-full">
              <img
                src={fullscreenImage.imagePath}
                alt="Fullscreen"
                className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl"
              />

              {/* Image Info - Bottom */}
              <div className="mt-6 bg-black/75 text-white px-6 py-4 rounded-lg max-w-md text-center">
                <p className="text-2xl font-bold capitalize mb-2">
                  {fullscreenImage.category}
                </p>
                <p className="text-sm text-gray-300">
                  {new Date(fullscreenImage.timestamp).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
