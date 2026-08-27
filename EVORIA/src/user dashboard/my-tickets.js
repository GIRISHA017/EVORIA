const API_URL = "http://localhost:8080/bookings";

document.addEventListener("DOMContentLoaded", () => {
    loadTickets();
});

async function loadTickets() {

    try {

        const token = localStorage.getItem("token");
        const user = JSON.parse(localStorage.getItem("user"));

        const response = await fetch(`${API_URL}/user/${user.id}`, {

            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            }

        });

        if (!response.ok)
            throw new Error("Unable to load tickets.");

        const tickets = await response.json();

        const container = document.getElementById("ticketContainer");

        container.innerHTML = "";

        tickets.forEach(ticket => {

            container.innerHTML += `

                <div class="ticket-card">

                    <h3>${ticket.eventName}</h3>

                    <p>Date : ${ticket.eventDate}</p>

                    <p>Venue : ${ticket.venue}</p>

                    <p>Booking ID : ${ticket.id}</p>

                    <p>Tickets : ${ticket.ticketCount}</p>

                    <button
                        class="btnShowPass"
                        onclick="showPass(${ticket.id})">

                        Show Digital Pass

                    </button>

                </div>

            `;

        });

    }

    catch(error){

        console.error(error);
        alert("Unable to load tickets.");

    }

}

async function showPass(bookingId){

    try{

        const token = localStorage.getItem("token");

        const response = await fetch(`${API_URL}/${bookingId}`,{

            headers:{
                "Authorization":`Bearer ${token}`,
                "Content-Type":"application/json"
            }

        });

        if(!response.ok)
            throw new Error("Unable to fetch ticket.");

        const ticket = await response.json();

        alert(
`Event : ${ticket.eventName}

Booking ID : ${ticket.id}

Venue : ${ticket.venue}

Date : ${ticket.eventDate}

Tickets : ${ticket.ticketCount}

Status : ${ticket.bookingStatus}`
        );

    }

    catch(error){

        alert(error.message);

    }

}