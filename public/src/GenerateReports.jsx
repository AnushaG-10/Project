import React, { useState } from "react";
import axios from "axios";

export default function GenerateReports() {
  // const [loading, setLoading] = useState(false);
  // const [message, setMessage] = useState("");

  // const handleGenerateReports = async () => {
  //   setLoading(true);
  //   setMessage("");
  //   try {
  //     const res = await axios.post("http://localhost:4000/generate-reports");
  //     setMessage(res.data.message || "Reports generated successfully!");
  //   } catch (err) {
  //     console.error(err);
  //     setMessage("Error generating reports");
  //   }
  //   setLoading(false);
  // };

  // return (
  //   <div style={{ padding: "40px", fontFamily: "Arial" }}>
  //     <h1>Generate Chest X-ray Reports</h1>
  //     <button
  //       onClick={handleGenerateReports}
  //       disabled={loading}
  //       style={{
  //         padding: "10px 20px",
  //         fontSize: "16px",
  //         cursor: loading ? "not-allowed" : "pointer",
  //         backgroundColor: "#007BFF",
  //         color: "#fff",
  //         border: "none",
  //         borderRadius: "5px",
  //       }}
  //     >
  //       {loading ? "Generating..." : "Generate 7470 Reports"}
  //     </button>

  //     {message && (
  //       <p style={{ marginTop: "20px", fontSize: "16px", color: loading ? "gray" : "green" }}>
  //         {message}
  //       </p>
  //     )}
  //   </div>
  // );
}
