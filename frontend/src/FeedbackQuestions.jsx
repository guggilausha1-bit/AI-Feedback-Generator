import { useState } from "react";
import "./FeedbackQuestions.css";


  function FeedbackQuestions({ questions, eventName }) {
  const [answers, setAnswers] = useState({});
  const [comment, setComment] = useState("");

  const handleChange = (index, value) => {
    setAnswers({
      ...answers,
      [index]: value,
    });
  };

  const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    const response = await fetch(
      "http://localhost:8081/api/feedback",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
       body: JSON.stringify({
  ...answers,
  eventName: eventName,
  comment: comment
}),
      }
    );

    if (!response.ok) {
      throw new Error("Failed to submit feedback");
    }

    alert("Thank you! Your feedback has been submitted.");

    console.log("Feedback submitted:", answers);

  } catch (error) {
    console.error(error);
    alert("Could not submit feedback.");
  }
};

  return (
    <div className="feedback-page">
      <div className="feedback-card">

        <h1>Feedback Form</h1>

        <p>We would love to hear your feedback!</p>

        <form onSubmit={handleSubmit}>

          {questions.map((question, index) => (
            <div className="feedback-question" key={index}>

              <label>
                {index + 1}. {question}
              </label>

              <div className="rating">
  {[1, 2, 3, 4, 5].map((star) => (
    <button
      type="button"
      key={star}
      className={answers[index] >= star ? "selected" : ""}
      onClick={() => handleChange(index, star)}
    >
      ★
    </button>
  ))}
</div>

            </div>
          ))}

          <button type="submit" className="submit-feedback">
            Submit Feedback
          </button>
          <div style={{ marginTop: "24px", textAlign: "left" }}>
  <label
    htmlFor="feedback-comment"
    style={{ display: "block", marginBottom: "8px", fontWeight: "bold" }}
  >
    Share your comments or suggestions:
  </label>

  <textarea
    id="feedback-comment"
    value={comment}
    onChange={(e) => setComment(e.target.value)}
    placeholder="Tell us what you liked or what we can improve..."
    rows={4}
    style={{
      width: "100%",
      padding: "12px",
      borderRadius: "8px",
      border: "1px solid #ccc",
      boxSizing: "border-box",
      resize: "vertical",
    }}
  />
</div>
        </form>

      </div>
    </div>
  );
}

export default FeedbackQuestions;