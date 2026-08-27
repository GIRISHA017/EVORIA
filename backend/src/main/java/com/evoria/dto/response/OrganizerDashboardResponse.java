package com.evoria.dto.response;

public class OrganizerDashboardResponse {

    private Long totalEvents;
    private Long totalBookings;
    private Long totalRevenue;
    private Long activeEvents;
    private Long completedEvents;

    public OrganizerDashboardResponse() {
    }

    public OrganizerDashboardResponse(Long totalEvents,
                                      Long totalBookings,
                                      Long totalRevenue,
                                      Long activeEvents,
                                      Long completedEvents) {
        this.totalEvents = totalEvents;
        this.totalBookings = totalBookings;
        this.totalRevenue = totalRevenue;
        this.activeEvents = activeEvents;
        this.completedEvents = completedEvents;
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

    public Long getTotalRevenue() {
        return totalRevenue;
    }

    public void setTotalRevenue(Long totalRevenue) {
        this.totalRevenue = totalRevenue;
    }

    public Long getActiveEvents() {
        return activeEvents;
    }

    public void setActiveEvents(Long activeEvents) {
        this.activeEvents = activeEvents;
    }

    public Long getCompletedEvents() {
        return completedEvents;
    }

    public void setCompletedEvents(Long completedEvents) {
        this.completedEvents = completedEvents;
    }
}