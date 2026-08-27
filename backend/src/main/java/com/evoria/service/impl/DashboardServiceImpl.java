package com.evoria.service.impl;

import java.util.List;

import org.springframework.stereotype.Service;

import com.evoria.dto.response.AdminDashboardResponse;
import com.evoria.dto.response.OrganizerDashboardResponse;
import com.evoria.dto.response.UserDashboardResponse;
import com.evoria.entity.Payment;
import com.evoria.enums.EventStatus;
import com.evoria.enums.RoleType;
import com.evoria.repository.BookingRepository;
import com.evoria.repository.CategoryRepository;
import com.evoria.repository.CouponRepository;
import com.evoria.repository.EventRepository;
import com.evoria.repository.NotificationRepository;
import com.evoria.repository.PaymentRepository;
import com.evoria.repository.ReviewRepository;
import com.evoria.repository.UserRepository;
import com.evoria.repository.VenueRepository;
import com.evoria.repository.WishlistRepository;
import com.evoria.service.DashboardService;

@Service
public class DashboardServiceImpl implements DashboardService {

    private final UserRepository userRepository;
    private final EventRepository eventRepository;
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final CategoryRepository categoryRepository;
    private final VenueRepository venueRepository;
    private final CouponRepository couponRepository;
    private final WishlistRepository wishlistRepository;
    private final NotificationRepository notificationRepository;
    private final ReviewRepository reviewRepository;

    public DashboardServiceImpl(
            UserRepository userRepository,
            EventRepository eventRepository,
            BookingRepository bookingRepository,
            PaymentRepository paymentRepository,
            CategoryRepository categoryRepository,
            VenueRepository venueRepository,
            CouponRepository couponRepository,
            WishlistRepository wishlistRepository,
            NotificationRepository notificationRepository,
            ReviewRepository reviewRepository) {

        this.userRepository = userRepository;
        this.eventRepository = eventRepository;
        this.bookingRepository = bookingRepository;
        this.paymentRepository = paymentRepository;
        this.categoryRepository = categoryRepository;
        this.venueRepository = venueRepository;
        this.couponRepository = couponRepository;
        this.wishlistRepository = wishlistRepository;
        this.notificationRepository = notificationRepository;
        this.reviewRepository = reviewRepository;
    }

    @Override
    public AdminDashboardResponse getAdminDashboard() {

        return new AdminDashboardResponse(
                userRepository.count(),
                eventRepository.count(),
                bookingRepository.count(),
                paymentRepository.count(),
                categoryRepository.count(),
                venueRepository.count(),
                couponRepository.count()
        );
    }

    @Override
    public OrganizerDashboardResponse getOrganizerDashboard(Long organizerId) {

        long totalEvents =
                eventRepository.countByOrganizerId(organizerId);

        long totalBookings =
                bookingRepository.countByEventOrganizerId(organizerId);

        long activeEvents =
                eventRepository.countByOrganizerIdAndStatus(
                        organizerId,
                        EventStatus.UPCOMING);

        long completedEvents =
                eventRepository.countByOrganizerIdAndStatus(
                        organizerId,
                        EventStatus.COMPLETED);

        List<Payment> payments =
                paymentRepository.findByBookingEventOrganizerId(organizerId);

        long revenue = 0;

        for (Payment payment : payments) {
            revenue += payment.getAmount();
        }

        return new OrganizerDashboardResponse(
                totalEvents,
                totalBookings,
                revenue,
                activeEvents,
                completedEvents
        );
    }

    @Override
    public UserDashboardResponse getUserDashboard(Long userId) {

        return new UserDashboardResponse(
                bookingRepository.countByUserId(userId),
                wishlistRepository.countByUserId(userId),
                notificationRepository.countByUserId(userId),
                reviewRepository.countByUserId(userId),
                bookingRepository.countByUserId(userId)
        );
    }

}