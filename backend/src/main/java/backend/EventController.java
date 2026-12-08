package backend;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/events")
@CrossOrigin(origins = "http://localhost:5173")
public class EventController {

    @PostMapping
    public String createEvent(@RequestBody Event event) {

        System.out.println("Event Name: " + event.getName());
        System.out.println("Description: " + event.getDescription());
        System.out.println("Type: " + event.getType());
        System.out.println("Date: " + event.getDate());
        System.out.println("Website: " + event.getWebsite());

        return "Event received successfully!";
    }
}