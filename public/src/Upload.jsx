import React, { useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { jwtDecode } from "jwt-decode";
import Navbar from "./Navbar";

function Upload() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [report, setReport] = useState(null);
  const [type, setType] = useState(null);
  const [loading, setLoading] = useState(false);
  const [imagePath, setImagePath] = useState("");

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));

      let displayName = selectedFile.name;
      const fullPath = `D:\\cxr report generation\\images\\images_normalized\\${displayName}`;
      setImagePath(fullPath);
    } else {
      setFile(null);
      setPreview(null);
      setImagePath("");
    }
    setReport("");
    setType(null); // ✅ clear previous type
  };

  const handleGetReports = async () => {
    if (!file) {
      alert("Please select an image first!");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post("http://localhost:4000/get-report", {
        imagePath: imagePath,
      });

      if (res.data?.report?.reportText) {
        const reportText = res.data.report.reportText;
        setReport(reportText);
        //console.log(res.data.report.type,"bikhil")
        setType(res.data.report.type); // already correct

        const token = Cookies.get("jwt");
        if (token) {
          const decoded = jwtDecode(token);

          const getmail = await axios.post(
            "http://localhost:4000/get-mail",
            { decodedId: decoded.id }
          );

          await axios.post("http://localhost:4000/post-mail", {
            imagePath: imagePath,
            mail: getmail.data.email,
            report: reportText,
          });
        }
      } else {
        setReport("Error in fetching or No report found");
      }
    } catch (err) {
      console.error("Upload error:", err);
      setReport("Error fetching report");
    }
    setLoading(false);
  };

  return (
    <>
      <Navbar />

      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-lg-6 col-md-8">
            <div className="card shadow-lg border-0 rounded-4">
              <div className="card-body p-4 text-center">
                <h2 className="mb-4 text-primary fw-bold">
                  Chest X-Ray Report Generator
                </h2>

                {/* File Upload */}
                <div className="mb-3">
                  <input
                    type="file"
                    className="form-control"
                    accept=".dcm,image/*"
                    onChange={handleFileChange}
                  />
                </div>

                {/* Image Preview */}
                {preview && (
                  <div className="mb-3">
                    <img
                      src={preview}
                      alt="Preview"
                      className="img-fluid rounded-3 shadow-sm"
                      style={{ maxHeight: "250px", objectFit: "cover" }}
                    />
                    <p className="mt-2 text-muted small">
                      <b>Selected File:</b> {imagePath}
                    </p>
                  </div>
                )}

                {/* Get Reports Button */}
                <button
                  onClick={handleGetReports}
                  disabled={loading || !file}
                  className="btn btn-success btn-lg px-4 w-100"
                >
                  {loading ? (
                    <>
                      <span
                        className="spinner-border spinner-border-sm me-2"
                        role="status"
                        aria-hidden="true"
                      ></span>
                      Fetching Report...
                    </>
                  ) : (
                    "Get Report"
                  )}
                </button>

                {/* ✅ TYPE DISPLAY */}
                {type && (
                  <div className="alert alert-warning mt-4 text-start">
                    <h6 className="fw-bold text-dark">Predicted Type:</h6>
                    <p className="mb-0">{type}</p>
                  </div>
                )}

                {/* Report Output */}
                {report && (
                  <div className="alert alert-info mt-3 text-start">
                    <h6 className="fw-bold text-dark">Generated Report:</h6>
                    <p className="mb-0">{report}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Upload;
