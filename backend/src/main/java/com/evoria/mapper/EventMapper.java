package com.evoria.mapper;

import com.evoria.dto.request.EventRequest;
import com.evoria.dto.response.EventResponse;
import com.evoria.entity.Event;
import com.evoria.enums.EventStatus;

public class EventMapper {

    private EventMapper() {
    }

    public static Event toEntity(EventRequest request) {
        Event event = new Event();

        event.setTitle(request.getTitle());
        event.setDescription(request.getDescription());
        event.setEventDate(request.getEventDate());
        event.setEventTime(request.getEventTime());
        event.setTicketPrice(request.getTicketPrice());
        event.setTotalSeats(request.getTotalSeats());
        event.setAvailableSeats(request.getTotalSeats());
        event.setImageUrl(request.getImageUrl());
        event.setStatus(request.getStatus() != null ? request.getStatus() : EventStatus.UPCOMING);

        return event;
    }

    public static EventResponse toResponse(Event event) {
        EventResponse response = new EventResponse();

        response.setId(event.getId());
        response.setTitle(event.getTitle());
        response.setDescription(event.getDescription());
        response.setEventDate(event.getEventDate());
        response.setEventTime(event.getEventTime());
        response.setTicketPrice(event.getTicketPrice());
        response.setTotalSeats(event.getTotalSeats());
        response.setAvailableSeats(event.getAvailableSeats());
        response.setImageUrl(event.getImageUrl());
        response.setStatus(event.getStatus() != null ? event.getStatus() : EventStatus.UPCOMING);

        if (event.getVenue() != null) {
            response.setVenueName(event.getVenue().getVenueName());
            response.setVenueId(event.getVenue().getId());
        }

        if (event.getCategory() != null) {
            response.setCategoryName(event.getCategory().getCategoryName());
            response.setCategoryId(event.getCategory().getId());
        }

        return response;
    }
}