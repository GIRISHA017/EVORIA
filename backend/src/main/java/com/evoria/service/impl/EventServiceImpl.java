package com.evoria.service.impl;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.evoria.dto.request.EventRequest;
import com.evoria.dto.response.EventResponse;
import com.evoria.entity.Category;
import com.evoria.entity.Event;
import com.evoria.entity.Venue;
import com.evoria.exception.ResourceNotFoundException;
import com.evoria.mapper.EventMapper;
import com.evoria.repository.CategoryRepository;
import com.evoria.repository.EventRepository;
import com.evoria.repository.VenueRepository;
import com.evoria.service.EventService;

@Service
public class EventServiceImpl implements EventService {

    private final EventRepository eventRepository;
    private final CategoryRepository categoryRepository;
    private final VenueRepository venueRepository;

    public EventServiceImpl(EventRepository eventRepository,
                            CategoryRepository categoryRepository,
                            VenueRepository venueRepository) {

        this.eventRepository = eventRepository;
        this.categoryRepository = categoryRepository;
        this.venueRepository = venueRepository;
    }

    private Category resolveCategory(Long categoryId) {
        if (categoryId != null) {
            Category c = categoryRepository.findById(categoryId).orElse(null);
            if (c != null) return c;
        }
        Category fallback = categoryRepository.findAll().stream().findFirst().orElse(null);
        if (fallback != null) return fallback;

        Category newCat = new Category();
        newCat.setCategoryName("General");
        return categoryRepository.save(newCat);
    }

    private Venue resolveVenue(Long venueId) {
        if (venueId != null) {
            Venue v = venueRepository.findById(venueId).orElse(null);
            if (v != null) return v;
        }
        Venue fallback = venueRepository.findAll().stream().findFirst().orElse(null);
        if (fallback != null) return fallback;

        Venue newVenue = new Venue(null, "Main Event Arena", "100 Main St", "Metro City", "CA", 5000, "9876543210");
        return venueRepository.save(newVenue);
    }

    @Override
    public EventResponse createEvent(EventRequest request) {
        Category category = resolveCategory(request.getCategoryId());
        Venue venue = resolveVenue(request.getVenueId());

        Event event = EventMapper.toEntity(request);
        event.setCategory(category);
        event.setVenue(venue);
        event.setStatus(request.getStatus() != null ? request.getStatus() : com.evoria.enums.EventStatus.UPCOMING);

        Event savedEvent = eventRepository.save(event);
        return EventMapper.toResponse(savedEvent);
    }

    @Override
    public EventResponse updateEvent(Long id, EventRequest request) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found"));

        Category category = resolveCategory(request.getCategoryId());
        Venue venue = resolveVenue(request.getVenueId());

        event.setTitle(request.getTitle());
        event.setDescription(request.getDescription());
        event.setEventDate(request.getEventDate());
        event.setEventTime(request.getEventTime());
        event.setTicketPrice(request.getTicketPrice());
        event.setTotalSeats(request.getTotalSeats());
        event.setAvailableSeats(request.getTotalSeats());
        event.setImageUrl(request.getImageUrl());
        if (request.getStatus() != null) {
            event.setStatus(request.getStatus());
        }

        event.setCategory(category);
        event.setVenue(venue);

        Event updatedEvent = eventRepository.save(event);
        return EventMapper.toResponse(updatedEvent);
    }

    @Override
    public void deleteEvent(Long id) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found"));
        eventRepository.delete(event);
    }

    @Override
    public EventResponse getEventById(Long id) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found"));
        return EventMapper.toResponse(event);
    }

    @Override
    public List<EventResponse> getAllEvents() {
        return eventRepository.findAll()
                .stream()
                .map(EventMapper::toResponse)
                .collect(Collectors.toList());
    }
}