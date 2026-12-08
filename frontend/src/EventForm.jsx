import { useState } from "react";
import "./EventForm.css";

function 
EventForm({ onQuestionsGenerated}) {
  const [eventData, setEventData] = useState({
    name: "",
    description: "",
    type: "",
    date: "",
    website: "",
  });

  const handleChange = (e) => {
    setEventData({
      ...eventData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    const response = await fetch("http://localhost:8081/api/events", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(eventData),
    });

    if (!response.ok) {
      throw new Error("Failed to save event");
    }

    const aiResponse = await fetch(
      "http://localhost:8081/api/ai/generate",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(eventData),
      }
    );

    if (!aiResponse.ok) {
      throw new Error("Failed to generate questions");
    }

    const questions = await aiResponse.json();
    onQuestionsGenerated(questions,eventData.name);

    console.log("Generated questions:", questions);

    alert("Feedback questions generated successfully!");

  } catch (error) {
    console.error(error);
    alert("Could not connect to the backend.");
  }
};

  return (
    <div className="event-page">
      <div className="event-card">

        <div className="event-heading">
          <p>STEP 1 OF 3</p>

          <h1>Tell us about your event</h1>

          <span>
            Give us some details and AI will create a customized
            feedback form.
          </span>
        </div>

        <form onSubmit={handleSubmit}>

          <label>Event Name</label>

          <input
            type="text"
            name="name"
            placeholder="Example: Generative AI Workshop"
            value={eventData.name}
            onChange={handleChange}
            required
          />

          <label>Event Description</label>

          <textarea
            name="description"
            placeholder="Tell us about your event..."
            rows="5"
            value={eventData.description}
            onChange={handleChange}
            required
          ></textarea>

          <label>Event Type</label>

          <select
            name="type"
            value={eventData.type}
            onChange={handleChange}
            required
          >
            <option value="">Select event type</option>
            <option>Workshop</option>
            <option>Hackathon</option>
            <option>Seminar</option>
            <option>Conference</option>
            <option>College Event</option>
            <option>Webinar</option>
            <option>Other</option>
          </select>

          <label>Event Date</label>

          <input
            type="date"
            name="date"
            value={eventData.date}
            onChange={handleChange}
            required
          />

          <label>Event Website URL</label>

          <input
            type="url"
            name="website"
            placeholder="https://example.com"
            value={eventData.website}
            onChange={handleChange}
          />

          <button type="submit">
            ✨ Generate Feedback Form
          </button>

        </form>

      </div>
    </div>
  );
}

export default EventForm;