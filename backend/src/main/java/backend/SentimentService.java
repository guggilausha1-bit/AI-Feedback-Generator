
package backend;

import java.io.BufferedReader;
import java.io.InputStreamReader;

import org.springframework.stereotype.Service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

@Service
public class SentimentService {

    private final ObjectMapper mapper = new ObjectMapper();

    public String analyzeSentiment(String comment) {
        try {
            ProcessBuilder processBuilder = new ProcessBuilder(
                    "python",
                    "sentiment_analyzer.py",
                    comment);

            processBuilder.directory(
                    new java.io.File(".."));

            processBuilder.redirectErrorStream(true);

            Process process = processBuilder.start();

            BufferedReader reader = new BufferedReader(
                    new InputStreamReader(process.getInputStream()));

            String output = reader.readLine();

            int exitCode = process.waitFor();

            if (exitCode != 0 || output == null) {
                System.out.println("Python sentiment analysis failed");
                return "PENDING";
            }

            JsonNode result = mapper.readTree(output);

            return result.get("sentiment").asText();

        } catch (Exception e) {
            System.out.println("Sentiment error: " + e.getMessage());
            return "PENDING";
        }
    }
}
