
function toggleMenu() {
    document.getElementById("nav").classList.toggle("active");
  }
  
  function sendBooking(event) {
    event.preventDefault();
  
    const form = event.target;
    const data = new FormData(form);
  
    const message =
      "Hello Kim Kim Car Rental!%0A" +
      "Name: " + encodeURIComponent(data.get("name")) + "%0A" +
      "Phone: " + encodeURIComponent(data.get("phone")) + "%0A" +
      "Car: " + encodeURIComponent(data.get("car")) + "%0A" +
      "Pickup: " + encodeURIComponent(data.get("pickup")) + "%0A" +
      "Return: " + encodeURIComponent(data.get("return"));
  
    window.open("https://wa.me/923001234567?text=" + message, "_blank");
  }
  