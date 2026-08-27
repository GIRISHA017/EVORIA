package com.evoria.service.impl;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.evoria.dto.request.VenueRequest;
import com.evoria.dto.response.VenueResponse;
import com.evoria.entity.Venue;
import com.evoria.exception.ResourceNotFoundException;
import com.evoria.mapper.VenueMapper;
import com.evoria.repository.VenueRepository;
import com.evoria.service.VenueService;

@Service
public class VenueServiceImpl implements VenueService {

    private final VenueRepository venueRepository;

    public VenueServiceImpl(VenueRepository venueRepository) {
        this.venueRepository = venueRepository;
    }

    @Override
    public VenueResponse createVenue(VenueRequest request) {

        Venue venue = VenueMapper.toEntity(request);

        Venue savedVenue = venueRepository.save(venue);

        return VenueMapper.toResponse(savedVenue);
    }

    @Override
    public VenueResponse updateVenue(Long id, VenueRequest request) {

        Venue venue = venueRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Venue not found"));

        venue.setVenueName(request.getVenueName());
        venue.setAddress(request.getAddress());
        venue.setCity(request.getCity());
        venue.setState(request.getState());
        venue.setCapacity(request.getCapacity());
        venue.setContactNumber(request.getContactNumber());

        Venue updatedVenue = venueRepository.save(venue);

        return VenueMapper.toResponse(updatedVenue);
    }
    @Override
    public void deleteVenue(Long id) {

        Venue venue = venueRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Venue not found"));

        venueRepository.delete(venue);
    }

    @Override
    public VenueResponse getVenueById(Long id) {

        Venue venue = venueRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Venue not found"));

        return VenueMapper.toResponse(venue);
    }

    @Override
    public List<VenueResponse> getAllVenues() {

        return venueRepository.findAll()
                .stream()
                .map(VenueMapper::toResponse)
                .collect(Collectors.toList());
    }

}