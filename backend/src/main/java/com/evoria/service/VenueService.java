package com.evoria.service;

import java.util.List;

import com.evoria.dto.request.VenueRequest;
import com.evoria.dto.response.VenueResponse;

public interface VenueService {

    VenueResponse createVenue(VenueRequest request);

    VenueResponse updateVenue(Long id, VenueRequest request);

    void deleteVenue(Long id);

    VenueResponse getVenueById(Long id);

    List<VenueResponse> getAllVenues();
}