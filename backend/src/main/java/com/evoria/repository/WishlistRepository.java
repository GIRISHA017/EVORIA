package com.evoria.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.evoria.entity.User;
import com.evoria.entity.Wishlist;

@Repository
public interface WishlistRepository extends JpaRepository<Wishlist, Long> {

    List<Wishlist> findByUser(User user);

    java.util.Optional<Wishlist> findByUserAndEvent(User user, com.evoria.entity.Event event);

    long countByUserId(Long userId);

}
