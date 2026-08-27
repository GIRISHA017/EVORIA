package com.evoria.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.evoria.entity.Event;
import com.evoria.enums.EventStatus;

public interface EventRepository extends JpaRepository<Event, Long> {

    List<Event> findByCategoryId(Long categoryId);

    List<Event> findByVenueId(Long venueId);

    List<Event> findByOrganizerId(Long organizerId);

    long countByOrganizerId(Long organizerId);

    long countByOrganizerIdAndStatus(Long organizerId, EventStatus status);

}