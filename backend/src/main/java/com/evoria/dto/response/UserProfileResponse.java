package com.evoria.dto.response;

public class UserProfileResponse {

    private Long id;
    private String fullName;
    private String name;
    private String email;
    private String phone;
    private String phoneNumber;
    private String location;
    private String bio;
    private String profileImage;
    private String role;

    public UserProfileResponse() {}

    public UserProfileResponse(Long id, String fullName, String email, String phone, String profileImage, String role) {
        this.id = id;
        this.fullName = fullName;
        this.name = fullName;
        this.email = email;
        this.phone = phone;
        this.phoneNumber = phone;
        this.profileImage = profileImage;
        this.role = role;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) {
        this.fullName = fullName;
        this.name = fullName;
    }

    public String getName() { return name; }
    public void setName(String name) {
        this.name = name;
        this.fullName = name;
    }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) {
        this.phone = phone;
        this.phoneNumber = phone;
    }

    public String getPhoneNumber() { return phoneNumber; }
    public void setPhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
        this.phone = phoneNumber;
    }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public String getBio() { return bio; }
    public void setBio(String bio) { this.bio = bio; }

    public String getProfileImage() { return profileImage; }
    public void setProfileImage(String profileImage) { this.profileImage = profileImage; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
}
