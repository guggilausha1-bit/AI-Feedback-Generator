# AI Feedback Form Generator

An intelligent feedback management system that helps organizations collect, analyze, and understand feedback using AI-powered question generation and sentiment analysis.

## About the Project

The AI Feedback Form Generator is a full-stack web application designed to simplify event feedback collection and analysis.

Users can create events, generate feedback questions, collect responses, and view insights through an interactive dashboard.

## Key Features

- **Event Management:** Create and manage events.
- **AI Question Generation:** Generate feedback questions automatically.
- **Feedback Collection:** Collect ratings and written comments.
- **Sentiment Analysis:** Classify feedback comments as Positive, Negative, or Neutral.
- **Interactive Dashboard:** View feedback statistics and visualizations.
- **Event-wise Insights:** Analyze feedback for individual events.
- **Improvement Recommendations:** Identify areas that need improvement.
- **Data Export:** Download feedback reports in CSV and PDF formats.
- **Search and Filtering:** Find feedback based on event names and ratings.

## Technologies Used

| Component | Technologies |
|---|---|
| Frontend | React.js, Vite, HTML, CSS, JavaScript |
| Backend | Java, Spring Boot |
| Database | MySQL |
| Sentiment Analysis | Python, VADER Sentiment |
| Charts | Recharts |
| PDF Export | jsPDF |
| Version Control | Git, GitHub |

## Project Structure

```text
AI-Feedback-Generator/
│
├── backend/
│   └── Spring Boot application
│
├── frontend/
│   └── React application
│
├── sentiment_analyzer.py
├── requirements.txt
└── .gitignore
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/guggilausha1-bit/AI-Feedback-Generator.git
cd AI-Feedback-Generator
```

### 2. Configure the Database

- Install and start MySQL.
- Create a database named `feedbackai`.
- Configure database credentials using environment variables.

### 3. Start the Backend

Open a terminal inside the `backend` folder.

Configure these environment variables as needed:

- `DB_URL`
- `DB_USERNAME`
- `DB_PASSWORD`
- `HUGGINGFACE_API_TOKEN`

Run the Spring Boot application:

```bash
.\mvnw.cmd spring-boot:run
```

The backend uses port `8081` by default.

### 4. Start the Frontend

Open another terminal inside the `frontend` folder.

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in your terminal.

### 5. Install Python Dependencies

From the main project folder, run:

```bash
pip install -r requirements.txt
```

## Sentiment Analysis

The project uses VADER Sentiment Analysis to evaluate written feedback.

Feedback is classified into three categories:

- **Positive**
- **Negative**
- **Neutral**

## Future Enhancements

- Deploy the application online.
- Add authentication and role-based access.
- Improve AI-powered feedback insights.
- Enhance reporting and analytics.

## Author

**Guggila Usha**

GitHub: https://github.com/guggilausha1-bit

---

⭐ If you find this project interesting, consider giving the repository a star!