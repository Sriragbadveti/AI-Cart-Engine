const multer = require("multer");
const ImageKit = require("imagekit");
const { v4: uuidv4 } = require("uuid");
// configure multer to keep files in memory so we can forward them to ImageKit
const storage = multer.memoryStorage();
const upload = multer({ storage });

// ImageKit initialization; keys should be provided via environment variables
const imagekit = new ImageKit({
  publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
  urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT, // e.g. "https://ik.imagekit.io/your_imagekit_id"
});

/**
 * Uploads a file object produced by multer to ImageKit.
 * @param {object} file - multer file object (with buffer, originalname, mimetype, etc.)
 * @param {object} [options] - additional ImageKit upload options (folder, tags, etc.)
 * @returns {Promise<object>} - response from ImageKit
 */
async function uploadToImageKit(file, options = {}) {
  if (!file || !file.buffer) {
    throw new Error("No file provided for upload");
  }

  // convert buffer to base64 string as required by ImageKit
  const base64 = file.buffer.toString("base64");
  const params = {
    file: base64,
    fileName: uuidv4(),
    ...options,
  };

  return imagekit.upload(params);
}

/**
 * Deletes a file from ImageKit using its fileId
 * @param {string} fileId
 * @returns {Promise<object>}
 */
async function deleteFromImageKit(fileId) {
  if (!fileId) {
    throw new Error("fileId is required to delete an image");
  }
  return imagekit.deleteFile(fileId);
}

module.exports = {
  upload,
  uploadToImageKit,
  deleteFromImageKit,
};
