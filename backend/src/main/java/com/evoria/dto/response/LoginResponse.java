package com.evoria.dto.response;

public class LoginResponse {

    private String token;
    private Long userId;
    private String fullName;
    private String email;
    private String role;

    public LoginResponse() {
        super();
    }

    public LoginResponse(String token, String email, String role) {
        super();
        this.token = token;
        this.email = email;
        this.role = role;
    }

    public LoginResponse(String token, Long userId, String fullName, String email, String role) {
        this.token = token;
        this.userId = userId;
        this.fullName = fullName;
        this.email = email;
        this.role = role;
    }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }
}
