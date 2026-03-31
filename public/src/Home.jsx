import React from "react";
import { useNavigate } from "react-router-dom";
import NavBar from "./Navbar";

export default function Home() {
  const navigate = useNavigate();

  return (
    <>
      <NavBar />

      {/* Hero Section */}
      <div className="container vh-100 d-flex flex-column align-items-center justify-content-center text-center">
        <h1 className="display-3 fw-bold text-dark mb-3">
          Smart Report Generator
        </h1>
        <p className="lead text-muted mb-5 col-md-8">
          Upload your medical images and instantly generate detailed AI-powered reports.  
          View, track, and manage all your uploaded files with ease.
        </p>

        {/* Button Group */}
        <div className="d-flex gap-3 flex-wrap justify-content-center">
          <button
            className="btn btn-lg btn-outline-primary px-4 py-2 shadow-sm rounded-pill"
            onClick={() => navigate("/getuploaded")}
          >
            <i className="bi bi-collection me-2"></i>
            View Uploaded Files
          </button>

          <button
            className="btn btn-lg btn-primary px-4 py-2 shadow-sm rounded-pill"
            onClick={() => navigate("/upload")}
          >
            <i className="bi bi-cloud-upload me-2"></i>
            Upload Image & Generate Report
          </button>
        </div>
      </div>

      {/* Footer */}
      <footer className="text-center py-3 border-top text-muted small">
        © {new Date().getFullYear()} Smart Report Generator · All rights reserved
      </footer>
    </>
  );
}
