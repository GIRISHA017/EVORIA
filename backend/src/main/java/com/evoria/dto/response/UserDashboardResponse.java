package com.evoria.dto.response;

public class UserDashboardResponse {

    private Long totalBookings;
    private Long totalWishlist;
    private Long totalNotifications;
    private Long totalReviews;
    private Long upcomingBookings;

    public UserDashboardResponse() {
    }

    public UserDashboardResponse(Long totalBookings,
                                 Long totalWishlist,
                                 Long totalNotifications,
                                 Long totalReviews,
                                 Long upcomingBookings) {
        this.totalBookings = totalBookings;
        this.totalWishlist = totalWishlist;
        this.totalNotifications = totalNotifications;
        this.totalReviews = totalReviews;
        this.upcomingBookings = upcomingBookings;
    }

    public Long getTotalBookings() {
        return totalBookings;
    }

    public void setTotalBookings(Long totalBookings) {
        this.totalBookings = totalBookings;
    }

    public Long getTotalWishlist() {
        return totalWishlist;
    }

    public void setTotalWishlist(Long totalWishlist) {
        this.totalWishlist = totalWishlist;
    }

    public Long getTotalNotifications() {
        return totalNotifications;
    }

    public void setTotalNotifications(Long totalNotifications) {
        this.totalNotifications = totalNotifications;
    }

    public Long getTotalReviews() {
        return totalReviews;
    }

    public void setTotalReviews(Long totalReviews) {
        this.totalReviews = totalReviews;
    }

    public Long getUpcomingBookings() {
        return upcomingBookings;
    }

    public void setUpcomingBookings(Long upcomingBookings) {
        this.upcomingBookings = upcomingBookings;
    }
}