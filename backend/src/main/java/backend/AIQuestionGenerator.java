package backend;

import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
@CrossOrigin(origins = "http://localhost:5173")
public class AIQuestionGenerator {

    @PostMapping("/generate")
    public List<String> generateQuestions(@RequestBody Event event) {

        String name = event.getName() == null
                ? "this event" : event.getName();

        String description = event.getDescription() == null
                ? "" : event.getDescription();

        String type = event.getType() == null
                ? "Event" : event.getType();

        String topic = name + " " + description;

        if (topic.toLowerCase().contains("java")
                || topic.toLowerCase().contains("programming")
                || topic.toLowerCase().contains("coding")) {

            return List.of(
    "How would you rate the quality of the Java content?",
    "How would you rate the clarity of the Java concepts explained?",
    "How would you rate the usefulness of the coding examples?",
    "How would you rate the practical exercises?",
    "How would you rate your overall learning experience?"
);
        }

        if (topic.toLowerCase().contains("cyber")
                || topic.toLowerCase().contains("security")) {

            return List.of(
                "How useful was the cybersecurity information?",
                "How clearly were security threats explained?",
                "How helpful were the security demonstrations?",
                "How confident are you in recognizing online threats?",
                "What cybersecurity topic should be covered next?"
            );
        }

        if (type.equalsIgnoreCase("Hackathon")
                || topic.toLowerCase().contains("hackathon")) {

            return List.of(
                "How useful was the hackathon problem statement?",
                "How helpful were the mentors and technical sessions?",
                "How well did your team collaborate?",
                "How satisfied are you with the time available to build your project?",
                "What would improve the next hackathon?"
            );
        }

        return List.of(
            "How satisfied were you with " + name + "?",
            "How useful was the content presented at this " + type + "?",
            "How clearly were the main topics explained?",
            "How well did this event meet your expectations?",
            "What would you improve about this event?"
        );
    }
}