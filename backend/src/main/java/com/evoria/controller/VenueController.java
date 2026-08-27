package com.evoria.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.evoria.dto.request.VenueRequest;
import com.evoria.dto.response.VenueResponse;
import com.evoria.service.VenueService;

@RestController
@RequestMapping("/venues")
public class VenueController {

    private final VenueService venueService;

    public VenueController(VenueService venueService) {
        this.venueService = venueService;
    }

    @PostMapping
    public VenueResponse createVenue(@RequestBody VenueRequest request) {
        return venueService.createVenue(request);
    }

    @GetMapping
    public List<VenueResponse> getAllVenues() {
        return venueService.getAllVenues();
    }

    @GetMapping("/{id}")
    public VenueResponse getVenueById(@PathVariable Long id) {
        return venueService.getVenueById(id);
    }

    @PutMapping("/{id}")
    public VenueResponse updateVenue(@PathVariable Long id,
                                     @RequestBody VenueRequest request) {
        return venueService.updateVenue(id, request);
    }

    @DeleteMapping("/{id}")
    public String deleteVenue(@PathVariable Long id) {
        venueService.deleteVenue(id);
        return "Venue deleted successfully";
    }
}