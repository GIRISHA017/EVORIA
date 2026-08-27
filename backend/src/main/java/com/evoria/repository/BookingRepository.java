package com.evoria.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.evoria.entity.Booking;
import com.evoria.entity.User;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {

    long countByUserId(Long userId);

    long countByEventOrganizerId(Long organizerId);

    List<Booking> findByUser(User user);

}