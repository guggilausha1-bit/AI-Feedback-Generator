
import jsPDF from "jspdf";
import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const PIE_COLORS = [
  "#5145cd",
  "#3478db",
  "#20a486",
  "#f4b942",
  "#e05b5b",
];

const SENTIMENT_COLORS = [
  "#16a34a",
  "#6b7280",
  "#dc2626",
  "#9ca3af",
];

function FeedbackDashboard() {
  const [feedbackList, setFeedbackList] = useState([]);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [ratingFilter, setRatingFilter] = useState("all");
  const [selectedEvent, setSelectedEvent] = useState("all");

  useEffect(() => {
    fetch("http://localhost:8081/api/feedback")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Could not load feedback");
        }
        return response.json();
      })
      .then((data) => setFeedbackList(data))
      .catch(() =>
        setError("Could not load feedback. Please check the backend.")
      );
  }, []);

  const getRatings = (answers) => {
    if (!answers) return [];

    let parsedAnswers = answers;

    if (typeof answers === "string") {
      try {
        parsedAnswers = JSON.parse(answers);
      } catch {
        const matches = answers.match(/\d+=\d+/g) || [];

        return matches
          .map((item) => Number(item.split("=")[1]))
          .filter((rating) => rating >= 1 && rating <= 5);
      }
    }

    if (typeof parsedAnswers === "object" && parsedAnswers !== null) {
      return Object.entries(parsedAnswers)
        .filter(
          ([key, value]) =>
            key !== "eventName" &&
            !isNaN(Number(key)) &&
            Number(value) >= 1 &&
            Number(value) <= 5
        )
        .map(([, value]) => Number(value));
    }

    return [];
  };

  const getAverage = (answers) => {
    const ratings = getRatings(answers);

    if (ratings.length === 0) return "0.0";

    return (
      ratings.reduce((total, rating) => total + rating, 0) /
      ratings.length
    ).toFixed(1);
  };

  const getSentiment = (comment, savedSentiment) => {
    if (!comment || !comment.trim()) {
      return { label: "😐 No comment", color: "#6b7280" };
    }

    const sentiment = (savedSentiment || "").toUpperCase();

    if (sentiment === "POSITIVE") {
      return { label: "😊 Positive", color: "#16a34a" };
    }

    if (sentiment === "NEGATIVE") {
      return { label: "🙁 Negative", color: "#dc2626" };
    }

    if (sentiment === "NEUTRAL") {
      return { label: "😐 Neutral", color: "#6b7280" };
    }

    return { label: "⏳ Pending", color: "#d97706" };
  };

  const allRatings = feedbackList.flatMap((item) =>
    getRatings(item.answers)
  );

  const filteredFeedback = feedbackList.filter((feedback) => {
    const matchesName = (feedback.eventName || "")
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const ratings = getRatings(feedback.answers);

    const matchesRating =
      ratingFilter === "all" ||
      ratings.some((rating) => rating === Number(ratingFilter));

    return matchesName && matchesRating;
  });

  const sentimentCounts = feedbackList.reduce(
    (counts, feedback) => {
      if (!feedback.comment || !feedback.comment.trim()) {
        counts.noComment += 1;
      } else {
        const sentiment = (feedback.sentiment || "").toUpperCase();

        if (sentiment === "POSITIVE") {
          counts.positive += 1;
        } else if (sentiment === "NEGATIVE") {
          counts.negative += 1;
        } else if (sentiment === "NEUTRAL") {
          counts.neutral += 1;
        }
      }

      return counts;
    },
    { positive: 0, neutral: 0, negative: 0, noComment: 0 }
  );

  const selectedFeedback =
    selectedEvent === "all"
      ? feedbackList
      : feedbackList.filter(
          (item) => item.eventName === selectedEvent
        );

  const selectedRatings = selectedFeedback.flatMap((item) =>
    getRatings(item.answers)
  );

  const selectedAverage =
    selectedRatings.length > 0
      ? (
          selectedRatings.reduce((sum, rating) => sum + rating, 0) /
          selectedRatings.length
        ).toFixed(2)
      : "0.00";

  const selectedRecommendations = (() => {
    if (selectedRatings.length === 0) {
      return [
        "Collect feedback for this event before making recommendations.",
      ];
    }

    if (Number(selectedAverage) >= 4) {
      return [
        "Continue the practices participants appreciate.",
        "Maintain the quality of the event.",
      ];
    }

    if (Number(selectedAverage) >= 3) {
      return [
        "Improve participant engagement.",
        "Review feedback comments and suggestions.",
        "Make the event content more interactive.",
      ];
    }

    return [
      "Review low ratings to identify concerns.",
      "Improve event planning and organization.",
    ];
  })();

  const ratingChartData = [1, 2, 3, 4, 5].map((star) => ({
    rating: `${star} Star`,
    count: selectedRatings.filter((rating) => rating === star).length,
  }));

  const pieChartData = [1, 2, 3, 4, 5].map((star) => ({
    name: `${star} Star`,
    value: selectedRatings.filter((rating) => rating === star).length,
  }));

  const sentimentPieData = [
    { name: "Positive", value: sentimentCounts.positive },
    { name: "Neutral", value: sentimentCounts.neutral },
    { name: "Negative", value: sentimentCounts.negative },
    { name: "No Comment", value: sentimentCounts.noComment },
  ];

  const eventSummary = [
    ...new Set(
      feedbackList
        .map((item) => item.eventName)
        .filter(Boolean)
    ),
  ].map((eventName) => {
    const eventFeedback = feedbackList.filter(
      (item) => item.eventName === eventName
    );

    const ratings = eventFeedback.flatMap((item) =>
      getRatings(item.answers)
    );

    const averageRating =
      ratings.length > 0
        ? (
            ratings.reduce((sum, rating) => sum + rating, 0) /
            ratings.length
          ).toFixed(1)
        : "0.0";

    return {
      eventName,
      submissions: eventFeedback.length,
      averageRating,
    };
  });

  const feedbackInsights = (() => {
    if (allRatings.length === 0) {
      return {
        average: "0.0",
        positiveCount: 0,
        lowCount: 0,
        message: "Submit feedback to generate insights.",
        suggestion: "Collect more participant responses.",
      };
    }

    const average =
      allRatings.reduce((sum, rating) => sum + rating, 0) /
      allRatings.length;

    const positiveCount = allRatings.filter(
      (rating) => rating >= 4
    ).length;

    const lowCount = allRatings.filter(
      (rating) => rating <= 2
    ).length;

    let message = "";
    let suggestion = "";

    if (average >= 4) {
      message = "Participants are responding positively overall.";
      suggestion = "Continue the practices participants appreciate.";
    } else if (average >= 3) {
      message = "Participant feedback is mixed or moderate.";
      suggestion = "Review suggestions and look for improvements.";
    } else {
      message = "Feedback indicates areas may need improvement.";
      suggestion = "Review low ratings and investigate concerns.";
    }

    return {
      average: average.toFixed(1),
      positiveCount,
      lowCount,
      message,
      suggestion,
    };
  })();

  const improvementRecommendations = (() => {
    if (allRatings.length === 0) {
      return [
        "Collect participant feedback to identify areas for improvement.",
      ];
    }

    if (Number(feedbackInsights.average) >= 4) {
      return [
        "Continue the practices participants appreciate.",
        "Maintain the quality of event content and organization.",
      ];
    }

    if (Number(feedbackInsights.average) >= 3) {
      return [
        "Improve participant engagement during the event.",
        "Review participant suggestions and feedback comments.",
        "Make event content clearer and more interactive.",
      ];
    }

    return [
      "Review low ratings to identify problems.",
      "Improve event planning and organization.",
      "Collect suggestions from participants.",
    ];
  })();

  const overallAverage =
    allRatings.length > 0
      ? (
          allRatings.reduce((total, rating) => total + rating, 0) /
          allRatings.length
        ).toFixed(1)
      : "0.0";

  const downloadCSV = () => {
    const headers = ["Event Name", "Submission ID", "Answers"];

    const rows = feedbackList.map((item) => [
      item.eventName || "",
      item.id || "",
      item.answers || "",
    ]);

    const escapeCSV = (value) =>
      `"${String(value).replace(/"/g, '""')}"`;

    const csvContent = [headers, ...rows]
      .map((row) => row.map(escapeCSV).join(","))
      .join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "feedback-report.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const downloadPDF = () => {
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text("Feedback Report", 14, 20);

    doc.setFontSize(11);
    doc.text(`Total Submissions: ${feedbackList.length}`, 14, 32);

    let y = 45;

    eventSummary.forEach((event, index) => {
      if (y > 260) {
        doc.addPage();
        y = 20;
      }

      doc.setFontSize(13);
      doc.text(`${index + 1}. ${event.eventName}`, 14, y);
      y += 8;

      doc.setFontSize(11);
      doc.text(`Submissions: ${event.submissions}`, 20, y);
      y += 7;

      doc.text(`Average Rating: ${event.averageRating} / 5`, 20, y);
      y += 12;
    });

    doc.save("feedback-report.pdf");
  };

  const cardStyle = {
    background: "#ffffff",
    padding: "22px",
    borderRadius: "16px",
    boxShadow: "0 4px 18px rgba(31, 41, 55, 0.06)",
    border: "1px solid #edf0f7",
    minWidth: 0,
    boxSizing: "border-box",
  };

  const gridStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: "22px",
    maxWidth: "1200px",
    margin: "0 auto 28px",
    alignItems: "stretch",
  };

const sentimentGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  gap: "16px",
  maxWidth: "1200px",
  margin: "0 auto 28px",
  alignItems: "stretch",
};
  const headingStyle = {
    color: "#30266f",
    fontSize: "20px",
    marginTop: 0,
    marginBottom: "18px",
  };

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div style={styles.headerTag}>AI POWERED ANALYTICS</div>

        <h1 style={styles.title}>Feedback Dashboard</h1>

        <p style={styles.subtitle}>
          Understand your events through participant feedback.
        </p>

        <div style={styles.headerActions}>
          <button style={styles.csvButton} onClick={downloadCSV}>
            ↓ Download CSV
          </button>

          <button style={styles.pdfButton} onClick={downloadPDF}>
            ↓ Download PDF
          </button>
        </div>
      </header>

      {error && <p style={styles.error}>{error}</p>}

      {/* Sentiment Summary */}
      <div style={sentimentGridStyle}>
        {[
          {
            title: "Positive Feedback",
            value: sentimentCounts.positive,
            icon: "😊",
            background: "#eaf8f0",
            color: "#16834a",
          },
          {
            title: "Neutral Feedback",
            value: sentimentCounts.neutral,
            icon: "😐",
            background: "#f0f2f8",
            color: "#555b6e",
          },
          {
            title: "Negative Feedback",
            value: sentimentCounts.negative,
            icon: "🙁",
            background: "#fff0f0",
            color: "#d64545",
          },
          {
            title: "No Comment",
            value: sentimentCounts.noComment,
            icon: "💬",
            background: "#edf2f8",
            color: "#52647a",
          },
        ].map((item) => (
          <div
            key={item.title}
            style={{
              ...cardStyle,
              background: item.background,
              border: "none",
            }}
          >
            <p style={{ color: item.color, fontWeight: "600" }}>
              {item.icon} {item.title}
            </p>

            <h2
              style={{
                fontSize: "32px",
                color: item.color,
                margin: "10px 0 0",
              }}
            >
              {item.value}
            </h2>
          </div>
        ))}
      </div>

      {/* Feedback Insights */}
      <div style={{ ...cardStyle, maxWidth: "1156px", margin: "0 auto 28px" }}>
        <h2 style={headingStyle}>🤖 Feedback Insights</h2>

        <div style={styles.insightGrid}>
          <div>
            <p style={styles.mutedLabel}>Overall Average</p>
            <h2 style={styles.insightNumber}>
              ⭐ {feedbackInsights.average} / 5
            </h2>
          </div>

          <div>
            <p style={styles.mutedLabel}>Positive Ratings</p>
            <h2 style={styles.insightNumber}>
              {feedbackInsights.positiveCount}
            </h2>
          </div>

          <div>
            <p style={styles.mutedLabel}>Low Ratings</p>
            <h2 style={styles.insightNumber}>
              {feedbackInsights.lowCount}
            </h2>
          </div>
        </div>

        <p><strong>Analysis:</strong> {feedbackInsights.message}</p>
        <p><strong>Suggestion:</strong> {feedbackInsights.suggestion}</p>
      </div>

      {/* Sentiment and Event Insights */}
      <div style={gridStyle}>
        <div style={cardStyle}>
          <h2 style={headingStyle}>😊 Overall Feedback Sentiment</h2>

          <ResponsiveContainer width="100%" height={270}>
            <PieChart>
              <Pie
                data={sentimentPieData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={90}
                label
              >
                {sentimentPieData.map((entry, index) => (
                  <Cell
                    key={`sentiment-${index}`}
                    fill={SENTIMENT_COLORS[index]}
                  />
                ))}
              </Pie>

              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div style={cardStyle}>
          <h2 style={headingStyle}>📊 Event-wise Feedback Insights</h2>

          <div style={{ maxHeight: "310px", overflowY: "auto" }}>
            {eventSummary.length === 0 ? (
              <p>No event feedback available yet.</p>
            ) : (
              eventSummary.map((event, index) => (
                <div key={index} style={styles.eventItem}>
                  <strong>{event.eventName}</strong>

                  <div style={styles.eventDetails}>
                    <span>{event.submissions} submissions</span>
                    <span>⭐ {event.averageRating} / 5</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recommendations */}
      <div style={gridStyle}>
        <div
          style={{
            ...cardStyle,
            background: "#fffaf0",
          }}
        >
          <h2 style={{ ...headingStyle, color: "#936000" }}>
            💡 Event-wise Improvement Recommendations
          </h2>

          <label style={styles.mutedLabel}>Choose an event</label>

          <select
            value={selectedEvent}
            onChange={(e) => setSelectedEvent(e.target.value)}
            style={styles.select}
          >
            <option value="all">All Events</option>

            {[...new Set(
              feedbackList.map((item) => item.eventName).filter(Boolean)
            )].map((event) => (
              <option key={event} value={event}>
                {event}
              </option>
            ))}
          </select>

          <ul style={styles.recommendationList}>
            {selectedRecommendations.map((recommendation, index) => (
              <li key={index}>{recommendation}</li>
            ))}
          </ul>
        </div>

        <div
          style={{
            ...cardStyle,
            background: "#f6f4ff",
          }}
        >
          <h2 style={headingStyle}>
            💡 Overall Improvement Recommendations
          </h2>

          <ul style={styles.recommendationList}>
            {improvementRecommendations.map((recommendation, index) => (
              <li key={index}>{recommendation}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Main Statistics */}
      <div style={gridStyle}>
        <div style={cardStyle}>
          <p style={styles.mutedLabel}>TOTAL SUBMISSIONS</p>
          <h2 style={styles.statNumber}>{feedbackList.length}</h2>
        </div>

        <div style={cardStyle}>
          <p style={styles.mutedLabel}>OVERALL AVERAGE RATING</p>
          <h2 style={styles.statNumber}>⭐ {overallAverage} / 5</h2>
        </div>
      </div>

      {/* Event-wise Summary Table */}
      <div style={{ ...cardStyle, maxWidth: "1156px", margin: "0 auto 28px", overflowX: "auto" }}>
        <h2 style={headingStyle}>📋 Event-wise Feedback Summary</h2>

        {eventSummary.length === 0 ? (
          <p>No event feedback available yet.</p>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Event Name</th>
                <th style={styles.th}>Submissions</th>
                <th style={styles.th}>Average Rating</th>
              </tr>
            </thead>

            <tbody>
              {eventSummary.map((event, index) => (
                <tr key={index}>
                  <td style={styles.td}>{event.eventName}</td>
                  <td style={styles.td}>{event.submissions}</td>
                  <td style={styles.td}>
                    ⭐ {event.averageRating} / 5
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Rating Charts */}
      <div style={gridStyle}>
        <div style={cardStyle}>
          <h2 style={headingStyle}>⭐ Rating Overview</h2>

          <label style={styles.mutedLabel}>Filter by event</label>

          <select
            value={selectedEvent}
            onChange={(e) => setSelectedEvent(e.target.value)}
            style={styles.select}
          >
            <option value="all">All Events</option>

            {[...new Set(
              feedbackList.map((item) => item.eventName).filter(Boolean)
            )].map((event) => (
              <option key={event} value={event}>
                {event}
              </option>
            ))}
          </select>

          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={ratingChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="rating" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar
                dataKey="count"
                fill="#5145cd"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div style={cardStyle}>
          <h2 style={headingStyle}>📊 Rating Distribution</h2>

          <ResponsiveContainer width="100%" height={330}>
            <PieChart>
              <Pie
                data={pieChartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label
              >
                {pieChartData.map((entry, index) => (
                  <Cell
                    key={`rating-${index}`}
                    fill={PIE_COLORS[index]}
                  />
                ))}
              </Pie>

              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Feedback */}
      <div style={{ ...cardStyle, maxWidth: "1156px", margin: "0 auto 20px" }}>
        <h2 style={headingStyle}>📝 Recent Feedback</h2>

        <div style={styles.filterGrid}>
          <input
            type="text"
            placeholder="Search by event name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={styles.select}
          />

          <select
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            style={styles.select}
          >
            <option value="all">All Ratings</option>
            <option value="5">5 Stars</option>
            <option value="4">4 Stars</option>
            <option value="3">3 Stars</option>
            <option value="2">2 Stars</option>
            <option value="1">1 Star</option>
          </select>
        </div>

        {!error && feedbackList.length === 0 && (
          <p>No feedback submissions yet.</p>
        )}

        {filteredFeedback.length === 0 && feedbackList.length > 0 && (
          <p>No feedback matches your search.</p>
        )}

        {filteredFeedback.map((feedback) => {
          const ratings = getRatings(feedback.answers);
          const sentiment = getSentiment(
            feedback.comment,
            feedback.sentiment
          );

          return (
            <div key={feedback.id} style={styles.feedbackCard}>
              <div style={styles.feedbackHeader}>
                <h3 style={{ color: "#30266f", margin: 0 }}>
                  {feedback.eventName || "Event name not provided"}
                </h3>

                <span style={styles.idBadge}>
                  ID: {feedback.id}
                </span>
              </div>

              <p>
                <strong>Feedback Sentiment: </strong>
                <span style={{ color: sentiment.color, fontWeight: "bold" }}>
                  {sentiment.label}
                </span>
              </p>

              <p style={{ fontWeight: "bold" }}>
                ⭐ Average rating: {getAverage(feedback.answers)} / 5
              </p>

              <div>
                <strong>💬 Participant Comment:</strong>
                <p>
                  {feedback.comment || "No written comment provided."}
                </p>
              </div>

              <div style={{ marginTop: "14px" }}>
                {ratings.map((rating, index) => (
                  <div key={index} style={styles.ratingRow}>
                    <span>Question {index + 1}</span>

                    <span style={styles.stars}>
                      {"★".repeat(rating)}
                      {"☆".repeat(5 - rating)}
                    </span>

                    <span>{rating}/5</span>
                  </div>
                ))}
              </div>

              <p style={styles.date}>
                Submitted:{" "}
                {feedback.submittedAt
                  ? new Date(feedback.submittedAt).toLocaleString()
                  : "Not available"}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f4f6fb",
    padding: "32px 20px",
    fontFamily: "Arial, sans-serif",
    color: "#253047",
    boxSizing: "border-box",
  },

  header: {
    maxWidth: "1200px",
    margin: "0 auto 30px",
    textAlign: "center",
    padding: "20px 10px",
  },

  headerTag: {
    display: "inline-block",
    background: "#e9e7ff",
    color: "#5145cd",
    padding: "7px 14px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "bold",
    letterSpacing: "1px",
  },

  title: {
    fontSize: "34px",
    margin: "14px 0 8px",
    color: "#30266f",
  },

  subtitle: {
    color: "#68738a",
    margin: 0,
  },

  headerActions: {
    display: "flex",
    justifyContent: "center",
    gap: "12px",
    flexWrap: "wrap",
    marginTop: "22px",
  },

  csvButton: {
    padding: "11px 18px",
    border: "none",
    borderRadius: "9px",
    background: "#5145cd",
    color: "#ffffff",
    fontWeight: "bold",
    cursor: "pointer",
  },

  pdfButton: {
    padding: "11px 18px",
    border: "1px solid #5145cd",
    borderRadius: "9px",
    background: "#ffffff",
    color: "#5145cd",
    fontWeight: "bold",
    cursor: "pointer",
  },

  error: {
    maxWidth: "1156px",
    margin: "0 auto 20px",
    padding: "14px",
    background: "#fff0f0",
    color: "#b42318",
    borderRadius: "10px",
  },

  insightGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
    gap: "16px",
    marginBottom: "18px",
  },

  mutedLabel: {
    color: "#788196",
    fontSize: "12px",
    fontWeight: "bold",
    letterSpacing: "0.6px",
  },

  insightNumber: {
    color: "#30266f",
    margin: "8px 0",
    fontSize: "25px",
  },

  eventItem: {
    padding: "13px",
    marginBottom: "10px",
    background: "#f5f3ff",
    borderRadius: "10px",
    border: "1px solid #ebe7ff",
  },

  eventDetails: {
    display: "flex",
    justifyContent: "space-between",
    gap: "10px",
    flexWrap: "wrap",
    marginTop: "8px",
    color: "#68738a",
    fontSize: "13px",
  },

  recommendationList: {
    paddingLeft: "22px",
    lineHeight: "1.8",
  },

  statNumber: {
    color: "#30266f",
    fontSize: "30px",
    margin: "10px 0 0",
  },

  select: {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px",
    border: "1px solid #d9deea",
    borderRadius: "9px",
    fontSize: "14px",
    background: "#ffffff",
    color: "#253047",
    marginTop: "8px",
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
    textAlign: "left",
    minWidth: "450px",
  },

  th: {
    padding: "14px",
    background: "#f2f0ff",
    color: "#30266f",
    borderBottom: "1px solid #e4e0fa",
  },

  td: {
    padding: "14px",
    borderBottom: "1px solid #edf0f5",
  },

  filterGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "12px",
    marginBottom: "20px",
  },

  feedbackCard: {
    background: "#ffffff",
    padding: "20px",
    marginBottom: "16px",
    borderRadius: "12px",
    border: "1px solid #edf0f7",
  },

  feedbackHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "10px",
  },

  idBadge: {
    background: "#eeeaff",
    color: "#5145cd",
    padding: "6px 10px",
    borderRadius: "20px",
    fontSize: "12px",
  },

  ratingRow: {
    display: "flex",
    justifyContent: "space-between",
    gap: "12px",
    padding: "10px 0",
    borderBottom: "1px solid #edf0f5",
    flexWrap: "wrap",
  },

  stars: {
    color: "#e5a000",
    letterSpacing: "2px",
  },

  date: {
    color: "#68738a",
    fontSize: "13px",
    marginTop: "16px",
  },
};

export default FeedbackDashboard;
