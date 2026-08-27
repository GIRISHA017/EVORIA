package com.evoria.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.evoria.entity.Venue;

public interface VenueRepository extends JpaRepository<Venue, Long> {

}