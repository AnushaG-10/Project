import React, { useEffect, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { jwtDecode } from "jwt-decode";

export default function GetUploaded() {
  const [mailData, setMailData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMails = async () => {
      try {
        const token = Cookies.get("jwt");
        console.log("Token:", token);
        if (!token) {
          setError("No JWT token found");
          return;
        }

        const decoded = jwtDecode(token);
        console.log("Decoded JWT:", decoded);

        const getmail = await axios.post("http://localhost:4000/get-mail", {
          decodedId: decoded.id,
        });
        console.log("getmail response:", getmail.data);

        if (!getmail.data.email) {
          setError("Email not found for this user");
          return;
        }

        const getpostmail = await axios.post(
          "http://localhost:4000/getpostmails",
          { email: getmail.data.email }
        );
        console.log("getpostmail response:", getpostmail.data);

        setMailData(getpostmail.data.data || []);
      } catch (err) {
        console.error("Error fetching uploaded mails:", err);
        setError("Failed to fetch uploaded mails");
      } finally {
        setLoading(false); // ✅ make sure loading is always set to false
      }
    };

    fetchMails();
  }, []);

  return (
    <div className="container py-4">
      <h2 className="mb-4 text-primary">Uploaded Reports</h2>

      {loading && <p>Loading...</p>}
      {error && <p className="text-danger">{error}</p>}
      {!loading && !error && mailData.length === 0 && (
        <p className="text-muted">No reports found.</p>
      )}

      <div className="row">
        {mailData.map((item, index) => (
          <div className="col-md-4 mb-4" key={index}>
            <div className="card shadow-lg border-0 h-100">
              <img
                src={`file:///${item.imagePath.replace(/\\/g, "/")}`}
                className="card-img-top"
                alt={`Report ${index + 1}`}
                style={{ height: "200px", objectFit: "cover" }}
                onError={(e) => {
                  e.target.src =
                    "https://via.placeholder.com/200x200?text=Image+Not+Found";
                }}
              />
              <div className="card-body">
                <h5 className="card-title text-success">Report #{index + 1}</h5>
                <p className="card-text">
                  <b>Report:</b> {item.report}
                  
                </p>
              </div>
              <div className="card-footer bg-light text-center">
                <small className="text-muted">Uploaded by {item.mail}</small>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
