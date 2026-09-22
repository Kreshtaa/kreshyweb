const hamburgerButton = document.getElementById("hamburger-toggle");
const headerBottomDiv = document.getElementById("header-bottom");
const windowWidth = window.matchMedia("(min-width: 870px)");

function navMenuHandler() {
    const isOpen = headerBottomDiv.classList.toggle("nav-open");
    hamburgerButton.setAttribute("aria-expanded", `${isOpen}`);
}

function windowResizeHandler() {
    if (windowWidth.matches && headerBottomDiv.classList.contains("nav-open")) {
        navMenuHandler()
    }
}

hamburgerButton.addEventListener("click", navMenuHandler);
windowWidth.addEventListener("change", windowResizeHandler);