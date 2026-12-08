
package backend;

import java.time.LocalDateTime;
import java.util.Map;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/feedback")
@CrossOrigin(origins = {
        "http://localhost:5173",
        "http://localhost:5174"
})
public class FeedbackController {

    private final FeedbackRepository feedbackRepository;
    private final SentimentService sentimentService;

    public FeedbackController(
            FeedbackRepository feedbackRepository,
            SentimentService sentimentService) {

        this.feedbackRepository = feedbackRepository;
        this.sentimentService = sentimentService;
    }

    @PostMapping
    public String submitFeedback(
            @RequestBody Map<String, Object> data) {

        Feedback feedback = new Feedback();

        Map<String, Object> actualAnswers = new java.util.HashMap<>(data);

        actualAnswers.remove("eventName");
        actualAnswers.remove("comment");

        feedback.setAnswers(actualAnswers.toString());

        Object eventName = data.get("eventName");
        if (eventName != null) {
            feedback.setEventName(eventName.toString());
        }

        Object comment = data.get("comment");
        if (comment != null) {
            feedback.setComment(comment.toString());
        }

        if (comment != null && !comment.toString().isBlank()) {
            String sentiment = sentimentService.analyzeSentiment(comment.toString());
            feedback.setSentiment(sentiment);
        } else {
            feedback.setSentiment("PENDING");
        }

        feedback.setSubmittedAt(LocalDateTime.now());

        feedbackRepository.save(feedback);

        return "Feedback submitted successfully!";
    }

    @GetMapping
    public java.util.List<Feedback> getAllFeedback() {
        return feedbackRepository.findAll();
    }
}
