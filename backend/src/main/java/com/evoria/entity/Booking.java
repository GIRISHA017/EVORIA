package com.evoria.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

import com.evoria.enums.BookingStatus;


@Entity
@Table(name = "bookings")
public class Booking {
	
	@ManyToOne
	@JoinColumn(name = "user_id")
	private User user;
	@ManyToOne
	@JoinColumn(name = "event_id")
	private Event event;
	@OneToOne(mappedBy = "booking", cascade = CascadeType.ALL)
	private Payment payment;
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
  
    private LocalDateTime bookingDate;

    private Integer ticketCount;

    private Double totalAmount;

    @Enumerated(EnumType.STRING)
    private BookingStatus status;

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public LocalDateTime getBookingDate() {
		return bookingDate;
	}

	public void setBookingDate(LocalDateTime bookingDate) {
		this.bookingDate = bookingDate;
	}

	public Integer getTicketCount() {
		return ticketCount;
	}

	public void setTicketCount(Integer ticketCount) {
		this.ticketCount = ticketCount;
	}

	public Double getTotalAmount() {
		return totalAmount;
	}

	public void setTotalAmount(Double totalAmount) {
		this.totalAmount = totalAmount;
	}

	public Event getEvent() {
		return event;
	}

	public void setEvent(Event event) {
		this.event = event;
	}

	public Payment getPayment() {
		return payment;
	}

	public void setPayment(Payment payment) {
		this.payment = payment;
	}

	public BookingStatus getStatus() {
		return status;
	}

	public void setStatus(BookingStatus status) {
		this.status = status;
	}

	public User getUser() {
		return user;
	}

	public void setUser(User user) {
		this.user = user;
	}

	

	public Booking() {
		super();
		// TODO Auto-generated constructor stub
	}

	public Booking(Long id, LocalDateTime bookingDate, Integer ticketCount, Double totalAmount, BookingStatus status) {
		super();
		this.id = id;
		this.bookingDate = bookingDate;
		this.ticketCount = ticketCount;
		this.totalAmount = totalAmount;
		this.status = status;
	}
    

}