package com.evoria.dto.response;

public class AdminDashboardResponse {

    private Long totalUsers;
    private Long totalEvents;
    private Long totalBookings;
    private Long totalPayments;
    private Long totalCategories;
    private Long totalVenues;
    private Long totalCoupons;

    public AdminDashboardResponse() {
    }

    public AdminDashboardResponse(Long totalUsers,
                                  Long totalEvents,
                                  Long totalBookings,
                                  Long totalPayments,
                                  Long totalCategories,
                                  Long totalVenues,
                                  Long totalCoupons) {
        this.totalUsers = totalUsers;
        this.totalEvents = totalEvents;
        this.totalBookings = totalBookings;
        this.totalPayments = totalPayments;
        this.totalCategories = totalCategories;
        this.totalVenues = totalVenues;
        this.totalCoupons = totalCoupons;
    }

    public Long getTotalUsers() {
        return totalUsers;
    }

    public void setTotalUsers(Long totalUsers) {
        this.totalUsers = totalUsers;
    }

    public Long getTotalEvents() {
        return totalEvents;
    }

    public void setTotalEvents(Long totalEvents) {
        this.totalEvents = totalEvents;
    }

    public Long getTotalBookings() {
        return totalBookings;
    }

    public void setTotalBookings(Long totalBookings) {
        this.totalBookings = totalBookings;
    }

    public Long getTotalPayments() {
        return totalPayments;
    }

    public void setTotalPayments(Long totalPayments) {
        this.totalPayments = totalPayments;
    }

    public Long getTotalCategories() {
        return totalCategories;
    }

    public void setTotalCategories(Long totalCategories) {
        this.totalCategories = totalCategories;
    }

    public Long getTotalVenues() {
        return totalVenues;
    }

    public void setTotalVenues(Long totalVenues) {
        this.totalVenues = totalVenues;
    }

    public Long getTotalCoupons() {
        return totalCoupons;
    }

    public void setTotalCoupons(Long totalCoupons) {
        this.totalCoupons = totalCoupons;
    }
}