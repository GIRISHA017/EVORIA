package com.evoria.service;

import java.util.List;

import com.evoria.dto.request.EventRequest;
import com.evoria.dto.response.EventResponse;

public interface EventService {

    EventResponse createEvent(EventRequest request);

    EventResponse updateEvent(Long id, EventRequest request);

    void deleteEvent(Long id);

    EventResponse getEventById(Long id);

    List<EventResponse> getAllEvents();
}