package com.evoria.config;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.UUID;

import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.evoria.entity.Booking;
import com.evoria.entity.Category;
import com.evoria.entity.Coupon;
import com.evoria.entity.Event;
import com.evoria.entity.Notification;
import com.evoria.entity.Payment;
import com.evoria.entity.User;
import com.evoria.entity.Venue;
import com.evoria.enums.BookingStatus;
import com.evoria.enums.EventStatus;
import com.evoria.enums.PaymentMethod;
import com.evoria.enums.PaymentStatus;
import com.evoria.enums.RoleType;
import com.evoria.repository.BookingRepository;
import com.evoria.repository.CategoryRepository;
import com.evoria.repository.CouponRepository;
import com.evoria.repository.EventRepository;
import com.evoria.repository.NotificationRepository;
import com.evoria.repository.PaymentRepository;
import com.evoria.repository.UserRepository;
import com.evoria.repository.VenueRepository;

@Component
public class DataInitializer implements CommandLineRunner {

    private final EventRepository eventRepository;
    private final VenueRepository venueRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final CouponRepository couponRepository;
    private final NotificationRepository notificationRepository;
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(EventRepository eventRepository,
                           VenueRepository venueRepository,
                           CategoryRepository categoryRepository,
                           UserRepository userRepository,
                           CouponRepository couponRepository,
                           NotificationRepository notificationRepository,
                           BookingRepository bookingRepository,
                           PaymentRepository paymentRepository,
                           PasswordEncoder passwordEncoder) {
        this.eventRepository = eventRepository;
        this.venueRepository = venueRepository;
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
        this.couponRepository = couponRepository;
        this.notificationRepository = notificationRepository;
        this.bookingRepository = bookingRepository;
        this.paymentRepository = paymentRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {

        // Seed Users
        User user = userRepository.findByEmail("girisha@evoria.com").orElse(null);
        if (user == null) {
            user = new User();
            user.setFullName("Girisha Varshini J");
            user.setEmail("girisha@evoria.com");
            user.setPassword(passwordEncoder.encode("password123"));
            user.setPhone("9876543210");
            user.setRole(RoleType.USER);
            user.setActive(true);
            user = userRepository.save(user);
        }

        User organizer = userRepository.findByEmail("organizer@evoria.com").orElse(null);
        if (organizer == null) {
            organizer = new User();
            organizer.setFullName("EVORIA Event Organizer");
            organizer.setEmail("organizer@evoria.com");
            organizer.setPassword(passwordEncoder.encode("password123"));
            organizer.setPhone("9876543211");
            organizer.setRole(RoleType.ORGANIZER);
            organizer.setActive(true);
            organizer = userRepository.save(organizer);
        }

        User admin = userRepository.findByEmail("admin@evoria.com").orElse(null);
        if (admin == null) {
            admin = new User();
            admin.setFullName("EVORIA System Admin");
            admin.setEmail("admin@evoria.com");
            admin.setPassword(passwordEncoder.encode("password123"));
            admin.setPhone("9876543212");
            admin.setRole(RoleType.ADMIN);
            admin.setActive(true);
            adminRepositorySave(admin);
        }

        // Seed Venues
        Venue venue1 = null;
        if (venueRepository.count() == 0) {
            venue1 = new Venue();
            venue1.setVenueName("Cyber Arena Convention Center");
            venue1.setAddress("Hi-Tech City, Hyderabad");
            venue1.setCapacity(500);
            venue1 = venueRepository.save(venue1);
        } else {
            venue1 = venueRepository.findAll().get(0);
        }

        // Seed Categories
        Category cat1 = null;
        if (categoryRepository.count() == 0) {
            cat1 = new Category();
            cat1.setCategoryName("Music");
            cat1.setDescription("Live Music, Concerts & DJ Nights");
            cat1 = categoryRepository.save(cat1);
        } else {
            cat1 = categoryRepository.findAll().get(0);
        }

        // Seed Events
        Event ev1 = null;
        if (eventRepository.count() == 0) {
            ev1 = new Event();
            ev1.setTitle("Neon Symphony Electronic Night");
            ev1.setDescription("An immersive electronic light & sound experience.");
            ev1.setEventDate(LocalDate.now().plusDays(15));
            ev1.setEventTime(LocalTime.of(20, 0));
            ev1.setTicketPrice(89.0);
            ev1.setTotalSeats(500);
            ev1.setAvailableSeats(450);
            ev1.setImageUrl("../assets/music_fest.png");
            ev1.setStatus(EventStatus.ONGOING);
            ev1.setVenue(venue1);
            ev1.setCategory(cat1);
            ev1.setOrganizer(organizer);
            ev1 = eventRepository.save(ev1);
        } else {
            ev1 = eventRepository.findAll().get(0);
        }

        // Seed Bookings and Payments
        if (bookingRepository.count() == 0 && user != null && ev1 != null) {
            Booking b1 = new Booking();
            b1.setUser(user);
            b1.setEvent(ev1);
            b1.setTicketCount(2);
            b1.setTotalAmount(178.0);
            b1.setStatus(BookingStatus.BOOKED);
            b1.setBookingDate(LocalDateTime.now().minusDays(1));
            Booking savedBooking = bookingRepository.save(b1);

            Payment p1 = new Payment();
            p1.setBooking(savedBooking);
            p1.setAmount(savedBooking.getTotalAmount());
            p1.setPaymentMethod(PaymentMethod.CREDIT_CARD);
            p1.setPaymentStatus(PaymentStatus.SUCCESS);
            p1.setTransactionId("TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
            p1.setPaymentDate(LocalDateTime.now().minusDays(1));
            paymentRepository.save(p1);
        }

        // Seed Notifications
        if (notificationRepository.count() == 0 && user != null) {
            Notification n1 = new Notification();
            n1.setUser(user);
            n1.setTitle("Welcome to EVORIA");
            n1.setMessage("Welcome to EVORIA VIP Portal! Discover live events and book your passes.");
            n1.setCreatedAt(LocalDateTime.now());
            n1.setRead(false);
            notificationRepository.save(n1);
        }
    }

    private void adminRepositorySave(User admin) {
        try {
            userRepository.save(admin);
        } catch (Exception e) {}
    }
}
