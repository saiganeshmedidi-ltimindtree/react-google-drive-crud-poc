import React, { useRef, useState } from "react";
import axios from "axios";
import DataTable from "./components/DataTable";
import { Button, Snackbar } from "@mui/material";
import LinearProgressWithLabel from "./components/LinearProgressWithLabel";

const FileUploader = ({ accessToken }) => {
  const [files, setFiles] = useState([]);
  const [open, setOpen] = useState(false);
  const [snackMessage, setSnackMessage] = useState("Success!");
  const [uploadingFiles, setUploadingFiles] = useState([]);
  const abortControllers = useRef({});

  const uploadFile = (file) => {
    const controller = new AbortController();
    abortControllers.current[file.name] = controller;

    const metadata = {
      name: file.name,
      mimeType: file.type,
    };

    const form = new FormData();
    form.append(
      "metadata",
      new Blob([JSON.stringify(metadata)], { type: "application/json" })
    );
    form.append("file", file);

    setUploadingFiles((prev) => [...prev, { name: file.name, progress: 0 }]);

    axios
      .post(
        "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart",
        form,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "multipart/form-data",
          },
          signal: controller.signal,
          onUploadProgress: (event) => {
            if (event.lengthComputable) {
              const percent = Math.round((event.loaded / event.total) * 100);
              setUploadingFiles((prev) =>
                prev.map((u) =>
                  u.name === file.name ? { ...u, progress: percent } : u
                )
              );
            }
          },
        }
      )
      .then((res) => {
        console.log("File uploaded:", res.data);
        setOpen(true);
        setSnackMessage("Uploaded: " + file.name);
        readFiles();
      })
      .catch((err) => {
        if (axios.isCancel(err) || err.name === "CanceledError") {
          console.log(`Upload cancelled: ${file.name}`);
          setSnackMessage("Upload cancelled: " + file.name);
          setOpen(true);
        } else {
          console.error(`Error uploading ${file.name}:`, err);
        }
      })
      .finally(() => {
        setUploadingFiles((prev) => prev.filter((u) => u.name !== file.name));
        delete abortControllers.current[file.name];
      });
  };

  const cancelUpload = (fileName) => {
    if (abortControllers.current[fileName]) {
      abortControllers.current[fileName].abort();
    }
  };

  const readFiles = () => {
    axios
      .get("https://www.googleapis.com/drive/v3/files", {
        headers: { Authorization: `Bearer ${accessToken}` },
      })
      .then((res) => setFiles(res.data.files))
      .catch((err) => console.error("Error reading files:", err));
  };

  const downloadFile = (fileId, fileName) => {
    axios
      .get(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
        headers: { Authorization: `Bearer ${accessToken}` },
        responseType: "blob",
      })
      .then((res) => {
        const url = window.URL.createObjectURL(new Blob([res.data]));
        const a = document.createElement("a");
        a.href = url;
        a.download = fileName;
        a.click();
        window.URL.revokeObjectURL(url);
      })
      .catch((err) => console.error("Download error:", err));
  };

  const deleteFile = (fileId) => {
    axios
      .delete(`https://www.googleapis.com/drive/v3/files/${fileId}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      })
      .then((res) => {
        if (res.status === 204) {
          setOpen(true);
          setSnackMessage("File deleted");
          setFiles((prev) => prev.filter((file) => file.id !== fileId));
        } else {
          throw new Error("Failed to delete file");
        }
      })
      .catch((err) => console.error("Delete error:", err));
  };

  return (
    <div>
      <Button variant="contained" component="label">
        <span>Upload File</span>
        <input
          type="file"
          hidden
          multiple
          onChange={(e) => {
            const files = Array.from(e.target.files);
            files.forEach(uploadFile);
          }}
        />
      </Button>

      <ul>
        {uploadingFiles.map((file) => (
          <li key={file.name}>
            Uploading: {file.name}
            <LinearProgressWithLabel value={file.progress} />
            <button onClick={() => cancelUpload(file.name)}>Cancel</button>
          </li>
        ))}
      </ul>

      <hr />
      <Button onClick={readFiles} variant="contained">
        Get list
      </Button>
      <hr />
      {files.length ? <DataTable
        data={files}
        onClickDownloadHandler={(id, name) => downloadFile(id, name)}
        onClickDeleteHandler={(id) => deleteFile(id)}
      /> : null}

      <Snackbar open={open} autoHideDuration={5000} message={snackMessage} />
    </div>
  );
};

export default FileUploader;
