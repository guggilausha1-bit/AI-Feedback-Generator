import FeedbackDashboard from "./FeedbackDashboard";
import { useState } from "react";
import "./App.css";
import EventForm from "./EventForm";
import FeedbackQuestions from "./FeedbackQuestions";

function App() {
  const [showEventForm, setShowEventForm] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [showDashboard, setShowDashboard] = useState(false);
  const [eventName, setEventName] = useState("");

  if (showDashboard) {
  return <FeedbackDashboard />;
}

if (showEventForm) {
    return (
      <>
        {questions.length === 0 ? (
         <EventForm
  onQuestionsGenerated={(generatedQuestions, name) => {
    setQuestions(generatedQuestions);
    setEventName(name);
  }}
/>
        ) : (
          <FeedbackQuestions
  questions={questions}
  eventName={eventName}
/>
        )}
      </>
    );
  }

  return (
    <div className="app">
      <header className="navbar">
        <div className="logo">FeedbackAI</div>

       <button
  className="login-btn"
  onClick={() => setShowDashboard(true)}
>
  View Feedback
</button>
      </header>

      <main className="hero">
        <div className="hero-content">

          <p className="tagline">
            ✨ AI-POWERED FEEDBACK
          </p>

          <h1>
            Create smarter
            <br />
            feedback forms with AI
          </h1>

          <p className="description">
            Enter your event details and let AI create a customized feedback
            form for your participants in seconds.
          </p>

          <button
            className="start-btn"
            onClick={() => setShowEventForm(true)}
          >
            Create Feedback Form →
          </button>

        </div>

        <div className="preview-card">

          <div className="card-header">
            <span>AI Feedback Form</span>
            <span className="ai-badge">AI</span>
          </div>

          <div className="question">
            <p>How would you rate this event?</p>
            <div className="stars">
              ★ ★ ★ ★ ★
            </div>
          </div>

          <div className="question">
            <p>How useful was the content?</p>

            <div className="options">
              <span>Very useful</span>
              <span>Useful</span>
              <span>Average</span>
            </div>
          </div>

          <div className="question">
            <p>What can we improve?</p>

            <div className="input-box">
              Type your feedback...
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}

export default App;