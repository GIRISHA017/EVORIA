package com.evoria.entity;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;


@Entity
@Table(name = "venues")
public class Venue {
	@OneToMany(mappedBy = "venue", cascade = CascadeType.ALL)
	private List<Event> events = new ArrayList<>();

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String venueName;

    private String address;

    private String city;

    private String state;

    private Integer capacity;

    private String contactNumber;

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public String getVenueName() {
		return venueName;
	}

	public void setVenueName(String venueName) {
		this.venueName = venueName;
	}

	public String getAddress() {
		return address;
	}

	public void setAddress(String address) {
		this.address = address;
	}
	

	public List<Event> getEvents() {
		return events;
	}

	public void setEvents(List<Event> events) {
		this.events = events;
	}

	public String getCity() {
		return city;
	}

	public void setCity(String city) {
		this.city = city;
	}

	public String getState() {
		return state;
	}

	public void setState(String state) {
		this.state = state;
	}

	public Integer getCapacity() {
		return capacity;
	}

	public void setCapacity(Integer capacity) {
		this.capacity = capacity;
	}

	public String getContactNumber() {
		return contactNumber;
	}

	public void setContactNumber(String contactNumber) {
		this.contactNumber = contactNumber;
	}

	public Venue(Long id, String venueName, String address, String city, String state, Integer capacity,
			String contactNumber) {
		super();
		this.id = id;
		this.venueName = venueName;
		this.address = address;
		this.city = city;
		this.state = state;
		this.capacity = capacity;
		this.contactNumber = contactNumber;
	}

	public Venue() {
		super();
		// TODO Auto-generated constructor stub
	}
    

}