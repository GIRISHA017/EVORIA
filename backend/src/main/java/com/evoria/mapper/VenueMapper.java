package com.evoria.mapper;

import com.evoria.dto.request.VenueRequest;
import com.evoria.dto.response.VenueResponse;
import com.evoria.entity.Venue;

public class VenueMapper {

    private VenueMapper() {
    }

    public static Venue toEntity(VenueRequest request) {

        Venue venue = new Venue();

        venue.setVenueName(request.getVenueName());
        venue.setAddress(request.getAddress());
        venue.setCity(request.getCity());
        venue.setState(request.getState());
        venue.setCapacity(request.getCapacity());
        venue.setContactNumber(request.getContactNumber());

        return venue;
    }

    public static VenueResponse toResponse(Venue venue) {

        VenueResponse response = new VenueResponse();

        response.setVenueId(venue.getId());
        response.setVenueName(venue.getVenueName());
        response.setAddress(venue.getAddress());
        response.setCity(venue.getCity());
        response.setState(venue.getState());
        response.setCapacity(venue.getCapacity());
        response.setContactNumber(venue.getContactNumber());

        return response;
    }
}